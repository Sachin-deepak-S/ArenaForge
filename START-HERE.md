# ArenaForge Studio V11 — upgrade and deployment

This is the original ArenaForge V10 project, upgraded from the current repository, not a replacement prototype. V11 adds a crawlable public website, secure D1 feedback inbox, rate limiting, bounded request validation, mobile layouts, recovery checkpoints, CAD signature validation, improved software-rendering fallback, search metadata, sitemap, robots file and the supplied Google verification file. Existing venue geometry, editor, CAD/WASM decoders, rendering, collaboration and reservation tools remain part of the product.

## 1. Run locally on Windows, Mac or Linux

Install Node.js 24 LTS (minimum declared version 22.13.0), extract this ZIP and open a terminal in the ArenaForge-Studio-V11 folder. Do not run from inside the ZIP.

On Windows, double-click `run-local.cmd` or run the command below in PowerShell. On Linux/macOS use `bash run-local.sh`.

```bash
npm ci
npm run build
node standalone-config.mjs local
npx wrangler d1 migrations apply DB --config dist/server/wrangler.standalone.json --local --persist-to .wrangler/state
npx wrangler dev --config dist/server/wrangler.standalone.json --local --persist-to .wrangler/state --ip 127.0.0.1 --port 8787
```

Open http://127.0.0.1:8787/ (homepage), then Launch Studio. The editor is at /studio. Existing /#room= and /#tickets= links redirect to the Studio while retaining their fragments. Use the same hostname and port when continuing existing browser-local projects; browser storage is origin-specific.

To test the private feedback inbox, generate a local-only key of at least 32 characters and put it in a `dist/server/.dev.vars` file (not tracked by Git):

```
FEEDBACK_ADMIN_TOKEN=replace-with-your-local-test-secret-at-least-32-characters
```

Restart Wrangler and open http://127.0.0.1:8787/admin/feedback. Enter the token. Never put the real Cloudflare token in a public file, Git, client JS, screenshot or ZIP. Only the Worker reads it. Alternatively pass `--var FEEDBACK_ADMIN_TOKEN:<local-test-secret>` to wrangler dev for local testing. The public feedback endpoint works without an admin token; the inbox remains inaccessible until the secret is set.

## 2. Upgrade your existing online Cloudflare Worker (do NOT create a new database)

Live website: https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/

V11 retains the DB binding name, room/event/claim tables and all project key formats. The new migration only adds feedback and rate-limit tables. Before upgrading, back up your existing database in Cloudflare and export important studio projects as JSON. Keep your existing Worker name, database name, database UUID and account. Creating a new D1 database would disconnect old project links and reservations.

1. Log into the Cloudflare dashboard → **Workers & Pages → arenaforge-studio → Bindings**. Confirm the `DB` binding and copy the exact D1 database name and UUID (from Storage & databases → D1).
2. Run these commands from the V11 directory. Replace the uppercase placeholders with your existing database information. A Cloudflare login is required.

```bash
npm ci
npm run build
npx wrangler login
node standalone-config.mjs production arenaforge-studio YOUR_EXISTING_DATABASE_UUID YOUR_EXISTING_DATABASE_NAME
```

3. Back up the remote database before migrations. The output includes private layouts and feedback; store it in a private encrypted folder outside Git and the public directory.

```bash
npx wrangler d1 export DB --config dist/server/wrangler.standalone.json --remote --output=../arenaforge-private-backup.sql
npx wrangler d1 migrations apply DB --config dist/server/wrangler.standalone.json --remote
npx wrangler deploy --config dist/server/wrangler.standalone.json
```

4. Generate a strong random admin token:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npx wrangler secret put FEEDBACK_ADMIN_TOKEN --config dist/server/wrangler.standalone.json
```

Paste the generated token when prompted, and save it in your password manager. The secret must not be committed to GitHub. The Worker is not configured with a default production password. Open the private inbox at:
https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/admin/feedback

The public form is at:
https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/feedback

5. Verify the deployment using a private browser window and on a phone. Confirm the homepage, Studio, original private room link, feedback submission and admin review work. Check that HTTP redirects to HTTPS, HTTPS is trusted by the browser, and that there is no mixed-content warning. Open a random missing URL and verify a 404 response. If the D1 migration fails, stop rather than replacing the database. Use Cloudflare's Worker deployment rollback if needed; V10 ignores the new tables.

Hosting remains compatible with Cloudflare's free Workers/D1 plan. The service can hit free-tier request, database read/write, CPU and storage quotas; there is no guarantee of unlimited usage. The CAD decoders and renderer run locally and use no paid API. Review the Cloudflare usage dashboard regularly.

## 3. Google Search Console

The original verification file is included as `public/google52a4ef179d6a5cea.html`. The extra "(1)" from the downloaded filename has been removed; the contents are byte-for-byte identical to the uploaded file. The standalone config sets static HTML handling to `none` so the exact .html path is served (not rewritten to a clean URL).

After deployment, check all of these URLs in an incognito browser:
- https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/
- https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/google52a4ef179d6a5cea.html
- https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/robots.txt
- https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/sitemap.xml

Then:
1. Open https://search.google.com/search-console
2. Select **URL prefix**, not Domain, and enter the full **HTTPS** Worker URL ending in /.
3. Select HTML file verification, click **Verify** (keep the file deployed permanently).
4. Open **Sitemaps**, submit `sitemap.xml`.
5. Use **URL Inspection** for the homepage, /features and /docs. Run the live test; if available, request indexing.
6. Monitor Page indexing and Search performance reports over the following weeks. Google does not guarantee indexing or ranking, and verification alone does not publish the site to search results.

The public pages have descriptive titles, crawlable server-generated content, canonical URLs, Open Graph data and software application JSON-LD. Private editor/admin routes respond with noindex; room keys are never in the sitemap. If you change domains, update SITE in lib/launch-pages.ts, public/robots.txt and public/sitemap.xml, then rebuild and verify the new property.

## 4. Backups and operations

- **Local designs:** Export → Project JSON. Copy the JSON files to separate storage. Open Projects → Recover offers latest device autosaves and up to five time-spaced checkpoints per project. You can create a manual checkpoint and recover as a new independent copy. Browser data can be erased, so device checkpoints are not sufficient as the only backup.
- **Cloud designs:** Owners can retrieve the prior cloud revision. Store owner links securely and revoke editor/viewer invitations when access is no longer needed. Large documents use local project JSON instead of cloud save.
- **Database:** Export a private D1 SQL backup before every upgrade and at regular intervals. Use the Cloudflare D1 Time Travel recovery feature where available. Test recovery into a separate temporary database before restoring anything to the live instance. Never upload a D1 dump to a public repository or the website. See https://developers.cloudflare.com/d1/best-practices/import-export-data/ and https://developers.cloudflare.com/d1/reference/time-travel/.
- **Feedback:** Open /admin/feedback, enter the configured admin token; review, resolve, or delete submissions. Rotate the token with wrangler secret put if exposed. There is no automatic email notification; review the inbox regularly. Feedback messages are not published as testimonials.
- **Security:** API JSON body limits, input validation, same-origin mutation checks, persistent D1 per-IP rate limits, hashed project keys, role checks and parameterized SQL are included. Add Cloudflare-level bot and rate protections as usage grows; the application limiter is not a complete DDoS defense.
- **Performance:** Public HTML is cached briefly; self-hosted static assets are cached, the landing image is compressed WebP and the editor/CAD assets load only when needed. Existing WebGL instancing and geometry workers are retained; the software renderer supports devices without WebGL 2, with reduced performance. Heavy CAD models/crowds can still be slow or exceed memory.
- **Privacy & terms:** Review the website's included operational policies for accuracy and local legal requirements before a public launch. They are practical drafts, not a lawyer's certification. Keep the contact and deletion request path monitored.
- **Safety:** All planning studies are conceptual. This software is not a certified stadium structural, accessibility, emergency-egress or life-safety design tool.

## 5. Tests

```bash
npm run build
npx tsc --noEmit
node tests.mjs
node tests-v10.mjs
node scripts/test-worker.mjs
```

The last command uses Miniflare (installed through Wrangler) and a temporary database, never your live D1 database. It tests the production bundle, all public pages, Google verification file, private room permissions, revisions, reservation behavior, feedback admin operations and rate limiting. See VERIFICATION.txt for the actual checks performed during packaging.

## Source structure

- `worker/index.ts`: public route dispatch, security headers and application routing.
- `lib/launch-pages.ts`, `public/launch.css`, `public/launch.js`: public site and feedback/admin UI.
- `lib/security.ts`, `lib/feedback.ts`, `app/api/studio/route.ts`: validation, rate limits, persistence, roles and feedback.
- `app/studio/route.ts`, `public/app.js`, `public/engine.js`, `public/renderer.js`: existing editor and venue generation.
- `public/cad-*`, `public/pdf-cad.js`, `public/file-validation.js`: local CAD/BIM import and self-hosted decoders.
- `db/schema.ts`, `drizzle/`: D1 migrations (backwards-compatible).
- `dist/`: built Worker and static assets, regenerated by npm run build.

Source repo: https://github.com/Sachin-deepak-S/ArenaForge
