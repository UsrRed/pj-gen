import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MEMORY_PROVIDERS, MODEL_NAMES, type UpdateStatusDto, type LanStatusDto, type MemoryProvider, type ModelName, type SettingsDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { ALL_STEP_LABELS, MODEL_LABELS, MODEL_SHORT, T } from '../i18n/fr.js';
import { Alert, Button, Card, CheckboxField, ConfirmDialog, crumbLinkClass, cx, Field, Icon, Input, PageHeader, Section, Select, Spinner, StatusBadge, StickyActionBar, Toast } from '../ui/index.js';
import { fmtTime } from '../lib/format.js';

const MEMORY_LABELS: Record<string, string> = { mem0: 'Mem0', supermemory: 'Supermemory' };

/** Bounded number input of a settings row (label + hint on the left, the field on the right). */
function NumberRow({ label, hint, value, min, max, step, onChange }: { label: string; hint?: string; value: number; min: number; max?: number; step?: number; onChange: (n: number) => void }) {
  return (
    <Field label={label} hint={hint} inline>
      {(p) => <Input {...p} type="number" min={min} max={max} step={step} className="sm:!w-28" value={value} onChange={(e) => onChange(Number(e.target.value))} />}
    </Field>
  );
}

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
  const [notifyResult, setNotifyResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmUpdate, setConfirmUpdate] = useState(false);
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

  if (!form)
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-fg-muted" role="status">
        <Spinner /> {T.loading}
      </div>
    );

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

  const clamp = (n: number, lo: number, hi: number, fallback: number) => Math.max(lo, Math.min(hi, n || fallback));

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-28">
      <PageHeader
        breadcrumb={
          <nav aria-label={T.breadcrumbLabel} className="flex items-center gap-1">
            <Link to="/" className={crumbLinkClass}>
              {T.breadcrumbHome}
            </Link>
            <Icon name="chevron-right" size={12} />
            <span aria-current="page">{T.settingsTitle}</span>
          </nav>
        }
        title={T.settingsTitle}
      />

      <Section title={T.sBuildSection}>
        <div className="space-y-4">
          <NumberRow label={T.sConcurrency} hint={T.sConcurrencyHint} min={1} max={4} value={form.maxConcurrentBuilds} onChange={(n) => setForm({ ...form, maxConcurrentBuilds: clamp(n, 1, 4, 1) })} />
          <NumberRow label={T.sMaxSessions} hint={T.sMaxSessionsHint} min={1} max={8} value={form.maxConcurrentSessions} onChange={(n) => setForm({ ...form, maxConcurrentSessions: clamp(n, 1, 8, 1) })} />
          <NumberRow label={T.sTaskParallelism} hint={T.sTaskParallelismHint} min={1} max={4} value={form.taskParallelism} onChange={(n) => setForm({ ...form, taskParallelism: clamp(n, 1, 4, 1) })} />
          <Field label={T.sDefaultModel} hint={T.sDefaultModelHint} inline>
            {(p) => (
              <Select {...p} value={form.defaultModel} onChange={(e) => setForm({ ...form, defaultModel: e.target.value as ModelName })}>
                {MODEL_NAMES.map((m) => (
                  <option key={m} value={m}>
                    {MODEL_LABELS[m] ?? m}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <CheckboxField label={T.sAutoResume} hint={T.sAutoResumeHint} checked={form.autoResumeOnBoot} onChange={(e) => setForm({ ...form, autoResumeOnBoot: e.target.checked })} />
          <CheckboxField label={T.sSkipHardening} hint={T.sSkipHardeningHint} checked={form.skipTestHardening} onChange={(e) => setForm({ ...form, skipTestHardening: e.target.checked })} />
          <CheckboxField label={T.sDesignBenchmark} hint={T.sDesignBenchmarkSettingHint} checked={form.designBenchmark} onChange={(e) => setForm({ ...form, designBenchmark: e.target.checked })} />
          <NumberRow label={T.sBudget} hint={T.sBudgetHint} min={0} max={100} step={0.5} value={form.maxBudgetUsdPerSession} onChange={(n) => setForm({ ...form, maxBudgetUsdPerSession: n || 0 })} />
        </div>
      </Section>

      <Section title={T.sNotifySection}>
        <div className="space-y-3">
          <Field label={T.sNotifyUrl} hint={T.sNotifyUrlHint}>
            {(p) => <Input {...p} type="url" placeholder="https://ntfy.sh/mon-sujet" value={form.notifyUrl} onChange={(e) => setForm({ ...form, notifyUrl: e.target.value })} />}
          </Field>
          {(
            [
              ['deployReady', T.sNotifyDeployReady, T.sNotifyDeployReadyHint],
              ['buildFailed', T.sNotifyBuildFailed, T.sNotifyBuildFailedHint],
              ['quotaResumed', T.sNotifyQuotaResumed, T.sNotifyQuotaResumedHint],
            ] as const
          ).map(([key, label, hint]) => (
            <CheckboxField
              key={key}
              label={label}
              hint={hint}
              checked={form.notifyEvents[key]}
              onChange={(e) => setForm({ ...form, notifyEvents: { ...form.notifyEvents, [key]: e.target.checked } })}
            />
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              icon="send"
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
                  .then(() => setNotifyResult({ ok: true, text: T.sNotifyTestOk }))
                  .catch((err: Error) => setNotifyResult({ ok: false, text: err.message }));
              }}
            >
              {T.sNotifyTest}
            </Button>
            {!form.notifyUrl.trim() && (
              <span id="notify-test-missing" className="text-caption text-fg-muted">
                {T.sNotifyTestMissing}
              </span>
            )}
          </div>
          <Toast message={notifyResult?.text} tone={notifyResult?.ok ? 'success' : 'warning'} icon={notifyResult?.ok ? 'circle-check' : 'alert'} />
        </div>
      </Section>

      <Section title={T.sGithubSection}>
        <div className="space-y-4">
          <CheckboxField label={T.sGithubDefaultPrivate} checked={form.githubDefaultPrivate} onChange={(e) => setForm({ ...form, githubDefaultPrivate: e.target.checked })} />
          <NumberRow label={T.sIssuePoll} hint={T.sIssuePollHint} min={1} max={120} value={form.issuePollMinutes} onChange={(n) => setForm({ ...form, issuePollMinutes: clamp(n, 1, 120, 5) })} />
        </div>
      </Section>

      <Section title={T.sUpdateSection} description={T.sUpdateHint}>
        <div className="space-y-3">
          <StatusBadge
            tone={update?.armed ? 'success' : 'neutral'}
            icon={update?.armed ? 'circle-check' : 'lock'}
            label={update?.armed && update.expiresAt ? T.sUpdateArmed(new Date(update.expiresAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })) : T.sUpdateClosed}
          />
          {update && update.busyProjects.length > 0 && <p className="text-warning-fg">{T.sUpdateBusy(update.busyProjects.join(', '))}</p>}
          {/* Secondary on purpose: « Enregistrer » is the page's only primary action. Restarting
              pj-gen can cut a build, so it asks first. */}
          <div className="flex flex-wrap gap-2">
            <Button icon="download" disabled={update?.armed} onClick={() => setConfirmUpdate(true)}>
              {T.sUpdateArm}
            </Button>
            {update?.armed && (
              <Button variant="ghost" onClick={() => void api.updateDisarm().then(setUpdate)}>
                {T.sUpdateDisarm}
              </Button>
            )}
          </div>
        </div>
      </Section>

      <Section title={T.sLanSection} description={T.sLanHint}>
        <div className="space-y-2">
          <CheckboxField label={T.sLanToggle} checked={form.exposeLan} disabled={lan?.alreadyExposed} onChange={(e) => setForm({ ...form, exposeLan: e.target.checked })} />
          <Alert tone="warning" role="note">
            {T.sLanWarning}
          </Alert>
          {lan?.alreadyExposed && <p className="text-fg-muted">{T.sLanAlreadyExposed}</p>}
          {lan?.enabled && lan.urls.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 text-success-fg">
              {T.sLanUrls}
              {lan.urls.map((u) => (
                <a key={u} href={u} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline">
                  {u}
                </a>
              ))}
            </div>
          )}
          {lan?.enabled && !lan.alreadyExposed && lan.urls.length === 0 && <p className="text-warning-fg">{T.sLanNoInterface}</p>}
          {lan && lan.errors.length > 0 && (
            <p className="text-danger-fg">
              {T.sLanErrors} {lan.errors.join(' · ')}
            </p>
          )}
        </div>
      </Section>

      <Section title={T.sIntegrationsSection} description={T.sIntegrationsHint}>
        <div className="space-y-5">
          <div className="space-y-2">
            <CheckboxField
              label={T.sIntegrationContext7}
              hint={T.sIntegrationContext7Hint}
              checked={form.integrations.context7}
              onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, context7: e.target.checked } })}
            />
            <IntegrationKeyRow
              service="Context7"
              varName={INTEGRATION_SECRET_VARS.context7}
              present={secretsPresent.includes(INTEGRATION_SECRET_VARS.context7)}
              value={keyInputs[INTEGRATION_SECRET_VARS.context7] ?? ''}
              onChange={(v) => setKeyInputs({ ...keyInputs, [INTEGRATION_SECRET_VARS.context7]: v })}
              onSave={() => void saveIntegrationKey(INTEGRATION_SECRET_VARS.context7)}
              justSaved={keySaved === INTEGRATION_SECRET_VARS.context7}
            />
          </div>
          <div className="space-y-2">
            <CheckboxField
              label={T.sIntegrationExa}
              hint={T.sIntegrationExaHint}
              checked={form.integrations.exa}
              onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, exa: e.target.checked } })}
            />
            <IntegrationKeyRow
              service="Exa"
              varName={INTEGRATION_SECRET_VARS.exa}
              present={secretsPresent.includes(INTEGRATION_SECRET_VARS.exa)}
              value={keyInputs[INTEGRATION_SECRET_VARS.exa] ?? ''}
              onChange={(v) => setKeyInputs({ ...keyInputs, [INTEGRATION_SECRET_VARS.exa]: v })}
              onSave={() => void saveIntegrationKey(INTEGRATION_SECRET_VARS.exa)}
              justSaved={keySaved === INTEGRATION_SECRET_VARS.exa}
            />
          </div>
          <div className="space-y-2">
            <Field label={T.sIntegrationMemory} hint={T.sIntegrationMemoryHint} inline>
              {(p) => (
                <Select
                  {...p}
                  value={form.integrations.memoryProvider}
                  onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, memoryProvider: e.target.value as MemoryProvider } })}
                >
                  {MEMORY_PROVIDERS.map((m) => (
                    <option key={m} value={m}>
                      {m === 'none' ? T.sIntegrationMemoryNone : (MEMORY_LABELS[m] ?? m)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {memoryVar && (
              <IntegrationKeyRow
                service={MEMORY_LABELS[memoryProvider] ?? memoryProvider}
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
      </Section>

      {/* Folded content is not rendered at all: closed, it still filled the accessibility tree with
          ~60 unlabelled model options. */}
      <Card as="section" aria-label={T.sAdvanced}>
        <button type="button" aria-expanded={advancedOpen} onClick={() => setAdvancedOpen((o) => !o)} className="flex min-h-11 w-full items-start gap-2 rounded-md text-left">
          <Icon name={advancedOpen ? 'chevron-down' : 'chevron-right'} className="mt-1 text-fg-muted" />
          <span>
            <span className="block text-title font-semibold text-fg">{T.sAdvanced}</span>
            <span className="mt-0.5 block text-fg-muted">{T.sAdvancedHint}</span>
          </span>
        </button>
        {advancedOpen && (
          <div className="mt-5 space-y-8">
            <div>
              <h3 className="font-semibold text-fg">{T.sStepModels}</h3>
              <p className="mb-3 mt-0.5 text-fg-muted">{T.sStepModelsHint}</p>
              <div className="space-y-2">
                {Object.entries(form.stepModels).map(([key, model]) => (
                  <div key={key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <label htmlFor={`step-model-${key}`} className="w-full text-fg-soft sm:w-52">
                      {ALL_STEP_LABELS[key] ?? key}
                      <span className="sr-only"> — {T.model}</span>
                    </label>
                    <Select
                      id={`step-model-${key}`}
                      value={model}
                      onChange={(e) => setForm({ ...form, stepModels: { ...form.stepModels, [key]: e.target.value as ModelName } })}
                    >
                      {MODEL_NAMES.map((m) => (
                        <option key={m} value={m}>
                          {MODEL_SHORT[m] ?? m}
                        </option>
                      ))}
                    </Select>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-fg">{T.sCaps}</h3>
              <p className="mb-3 mt-0.5 text-fg-muted">{T.sCapsHint}</p>
              <div className="space-y-2">
                {Object.entries(form.stepCaps).map(([key, cap]) => {
                  const step = ALL_STEP_LABELS[key] ?? key;
                  return (
                    <div key={key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="w-full text-fg-soft sm:w-52">{step}</span>
                      <label className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          min={1}
                          className="!w-24"
                          aria-label={T.sCapsTurns(step)}
                          value={cap.turns}
                          onChange={(e) => setForm({ ...form, stepCaps: { ...form.stepCaps, [key]: { ...cap, turns: Math.max(1, Number(e.target.value) || 1) } } })}
                        />
                        <span className="text-caption text-fg-muted" aria-hidden="true">
                          {T.sCapsTurnsUnit}
                        </span>
                      </label>
                      <label className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          min={1}
                          className="!w-24"
                          aria-label={T.sCapsMinutes(step)}
                          value={cap.timeoutMin}
                          onChange={(e) => setForm({ ...form, stepCaps: { ...form.stepCaps, [key]: { ...cap, timeoutMin: Math.max(1, Number(e.target.value) || 1) } } })}
                        />
                        <span className="text-caption text-fg-muted" aria-hidden="true">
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
      </Card>

      {/* Always-visible save bar: the page's single primary action never hides at the bottom. */}
      <StickyActionBar
        fixed
        status={
          error ? (
            <span className="text-danger-fg">{T.sSaveError(error)}</span>
          ) : dirty ? (
            <span className="flex items-center gap-2 text-warning-fg">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-warning-solid" />
              {T.sDirty}
            </span>
          ) : savedAt ? (
            <span className="flex items-center gap-2 text-success-fg">
              <Icon name="circle-check" />
              {T.sSavedAt(fmtTime(savedAt))}
            </span>
          ) : (
            <span className="text-fg-muted">{T.sNoChanges}</span>
          )
        }
      >
        {/* Primary only once there is something to save: with no change it must not be the loudest thing on the page. */}
        <Button variant={dirty || error ? 'primary' : 'secondary'} icon="check" busy={saving} busyLabel={T.sSaving} onClick={() => void save()}>
          {T.save}
        </Button>
      </StickyActionBar>

      {confirmUpdate && (
        <ConfirmDialog
          title={T.sUpdateConfirmTitle}
          description={update && update.busyProjects.length > 0 ? `${T.sUpdateConfirmDesc} ${T.sUpdateBusy(update.busyProjects.join(', '))}` : T.sUpdateConfirmDesc}
          confirmLabel={T.sUpdateArm}
          cancelLabel={T.back}
          confirmVariant={update && update.busyProjects.length > 0 ? 'danger' : 'primary'}
          onClose={() => setConfirmUpdate(false)}
          onConfirm={() => {
            setConfirmUpdate(false);
            void api.updateArm().then(setUpdate);
          }}
        />
      )}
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
  return (
    <div className="flex flex-col gap-2 rounded-md bg-surface-2 p-3 sm:flex-row sm:items-end">
      <Field label={T.sIntegrationKeyFor(props.service)} className="min-w-0 flex-1">
        {(p) => (
          <Input {...p} type="password" autoComplete="off" placeholder={T.sIntegrationKeyPlaceholder} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
        )}
      </Field>
      <Button disabled={!props.value.trim()} icon="key" title={!props.value.trim() ? T.sIntegrationKeyPlaceholder : undefined} onClick={props.onSave}>
        {T.sIntegrationKeySave}
      </Button>
      <span role="status" className={cx('flex min-h-11 items-center gap-1.5 text-caption', props.present || props.justSaved ? 'text-success-fg' : 'text-fg-muted')}>
        {(props.present || props.justSaved) && <Icon name="circle-check" size={14} />}
        {props.justSaved ? T.sIntegrationKeySaved : props.present ? T.sIntegrationKeySet : T.sIntegrationKeyMissing}
      </span>
    </div>
  );
}
