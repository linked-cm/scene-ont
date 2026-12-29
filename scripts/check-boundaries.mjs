// The boundaries of a shared package: it depends only on @_linked/* packages,
// and every built entry point imports without the network or a timer. Run after `npm run build`.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const ALLOWED_DEPENDENCIES = [/^@_linked\//];

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
for (const dependencies of [manifest.dependencies, manifest.peerDependencies]) {
  for (const name of Object.keys(dependencies ?? {})) {
    if (!ALLOWED_DEPENDENCIES.some((rule) => rule.test(name))) throw new Error(`${manifest.name}: dependency ${name} is outside the shared packages`);
  }
}
const entries = Object.keys(manifest.exports).map((key) => (key === '.' ? manifest.name : manifest.name + key.slice(1)));
const code = `
globalThis.fetch=()=>{throw new Error('Network operation on import');};
globalThis.setInterval=()=>{throw new Error('Timer on import');};
globalThis.setTimeout=()=>{throw new Error('Timer on import');};
for (const name of ${JSON.stringify(entries)}) await import(name);
console.log(${JSON.stringify(manifest.name)} + ': ' + ${entries.length} + ' built entry points import without timers or fetch.');
`;
const result = spawnSync(process.execPath, ['--input-type=module', '--eval', code], {
  stdio: 'inherit',
  cwd: new URL('../', import.meta.url),
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
