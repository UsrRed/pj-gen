// Usage: node src/cli.ts <bundle.yaml> [--builders <prompts.ts>]
import { loadBundle } from './load.ts';
import { validateBundle } from './validate.ts';

const args = process.argv.slice(2);
const path = args[0];
if (!path) { console.error('usage: cli.ts <bundle.yaml> [--builders <file>]'); process.exit(2); }
const bi = args.indexOf('--builders');
const { bundle } = loadBundle(path);
const r = validateBundle(bundle, { bundlePath: path, buildersFile: bi >= 0 ? args[bi + 1] : null });
for (const w of r.warnings) console.log(`warn  ${w}`);
for (const e of r.errors) console.log(`ERROR ${e}`);
if (!r.ok) { console.log(`\n${r.errors.length} error(s)`); process.exit(1); }
console.log(`OK ${bundle.id}@${bundle.version}: ${r.stats.workflows} workflows, ${r.stats.steps} steps ${JSON.stringify(r.stats.kinds)}, ${r.stats.handlers} handlers, ${r.warnings.length} warning(s)`);
