// Real trial (opt-in, see essai-reel.sh): one output_judge call on a fixed answer.
import { join } from 'node:path';
import { Engine, Store } from '@pjgen/engine';
import { ClaudeCliAdapter } from '@pjgen/adapter-claude';
import { EVALUATORS } from '../src/index.ts';

const [work, model = 'haiku'] = process.argv.slice(2);
const bundle: any = {
  format: 'pjgen.workflow/v0', id: 'essai_eval', version: '0.0.1', entry: 'main',
  models: { '@m': { prefer: [`claude-cli/${model}`] } },
  policies: { none: { tools: 'none' } },
  evaluators: { judge: { kind: 'model_judge', impl: 'output_judge', model: { prefer: ['@m'] }, policy: 'none' } },
  workflows: { main: { steps: [{
    id: 'judge', kind: 'evaluate', use: 'judge', outputs: { verdict: { type: 'verdict' } },
    inputs: {
      subject: { value: 'Pour convertir des °C en °F : F = C × 9/5 + 32. Exemple : 100 °C = 212 °F.' },
      threshold: { value: 0.75 },
      rubric: { value: { criteria: [
        { id: 'C1', criterion: 'la formule donnée est correcte', required: true },
        { id: 'C2', criterion: 'un exemple chiffré correct illustre la formule' },
        { id: 'C3', criterion: 'la réponse explique aussi la conversion inverse (°F → °C)' },
      ] } },
    },
  }] } },
};
const engine = new Engine({ bundle, store: new Store(join(work, 'e.db')), adapters: [new ClaudeCliAdapter()], evaluators: EVALUATORS, lease: false });
const id = engine.startRun();
const t0 = Date.now();
const status = await engine.drive(id);
console.log(`statut: ${status} en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
if (engine.getRun(id)!.error) console.log(`erreur: ${engine.getRun(id)!.error}`);
const s = engine.steps(id)[0];
const v = s.output?.verdict;
if (v) {
  console.log(`verdict: ${v.verdict}, score calculé par le code: ${v.score}`);
  for (const c of v.criteria) console.log(`  ${c.id}: note ${c.score} → comptée ${c.counted}${c.why ? ` (${c.why})` : ''} — preuves ${JSON.stringify(c.evidence ?? [])}`);
}
for (const e of engine.events(id)) if (['model_call', 'adapter_limit', 'step_retry'].includes(e.type)) console.log(`  ${e.type}`, JSON.stringify(e.data).slice(0, 200));
console.log(`coût déclaré par la CLI (USD) : ${s.cost_usd}`);
engine.close();
