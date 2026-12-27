// Real trial (opt-in, see essai-reel.sh): a two-step demo workflow driven by the engine
// with the real Claude CLI. Never part of `npm test`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Engine, Store } from '@pjgen/engine';
import { ClaudeCliAdapter } from '../src/index.ts';

const [work, model = 'haiku'] = process.argv.slice(2);
if (!work) throw new Error('usage: essai.ts <scratch dir> [model]');
const ws = join(work, 'ws');
mkdirSync(join(ws, 'src'), { recursive: true });
writeFileSync(join(ws, 'README.md'), '# Démo\n\nPetit utilitaire qui convertit des températures.\n');
writeFileSync(join(ws, 'src', 'convert.js'), 'export const toF = (c) => c * 9 / 5 + 32;\nexport const toC = (f) => (f - 32) * 5 / 9;\n');

const bundle: any = {
  format: 'pjgen.workflow/v0', id: 'essai_claude', version: '0.0.1', entry: 'main',
  models: { '@m': { prefer: [`claude-cli/${model}`] } },
  schemas: {
    triage: { inline: { type: 'object', additionalProperties: false, required: ['kind', 'reason'],
      properties: { kind: { enum: ['bug', 'feature', 'question'] }, reason: { type: 'string' } } } },
  },
  policies: {
    none: { tools: 'none' },
    read_only: { tools: 'read_only', fs: { root: 'workspace', write: false }, network: { mode: 'default' }, sandbox: 'host_user' },
  },
  workflows: { main: { steps: [
    { id: 'triage', kind: 'generate', model: '@m', policy: 'none', budget: { max_duration: '2m' },
      prompt: { template: 'Classe cette demande : « La conversion de -40 °C donne un résultat faux ». Réponds selon le schéma.' },
      outputs: { t: { schema: 'triage' } } },
    { id: 'look', kind: 'agent', model: '@m', policy: 'read_only', budget: { max_turns: 6, max_duration: '3m' },
      prompt: { template: 'Lis src/convert.js et dis en une phrase si toC(-40) vaut bien -40. Ne modifie rien.' } },
  ] } },
};

const engine = new Engine({ bundle, store: new Store(join(work, 'engine.db')), adapters: [new ClaudeCliAdapter()], workspaceDir: ws, lease: false });
const id = engine.startRun();
const t0 = Date.now();
const status = await engine.drive(id);
console.log(`statut: ${status} en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const run = engine.getRun(id)!;
if (run.error) console.log(`erreur: ${run.error}`);
for (const s of engine.steps(id)) console.log(`étape ${s.key}: ${s.status}`, JSON.stringify(s.output ?? null).slice(0, 400));
const pick = ['model_call', 'adapter_init', 'adapter_tool_use', 'adapter_tool_result', 'adapter_limit', 'adapter_usage', 'step_retry', 'step_parked'];
for (const e of engine.events(id)) if (pick.includes(e.type)) console.log(`  ${e.type}`, JSON.stringify((e as any).data ?? {}).slice(0, 240));
console.log('coût déclaré par la CLI (USD) :', engine.steps(id).map((s) => `${s.step_id}=${s.cost_usd}`).join(' '));
engine.close();
