# ArenaForge Studio V11

Design a 3D stadium or event venue in your browser, take a seat in the stands, and compare how layout changes affect the view.

**[ArenaForge website](https://arenaforge-studio.sachindeepak4181-c1f.workers.dev/)** · [Studio guide](STUDIO.md) · [Setup and deployment](START-HERE.md) · [Report an issue](https://github.com/Sachin-deepak-S/ArenaForge/issues)



## V11 launch upgrade

V11 preserves the original V10 stadium editor and CAD/BIM engines. It adds a professional public site with features, user documentation, about/contact, privacy/terms, and a persistent feedback and bug-reporting system. The editor moves to `/studio`, with legacy room links preserved. The release includes the exact Google Search Console ownership file, sitemap, crawlable metadata, responsive page layouts, loading/error states and a real HTTP 404.

Cloud API updates include D1-backed rate limiting, bounded JSON validation, same-origin restrictions, role checks, hashed capabilities, a private feedback inbox, CAD file-signature validation and versioned local recovery. V11 restores the sponsor branding tools from V10 and use the existing WebGL or software rendering path.

**Existing Cloudflare deployment:** reuse the current DB UUID and Worker name; backup and migrate before deploying. Follow [START-HERE.md](START-HERE.md). Create the private `FEEDBACK_ADMIN_TOKEN` Worker secret after deployment to access the inbox. Do not commit any database export or secret.

## Try a seat-view comparison

1. Choose one of ten venue presets. In **Structure**, adjust the row count or elevation of a stand.
2. Open **Seat inventory**, select a seat and pin its view. Choose a second seat to compare the two perspectives.
3. Run **Sightlines** to check which sampled points on the field or stage are visible. Change the stand elevation and repeat the study.
4. Export the visibility CSV to compare results. Save a project JSON file to reopen the design later.

A sightline score measures the share of sampled rays that reach their targets. A score of 90% does **not** mean that 90% of the playing surface is visible.

## What you can do

| Area | Tools |
| --- | --- |
| Venue design | Generate seating from layout parameters, edit stands, assign seat categories and position gates and interior components. |
| Navigation | Switch between orbit, top, elevation and seat-eye views. Draw a route and preview a walkthrough. |
| Reference drawings | Import CAD and PDF references. Try the bundled [sample files](public/cad-samples/) before using your own drawings. |
| Event planning | Position production equipment, preview seat mosaics and branding, and study sunlight, glare and obstructions. |
| Collaboration | Share a cloud room with editors or viewers. Room owners can publish a separate inventory for free seat reservations. |
| Export | Save editable JSON, export a GLB model, download CSV data, or create SVG plans, PNG images, reports and ZIP bundles. |

**Design limits** — ArenaForge supports concept exploration. Walkthroughs can pass through objects, and route checks require manual review. The studies do not certify structural safety, accessibility or occupancy limits.

## Run locally

Use **Node.js 24** with npm, Git and a modern browser (WebGL 2 preferred; software fallback provided). The package declares Node.js 22.13.0 as the minimum. Run the following commands in a terminal.

```bash
git clone https://github.com/Sachin-deepak-S/ArenaForge.git
cd ArenaForge
```

Choose the launcher for your system.

| System | Command |
| --- | --- |
| Windows PowerShell | `.\run-local.cmd` |
| macOS or Linux | `bash run-local.sh` |

The launcher installs missing dependencies, builds the app, applies local D1 migrations and starts the Cloudflare Worker. Open [127.0.0.1:8787](http://127.0.0.1:8787/) when the server is ready. Press Ctrl+C to stop it.

### Development and tests

For a faster editing cycle, run `npm ci` followed by `npm run dev`. Use the launcher above when testing the full Worker and database setup. The development and build scripts prepare the CAD assets automatically.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `node tests.mjs` | Run the studio regression checks. |
| `node tests-v10.mjs` | Run the V10 checks, including CAD and PDF imports. |
| `npm run build` | Generate the production build. |
| `node scripts/test-worker.mjs` | Test production Worker routes, D1 permissions, feedback and security. |

## Project files and cloud rooms

Local saves live in the browser. Export JSON before clearing browser data or changing devices. Cloud rooms and reservations use a Cloudflare Worker with D1. For deployment instructions, see [START-HERE.md](START-HERE.md).

Keep the owner link private. Anyone with a room link can use the permissions it grants. When working together, avoid editing the same layout list at the same time.

## Source guide

| Entry point | Responsibility |
| --- | --- |
| [lib/launch-pages.ts](lib/launch-pages.ts), [app/studio/route.ts](app/studio/route.ts) and [public/app.js](public/app.js) | Public website, editor entry point and browser editor |
| [engine.js](public/engine.js) and [renderer.js](public/renderer.js) | Procedural geometry and WebGL 2 rendering |
| [sight.js](public/sight.js) and [routes.js](public/routes.js) | Visibility studies and walkthrough paths |
| [cad-import.js](public/cad-import.js) and [pdf-cad.js](public/pdf-cad.js) | Drawing import and PDF processing |
| [sync.js](public/sync.js) and [studio API](app/api/studio/route.ts) | Room synchronization and backend operations |

## License

[MIT](LICENSE) © Sachin Deepak S. See [third-party notices](public/licenses/) for bundled components.
