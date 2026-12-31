#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node.js 24 LTS first."; exit 1; }
if [[ ! -d node_modules ]]; then npm ci; fi
npm run build
node standalone-config.mjs local
npx wrangler d1 migrations apply DB --config dist/server/wrangler.standalone.json --local --persist-to .wrangler/state
echo "Open http://127.0.0.1:8787/"
exec npx wrangler dev --config dist/server/wrangler.standalone.json --local --persist-to .wrangler/state --ip 127.0.0.1 --port 8787
