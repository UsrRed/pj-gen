import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MEMORY_PROVIDERS, MODEL_NAMES, type UpdateStatusDto, type LanStatusDto, type MemoryProvider, type ModelName, type SettingsDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { ALL_STEP_LABELS, T } from '../i18n/fr.js';
import { fmtTime } from '../lib/format.js';

/** Label + one-line explanation, shared by every settings row. */
function RowLabel({ label, hint, id }: { label: string; hint?: string; id?: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      {label}
      {hint && (
        <span id={id} className="mt-0.5 text-xs text-zinc-400">
          {hint}
        </span>
      )}
    </span>
  );
}

const CHECKBOX = 'h-5 w-5 shrink-0 cursor-pointer';
/** Whole row is the hit target (≥ 44 px), not only the 20 px box. */
const CHECK_ROW = 'flex min-h-11 cursor-pointer items-center justify-between gap-4 text-sm';

const INTEGRATION_SECRET_VARS = {
  context7: 'CONTEXT7_API_KEY',
  exa: 'EXA_API_KEY',
  mem0: 'MEM0_API_KEY',
  supermemory: 'SUPERMEMORY_API_KEY',
} as const;

export function SettingsPage() {
  const [form, setForm] = useState<SettingsDto | null>(null);
  // Last state known to be on the server: drives the "unsaved changes" bar.
  const [baseline, setBaseline] = useState<string>('');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifyResult, setNotifyResult] = useState<string | null>(null);
  const [lan, setLan] = useState<LanStatusDto | null>(null);
  const [update, setUpdate] = useState<UpdateStatusDto | null>(null);
  const [secretsPresent, setSecretsPresent] = useState<string[]>([]);
  const [keyInputs, setKeyInputs] = useState<Record<string, string>>({});
  const [keySaved, setKeySaved] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const setSettings = useStore((s) => s.setSettings);
  // Keeps the header's live-connection indicator meaningful on this page too.
  useSse(null);

  const refreshSecrets = () => void api.integrationSecrets().then((r) => setSecretsPresent(r.secretsPresent));

  useEffect(() => {
    void api.settings().then((s) => {
      setForm(s);
      setBaseline(JSON.stringify(s));
    });
    void api.lanStatus().then(setLan).catch(() => undefined);
    const poll = () => void api.updateStatus().then(setUpdate).catch(() => undefined);
    poll();
    const pollTimer = setInterval(poll, 15_000);
    refreshSecrets();
    return () => clearInterval(pollTimer);
  }, []);

  const saveIntegrationKey = async (varName: string) => {
    const value = (keyInputs[varName] ?? '').trim();
    if (!value) return;
    await api.putIntegrationSecrets({ [varName]: value });
    setKeyInputs({ ...keyInputs, [varName]: '' });
    setKeySaved(varName);
    setTimeout(() => setKeySaved(null), 2000);
    refreshSecrets();
  };

  if (!form) return <div className="p-10 text-center text-zinc-500">{T.loading}</div>;

  const memoryProvider = form.integrations.memoryProvider;
  const memoryVar = memoryProvider === 'none' ? null : INTEGRATION_SECRET_VARS[memoryProvider];

  const dirty = JSON.stringify(form) !== baseline;

  const save = async () => {
    if (saving) return;
    setError(null);
    setSaving(true);
    try {
      const updated = await api.patchSettings(form);
      setForm(updated);
      setBaseline(JSON.stringify(updated));
      setSettings(updated);
      void api.lanStatus().then(setLan).catch(() => undefined);
      setSavedAt(Date.now());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-24">
      <div>
        <nav aria-label="Fil d’Ariane" className="mb-1 text-xs text-zinc-400">
          <Link to="/" className="underline hover:text-zinc-100">
            {T.breadcrumbHome}
          </Link>
          <span aria-hidden="true"> › </span>
          <span aria-current="page">{T.settingsTitle}</span>
        </nav>
        <h1 className="text-xl font-bold">{T.settingsTitle}</h1>
      </div>

      <div className="card space-y-4 p-5">
        <label className="flex items-start justify-between gap-4 text-sm">
          <RowLabel label={T.sConcurrency} hint={T.sConcurrencyHint} />
          <input
            type="number"
            min={1}
            max={4}
            className="input !w-24 shrink-0"
            value={form.maxConcurrentBuilds}
            onChange={(e) => setForm({ ...form, maxConcurrentBuilds: Math.max(1, Math.min(4, Number(e.target.value) || 1)) })}
          />
        </label>
        <label className="flex items-start justify-between gap-4 text-sm">
          <RowLabel label={T.sMaxSessions} hint={T.sMaxSessionsHint} />
          <input
            type="number"
            min={1}
            max={8}
            className="input !w-24 shrink-0"
            value={form.maxConcurrentSessions}
            onChange={(e) => setForm({ ...form, maxConcurrentSessions: Math.max(1, Math.min(8, Number(e.target.value) || 1)) })}
          />
        </label>
        <label className="flex items-start justify-between gap-4 text-sm">
          <RowLabel label={T.sTaskParallelism} hint={T.sTaskParallelismHint} />
          <input
            type="number"
            min={1}
            max={4}
            className="input !w-24 shrink-0"
            value={form.taskParallelism}
            onChange={(e) => setForm({ ...form, taskParallelism: Math.max(1, Math.min(4, Number(e.target.value) || 1)) })}
          />
        </label>
        <label className="flex items-start justify-between gap-4 text-sm">
          <RowLabel label={T.sDefaultModel} hint={T.sDefaultModelHint} />
          <select className="input !w-32 shrink-0" value={form.defaultModel} onChange={(e) => setForm({ ...form, defaultModel: e.target.value as ModelName })}>
            {MODEL_NAMES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className={CHECK_ROW}>
          <RowLabel label={T.sAutoResume} hint={T.sAutoResumeHint} />
          <input type="checkbox" className={CHECKBOX} checked={form.autoResumeOnBoot} onChange={(e) => setForm({ ...form, autoResumeOnBoot: e.target.checked })} />
        </label>
        <label className={CHECK_ROW}>
          <RowLabel label={T.sSkipHardening} hint={T.sSkipHardeningHint} />
          <input type="checkbox" className={CHECKBOX} checked={form.skipTestHardening} onChange={(e) => setForm({ ...form, skipTestHardening: e.target.checked })} />
        </label>
        <label className={CHECK_ROW}>
          <RowLabel label={T.sDesignBenchmark} hint={T.sDesignBenchmarkSettingHint} />
          <input type="checkbox" className={CHECKBOX} checked={form.designBenchmark} onChange={(e) => setForm({ ...form, designBenchmark: e.target.checked })} />
        </label>
        <label className="flex items-start justify-between gap-4 text-sm">
          <RowLabel label={T.sBudget} hint={T.sBudgetHint} />
          <input
            type="number"
            min={0}
            max={100}
            step={0.5}
            className="input !w-24 shrink-0"
            value={form.maxBudgetUsdPerSession}
            onChange={(e) => setForm({ ...form, maxBudgetUsdPerSession: Number(e.target.value) || 0 })}
          />
        </label>
      </div>

      <div className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-zinc-300">{T.sNotifySection}</h2>
        <div className="space-y-1.5">
          <label className="block text-sm">
            <span className="mb-1 block">{T.sNotifyUrl}</span>
            <input
              type="url"
              className="input w-full"
              placeholder="https://ntfy.sh/mon-topic"
              value={form.notifyUrl}
              onChange={(e) => setForm({ ...form, notifyUrl: e.target.value })}
            />
          </label>
          <p className="text-xs text-zinc-400">{T.sNotifyUrlHint}</p>
        </div>
        {(
          [
            ['deployReady', T.sNotifyDeployReady],
            ['buildFailed', T.sNotifyBuildFailed],
            ['quotaResumed', T.sNotifyQuotaResumed],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className={CHECK_ROW}>
            <span>{label}</span>
            <input
              type="checkbox"
              className={CHECKBOX}
              checked={form.notifyEvents[key]}
              onChange={(e) => setForm({ ...form, notifyEvents: { ...form.notifyEvents, [key]: e.target.checked } })}
            />
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="btn-ghost"
            disabled={!form.notifyUrl.trim()}
            aria-describedby={!form.notifyUrl.trim() ? 'notify-test-missing' : undefined}
            onClick={() => {
              setNotifyResult(null);
              void api
                .patchSettings({ notifyUrl: form.notifyUrl, notifyEvents: form.notifyEvents })
                .then(() => {
                  // Those two fields are now on the server: don't report them as unsaved.
                  setBaseline((b) => JSON.stringify({ ...(JSON.parse(b) as SettingsDto), notifyUrl: form.notifyUrl, notifyEvents: form.notifyEvents }));
                  return api.notifyTest();
                })
                .then(() => setNotifyResult(T.sNotifyTestOk))
                .catch((err: Error) => setNotifyResult(`⚠️ ${err.message}`));
            }}
          >
            {T.sNotifyTest}
          </button>
          {!form.notifyUrl.trim() && (
            <span id="notify-test-missing" className="text-xs text-zinc-400">
              {T.sNotifyTestMissing}
            </span>
          )}
          {notifyResult && <span className={`text-xs ${notifyResult.startsWith('⚠️') ? 'text-amber-400' : 'text-emerald-400'}`}>{notifyResult}</span>}
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-zinc-300">{T.sGithubSection}</h2>
        <label className={CHECK_ROW}>
          <span>{T.sGithubDefaultPrivate}</span>
          <input
            type="checkbox"
            className={CHECKBOX}
            checked={form.githubDefaultPrivate}
            onChange={(e) => setForm({ ...form, githubDefaultPrivate: e.target.checked })}
          />
        </label>
        <label className="flex items-start justify-between gap-4 text-sm">
          <RowLabel label={T.sIssuePoll} hint={T.sIssuePollHint} />
          <input
            type="number"
            min={1}
            max={120}
            className="input !w-24 shrink-0"
            value={form.issuePollMinutes}
            onChange={(e) => setForm({ ...form, issuePollMinutes: Math.max(1, Math.min(120, Number(e.target.value) || 5)) })}
          />
        </label>
      </div>

      <div className="card space-y-3 p-5">
        <h2 className="text-sm font-semibold text-zinc-300">{T.sUpdateSection}</h2>
        <p className="text-xs text-zinc-400">{T.sUpdateHint}</p>
        <div className={`text-sm ${update?.armed ? 'text-emerald-400' : 'text-zinc-400'}`}>
          {update?.armed && update.expiresAt ? T.sUpdateArmed(new Date(update.expiresAt).toLocaleTimeString()) : T.sUpdateClosed}
        </div>
        {update && update.busyProjects.length > 0 && <p className="text-xs text-amber-400">{T.sUpdateBusy(update.busyProjects.join(', '))}</p>}
        <div className="flex gap-2">
          <button className="btn-primary !px-3 !py-1.5 text-sm" disabled={update?.armed} onClick={() => void api.updateArm().then(setUpdate)}>
            {T.sUpdateArm}
          </button>
          {update?.armed && (
            <button className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => void api.updateDisarm().then(setUpdate)}>
              {T.sUpdateDisarm}
            </button>
          )}
        </div>
      </div>

      <div className="card space-y-3 p-5">
        <h2 className="text-sm font-semibold text-zinc-300">{T.sLanSection}</h2>
        <label className={CHECK_ROW}>
          <span>{T.sLanToggle}</span>
          <input
            type="checkbox"
            className={CHECKBOX}
            checked={form.exposeLan}
            disabled={lan?.alreadyExposed}
            onChange={(e) => setForm({ ...form, exposeLan: e.target.checked })}
          />
        </label>
        <p className="text-xs text-zinc-400">{T.sLanHint}</p>
        <p className="text-xs text-amber-400/90">{T.sLanWarning}</p>
        {lan?.alreadyExposed && <p className="text-xs text-zinc-400">{T.sLanAlreadyExposed}</p>}
        {lan?.enabled && lan.urls.length > 0 && (
          <div className="text-xs text-emerald-400">
            {T.sLanUrls}{' '}
            {lan.urls.map((u) => (
              <a key={u} href={u} target="_blank" rel="noreferrer" className="mr-2 underline">
                {u}
              </a>
            ))}
          </div>
        )}
        {lan?.enabled && !lan.alreadyExposed && lan.urls.length === 0 && <p className="text-xs text-amber-400">{T.sLanNoInterface}</p>}
        {lan && lan.errors.length > 0 && (
          <p className="text-xs text-red-400">
            {T.sLanErrors} {lan.errors.join(' · ')}
          </p>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <div>
          <h2 className="text-sm font-semibold text-zinc-300">{T.sIntegrationsSection}</h2>
          <p className="mt-1 text-xs text-zinc-400">{T.sIntegrationsHint}</p>
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <label className={CHECK_ROW}>
            <RowLabel label={T.sIntegrationContext7} hint={T.sIntegrationContext7Hint} />
            <input
              type="checkbox"
              className={CHECKBOX}
              aria-label={T.sIntegrationContext7}
              checked={form.integrations.context7}
              onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, context7: e.target.checked } })}
            />
          </label>
          <IntegrationKeyRow
            service="context7"
            varName={INTEGRATION_SECRET_VARS.context7}
            present={secretsPresent.includes(INTEGRATION_SECRET_VARS.context7)}
            value={keyInputs[INTEGRATION_SECRET_VARS.context7] ?? ''}
            onChange={(v) => setKeyInputs({ ...keyInputs, [INTEGRATION_SECRET_VARS.context7]: v })}
            onSave={() => void saveIntegrationKey(INTEGRATION_SECRET_VARS.context7)}
            justSaved={keySaved === INTEGRATION_SECRET_VARS.context7}
          />
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <label className={CHECK_ROW}>
            <RowLabel label={T.sIntegrationExa} hint={T.sIntegrationExaHint} />
            <input
              type="checkbox"
              className={CHECKBOX}
              aria-label={T.sIntegrationExa}
              checked={form.integrations.exa}
              onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, exa: e.target.checked } })}
            />
          </label>
          <IntegrationKeyRow
            service="EXA"
            varName={INTEGRATION_SECRET_VARS.exa}
            present={secretsPresent.includes(INTEGRATION_SECRET_VARS.exa)}
            value={keyInputs[INTEGRATION_SECRET_VARS.exa] ?? ''}
            onChange={(v) => setKeyInputs({ ...keyInputs, [INTEGRATION_SECRET_VARS.exa]: v })}
            onSave={() => void saveIntegrationKey(INTEGRATION_SECRET_VARS.exa)}
            justSaved={keySaved === INTEGRATION_SECRET_VARS.exa}
          />
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-3">
          <label className="flex items-start justify-between gap-4 text-sm">
            <RowLabel label={T.sIntegrationMemory} hint={T.sIntegrationMemoryHint} />
            <select
              className="input !w-40 shrink-0"
              value={form.integrations.memoryProvider}
              onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, memoryProvider: e.target.value as MemoryProvider } })}
            >
              {MEMORY_PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {p === 'none' ? T.sIntegrationMemoryNone : p}
                </option>
              ))}
            </select>
          </label>
          {memoryVar && (
            <IntegrationKeyRow
              service={memoryProvider}
              varName={memoryVar}
              present={secretsPresent.includes(memoryVar)}
              value={keyInputs[memoryVar] ?? ''}
              onChange={(v) => setKeyInputs({ ...keyInputs, [memoryVar]: v })}
              onSave={() => void saveIntegrationKey(memoryVar)}
              justSaved={keySaved === memoryVar}
            />
          )}
        </div>
      </div>

      {/* Folded content is not rendered at all: closed, it still filled the accessibility tree with
          ~60 unlabelled model options. */}
      <details className="card p-5" open={advancedOpen} onToggle={(e) => setAdvancedOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary className="flex min-h-11 cursor-pointer list-none items-start gap-1.5 text-sm font-semibold text-zinc-300 [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="inline-block w-3">
            {advancedOpen ? '▾' : '▸'}
          </span>
          <span>
            {T.sAdvanced}
            <span className="mt-0.5 block text-xs font-normal text-zinc-400">{T.sAdvancedHint}</span>
          </span>
        </summary>
      {advancedOpen && (
      <div className="mt-4 space-y-6">
      <div>
        <h2 className="mb-1 text-sm font-semibold text-zinc-300">{T.sStepModels}</h2>
        <p className="mb-3 text-xs text-zinc-400">{T.sStepModelsHint}</p>
        <div className="space-y-2">
          {Object.entries(form.stepModels).map(([key, model]) => (
            <div key={key} className="flex items-center gap-3 text-sm">
              <label htmlFor={`step-model-${key}`} className="w-44 text-zinc-300">
                {ALL_STEP_LABELS[key] ?? key}
                <span className="sr-only"> — {T.model}</span>
              </label>
              <select
                id={`step-model-${key}`}
                className="input !w-32"
                value={model}
                onChange={(e) => setForm({ ...form, stepModels: { ...form.stepModels, [key]: e.target.value as ModelName } })}
              >
                {MODEL_NAMES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-1 text-sm font-semibold text-zinc-300">{T.sCaps}</h2>
        <p className="mb-3 text-xs text-zinc-400">{T.sCapsHint}</p>
        <div className="space-y-2">
          {Object.entries(form.stepCaps).map(([key, cap]) => {
            const step = ALL_STEP_LABELS[key] ?? key;
            return (
              <div key={key} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="w-44 text-zinc-300">{step}</span>
                <label className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    className="input !w-20"
                    aria-label={T.sCapsTurns(step)}
                    value={cap.turns}
                    onChange={(e) =>
                      setForm({ ...form, stepCaps: { ...form.stepCaps, [key]: { ...cap, turns: Math.max(1, Number(e.target.value) || 1) } } })
                    }
                  />
                  <span className="text-xs text-zinc-400" aria-hidden="true">
                    échanges
                  </span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    className="input !w-20"
                    aria-label={T.sCapsMinutes(step)}
                    value={cap.timeoutMin}
                    onChange={(e) =>
                      setForm({ ...form, stepCaps: { ...form.stepCaps, [key]: { ...cap, timeoutMin: Math.max(1, Number(e.target.value) || 1) } } })
                    }
                  />
                  <span className="text-xs text-zinc-400" aria-hidden="true">
                    min
                  </span>
                </label>
              </div>
            );
          })}
        </div>
      </div>
      </div>
      )}
      </details>

      {/* Always-visible save bar: the action must not hide at the bottom of a long page. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-end gap-3 px-4 py-3">
          <span role="status" aria-live="polite" className="mr-auto text-sm">
            {error ? (
              <span className="text-red-400">{T.sSaveError(error)}</span>
            ) : dirty ? (
              <span className="text-amber-300">● {T.sDirty}</span>
            ) : savedAt ? (
              <span className="text-emerald-400">{T.sSavedAt(fmtTime(savedAt))}</span>
            ) : (
              <span className="text-zinc-400">{T.sNoChanges}</span>
            )}
          </span>
          <button className="btn-primary" disabled={saving} onClick={() => void save()}>
            {saving ? T.sSaving : T.save}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Write-only API key row: never receives a value back, only whether one is already set. */
function IntegrationKeyRow(props: {
  service: string;
  varName: string;
  present: boolean;
  value: string;
  onChange: (v: string) => void;
  onSave: () => void;
  justSaved: boolean;
}) {
  const inputId = `integration-key-${props.varName}`;
  return (
    <div className="flex flex-wrap items-center gap-2 pl-1 text-sm">
      <label htmlFor={inputId} className="w-36 shrink-0 text-zinc-300">
        {T.sIntegrationKeyFor(props.service)}
      </label>
      <input
        id={inputId}
        type="password"
        autoComplete="off"
        className="input min-h-11 min-w-0 flex-1 sm:min-h-0"
        placeholder={T.sIntegrationKeyPlaceholder}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
      <button className="btn-ghost min-h-11 justify-center sm:min-h-0 sm:py-2" disabled={!props.value.trim()} title={!props.value.trim() ? T.sIntegrationKeyPlaceholder : undefined} onClick={props.onSave}>
        {T.sIntegrationKeySave}
      </button>
      <span role="status" className={props.present ? 'text-emerald-400' : 'text-zinc-400'}>
        {props.justSaved ? T.sIntegrationKeySaved : props.present ? T.sIntegrationKeySet : T.sIntegrationKeyMissing}
      </span>
    </div>
  );
}
