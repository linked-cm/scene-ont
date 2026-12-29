// The packed package carries every entry point its manifest names: built `lib/` and `development` sources.
// Run after `npm run build`.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const targets = (value) =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(targets) : [];
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const [pack] = JSON.parse(
  execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']})
);
const files = new Set(pack.files.map((file) => file.path));
const entrypoints = [manifest.main, manifest.types, ...targets(manifest.exports)].filter(Boolean);
for (const target of entrypoints) {
  if (!target.startsWith('./') || target.includes('*')) throw Error('Unchecked package entry: ' + target);
  if (!files.has(target.slice(2))) throw Error(manifest.name + ' packed entry missing: ' + target);
}
for (const required of ['LICENSE', 'README.md']) if (!files.has(required)) throw Error(manifest.name + ' packs no ' + required);
console.log(JSON.stringify({package: manifest.name, files: files.size, checkedEntrypoints: entrypoints.length, developmentAndBuiltExportsPresent: true}));
