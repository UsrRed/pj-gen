// Model adapter of the v2 engine on top of pj-gen's own claude execution path
// (executeClaudeRun): step_runs, logs in the UI, usage and quota, session pool, fake CLI.
//
// Why not @pjgen/adapter-claude here: étape 5a migrates the ORCHESTRATION only, with
// identical sessions (same model routing, caps, tools, flags as the legacy loop). The
// guarded adapter (claude-core guard, shared token) replaces this one in a later step,
// once its events are shown in the UI as step_runs are today.
import { STEP_KEYS, type StepKey } from '@pjgen/shared';
import type { CoreDeps } from '../core/deps.js';
import type { FailureKind as LegacyFailureKind } from '@pjgen/shared';
import { executeClaudeRun, newSessionId } from '../pipeline/stepRunner.js';
import { capsFor, resolveModel } from '../pipeline/models.js';
import { commonSystemPrompt } from '../prompts/common.js';
import { BROWSER_MCP, browserMcp, findBrowser } from './browserMcp.js';
import { snapshotHistory, undoPublishedRewrite } from '../pipeline/attribution.js';
import type {
  ModelAdapter,
  RunRequest,
  RunOutcome,
  AdapterEvent,
  Capabilities,
  FailureKind,
} from '../../../v2/packages/engine/src/index.ts';

const CAPS: Capabilities = {
  modes: ['structured', 'agentic'],
  tools: true,
  jsonStrict: true,
  vision: true,
  web: true,
  maxContextTokens: 200_000,
  agentic: 'long',
  sessionResume: true,
  policies: ['none', 'read_only', 'workshop'],
  costModel: 'subscription_window',
};

/** How a model call of the workflow shows up in pj-gen (step_runs, caps, model routing). */
export interface CallLabel {
  stepKey: StepKey;
  taskKey: string | null;
  /** key of settings.stepCaps / step model routing */
  capKey: string;
  /** a step only the workflow file knows: the model written there applies */
  ownModel?: boolean;
  /** a task whose session starts: mark it in progress */
  task?: string;
}

const lower = (v: unknown) => String(v ?? '').toLowerCase();

/** Labels of build_micro's model calls, chosen to match the legacy loop's step_runs. */
export function labelFor(req: RunRequest): CallLabel {
  const item = (req.context?.item ?? {}) as { task_key?: string; task?: { key?: string } };
  const round = req.context?.round ?? 1;
  switch (req.stepId) {
    case 'implement_task':
      return { stepKey: 'implement_task', taskKey: item.task_key ?? null, capKey: 'implement_task', task: item.task_key };
    case 'request_audit':
      return { stepKey: 'request_check', taskKey: `check-${lower(item.task?.key)}`, capKey: 'request_check' };
    case 'request_fix':
      return { stepKey: 'request_check', taskKey: `fix-${lower(item.task?.key)}-${round}`, capKey: 'implement_task' };
    case 'final_fix':
      return { stepKey: 'final_verify', taskKey: null, capKey: 'final_verify' };
    case 'ux_fix':
      return { stepKey: 'request_check', taskKey: `ux_fix-${round}`, capKey: 'implement_task' };
    default:
      if ((STEP_KEYS as readonly string[]).includes(req.stepId)) return { stepKey: req.stepId as StepKey, taskKey: null, capKey: req.stepId };
      // steps of the sub-workflows a request is routed to, including those added from the Atelier
      return { stepKey: 'request_check', taskKey: req.stepId, capKey: req.mode === 'agentic' ? 'implement_task' : 'request_check', ownModel: true };
  }
}

function toolsFor(req: RunRequest): 'none' | 'default' | string[] {
  if (req.policy.tools === 'read_only') return ['Read', 'Grep', 'Glob'];
  if (req.policy.tools === 'workshop') return 'default';
  return 'none';
}

/** `claude-cli/haiku` → haiku; anything pj-gen does not route is left to its own settings. */
function modelOf(ref: string): string | null {
  const name = ref.split('/').pop() ?? '';
  return ['opus', 'sonnet', 'haiku'].includes(name) ? name : null;
}

const KIND: Partial<Record<LegacyFailureKind, FailureKind>> = {
  usage_limit: 'rate_limit',
  auth: 'auth_required',
  overloaded: 'overloaded',
  timeout: 'timeout',
  schema_invalid: 'schema_invalid',
  resume_lost: 'session_not_found',
  canceled: 'aborted',
};

export class PjgenRunnerAdapter implements ModelAdapter {
  readonly id = 'claude-cli';

  constructor(
    private deps: CoreDeps,
    private projectId: string,
    private workspace: string,
    private hooks: { onCall?: (label: CallLabel) => void } = {},
  ) {}

  async capabilities(): Promise<Capabilities> {
    return CAPS;
  }

  async run(req: RunRequest, sink: (e: AdapterEvent) => void, signal: AbortSignal): Promise<RunOutcome> {
    const { repos } = this.deps;
    const project = repos.projects.byId(this.projectId);
    const started = Date.now();
    const empty = { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 };
    const failed = (kind: FailureKind, message: string, retryable = true): RunOutcome => ({
      ok: false, text: '', sessionId: null, usage: empty, costUsd: 0, turns: 0, durationMs: Date.now() - started, attempts: 1,
      failure: { kind, message, retryable },
    });
    if (!project) return failed('app_error', `projet ${this.projectId} introuvable`, false);

    const label = labelFor(req);
    this.hooks.onCall?.(label);
    // Same routing and caps as the legacy loop (operator settings, project overrides, size tier).
    const routed = resolveModel(repos, project, label.capKey);
    const own = label.ownModel ? modelOf(req.model) : null;
    const model = own ?? routed.model;
    const fallbackModel = own ? (own === 'sonnet' ? undefined : 'sonnet') : routed.fallbackModel;
    const cwd = req.cwd ?? this.workspace;
    const wantsBrowser = (req.policy.mcp ?? []).some((m) => m.server === BROWSER_MCP);
    const browser = wantsBrowser ? findBrowser() : null;
    if (wantsBrowser && !browser && !this.deps.config.fakeCli) {
      const why = 'aucun Chromium pour le testeur UX (npx playwright install chromium, ou PJGEN_BROWSER_PATH)';
      this.deps.bus.emitTransient('app.log', this.projectId, { lines: [`[ux] ${why}`] });
      return failed('app_error', why, false);
    }
    const caps = capsFor(repos, label.capKey, project);
    const settings = repos.settings.getAll();
    const sessionId = req.session?.resumeId ?? newSessionId();
    const resume = !!req.session?.resumeId;
    // pj-gen chooses session ids itself (--session-id): announce it so the engine can resume it.
    sink({ type: 'init', sessionId, model, tools: [] });

    const writes = req.policy.tools === 'workshop';
    const historyBefore = writes ? await snapshotHistory(this.workspace) : null;
    const prompt = req.system ? `${req.system}\n\n${req.prompt}` : req.prompt;

    const { result } = await executeClaudeRun(this.deps, {
      projectId: this.projectId,
      stepKey: label.stepKey,
      taskKey: label.taskKey,
      attempt: req.context?.attempt ?? 1,
      isLastAttempt: false,
      session: { id: sessionId, resume, fork: req.session?.fork, kind: 'step' },
      signal,
      spec: {
        cwd,
        model,
        fallbackModel,
        appendSystemPrompt: commonSystemPrompt(caps),
        maxBudgetUsd: settings.maxBudgetUsdPerSession,
        // the engine's own budget (bundle × size tier) may only shorten the legacy caps
        maxTurns: Math.min(caps.maxTurns, req.budget.maxTurns ?? Infinity),
        timeoutMs: Math.min(caps.timeoutMs, req.budget.timeoutMs),
        prompt,
        tools: toolsFor(req),
        jsonSchema: req.outputSchema,
        mcpConfig: browser ? [browserMcp(browser, cwd)] : undefined,
        allowMcp: browser ? true : undefined,
      },
      // Hard stop whatever the prompt said (same as runToolStep): a session that rewrote
      // published history is undone, the rewritten branch kept aside.
      validate: writes
        ? async () => {
            const rewritten = await undoPublishedRewrite(this.workspace, historyBefore);
            if (!rewritten) return { ok: true };
            this.deps.bus.emitTransient('app.log', this.projectId, {
              lines: [`[git] la session a réécrit l'historique publié — annulé, version réécrite gardée sur ${rewritten}`],
            });
            return {
              ok: false,
              kind: 'verify_failed',
              message: `historique publié réécrit (filter-branch/rebase/amend sur des commits déjà sur origin) — annulé. Ne touche pas aux commits publiés; corrige seulement par de nouveaux commits.`,
            };
          }
        : undefined,
    });

    const usage = {
      input: result.usage?.inputTokens ?? 0,
      output: result.usage?.outputTokens ?? 0,
      cacheRead: result.usage?.cacheReadTokens ?? 0,
      cacheCreation: result.usage?.cacheCreationTokens ?? 0,
    };
    const base = { text: result.resultText ?? '', sessionId: result.sessionId ?? sessionId, usage, costUsd: result.costUsd ?? 0, turns: result.numTurns ?? 0, durationMs: result.durationMs ?? Date.now() - started, attempts: 1 };
    if (result.outcome === 'success') return { ok: true, ...base, structured: result.structured };
    const f = result.failure!;
    let kind: FailureKind = KIND[f.kind] ?? 'app_error';
    // the engine aborts for its own timeout or for a host halt: say which
    if (f.kind === 'canceled' && signal.reason === 'timeout') kind = 'timeout';
    return {
      ok: false,
      ...base,
      failure: { kind, message: f.message, retryable: kind !== 'auth_required' && kind !== 'aborted', resetAt: f.resetAt },
    };
  }
}
