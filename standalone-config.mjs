// Optional independent hosting helper; the original production source is unchanged.
import { readFileSync, writeFileSync } from 'node:fs';
const [mode, workerName='arenaforge-studio', databaseId, databaseName='arenaforge-db'] = process.argv.slice(2);
if (!['local','production'].includes(mode) || !/^[a-z0-9][a-z0-9-]{0,62}$/.test(workerName) ||
  (mode === 'production' && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(databaseId || ''))) {
  console.error('Usage: node standalone-config.mjs local\n       node standalone-config.mjs production <worker-name> <database-uuid> [database-name]');
  process.exit(1);
}
const config = JSON.parse(readFileSync(new URL('./dist/server/wrangler.json',import.meta.url),'utf8'));
config.name = workerName;
config.topLevelName = workerName;
// Exact filenames (especially the Google verification HTML) must be served without URL rewriting.
config.assets.html_handling = "none";
const d1 = config.d1_databases.find(x => x.binding === 'DB');
if (!d1) throw new Error('Expected the original DB binding');
d1.migrations_dir = '../../drizzle';
if (mode === 'production') {
  d1.database_id = databaseId;
  d1.database_name = databaseName;
  config.workers_dev = true;
}
const target = new URL('./dist/server/wrangler.standalone.json',import.meta.url);
writeFileSync(target, JSON.stringify(config,null,2)+'\n');
console.log('Wrote dist/server/wrangler.standalone.json ('+mode+')');
