import { useEffect, useState } from 'react';
import { ACCESS_FIELD_SPECS, type AccessDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { ACCESS_KIND_LABELS, T } from '../i18n/fr.js';
import { ACCESS_STATUS_TONES } from './badges.js';
import { Badge, Button, Card, cx, Field, Icon, IconButton, Input, Section, StatusBadge } from '../ui/index.js';

const TESTABLE = new Set(['ssh', 'domain']);

function AccessCard({
  item,
  secretsPresent,
  onChanged,
}: {
  item: AccessDto;
  secretsPresent: string[];
  onChanged: () => void;
}) {
  const [fields, setFields] = useState<Record<string, string>>(item.fields);
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; detail: string } | null>(null);

  useEffect(() => setFields(item.fields), [item.fields]);

  const run = (name: string, fn: () => Promise<unknown>) => {
    setBusy(name);
    setError(null);
    void fn()
      .then(() => onChanged())
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(null));
  };

  const specs = ACCESS_FIELD_SPECS[item.kind] ?? [];

  const lastResult = testResult ?? (item.lastTestAt !== null ? { ok: Boolean(item.lastTestOk), detail: item.lastTestDetail ?? '' } : null);

  return (
    <Card level={2} as="li" padding="sm" className="sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-fg">{item.label}</span>
        <Badge tone="neutral">{ACCESS_KIND_LABELS[item.kind]}</Badge>
        {item.required && <span className="text-caption text-warning-fg">{T.accessRequired}</span>}
        <StatusBadge tone={ACCESS_STATUS_TONES[item.status]} label={T.accessStatus[item.status]} />
        <span className="ml-auto font-mono text-caption text-fg-muted">{item.key}</span>
      </div>
      {item.why && <p className="mt-1 text-fg-muted">{item.why}</p>}

      {specs.length > 0 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {specs.map((s) => (
            <Field key={s.name} label={s.label}>
              {(p) => <Input {...p} placeholder={s.placeholder} value={fields[s.name] ?? ''} onChange={(e) => setFields({ ...fields, [s.name]: e.target.value })} />}
            </Field>
          ))}
        </div>
      )}

      {item.secretEnvVars.length > 0 && (
        <div className="mt-4">
          <p className="text-fg-muted">{T.accessSecretsTitle}</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {item.secretEnvVars.map((name) => (
              <Field
                key={name}
                label={<span className="font-mono">{name}</span>}
                hint={secretsPresent.includes(name) ? T.accessSecretPresent : undefined}
              >
                {(p) => (
                  <Input
                    {...p}
                    type="password"
                    autoComplete="off"
                    placeholder={secretsPresent.includes(name) ? T.accessSecretReplace : T.accessSecretPlaceholder}
                    value={secrets[name] ?? ''}
                    onChange={(e) => setSecrets({ ...secrets, [name]: e.target.value })}
                  />
                )}
              </Field>
            ))}
          </div>
        </div>
      )}

      {error && <div className="mt-2 text-danger-fg">{error}</div>}
      {lastResult && (
        <div className={cx('mt-2 flex items-center gap-1.5', lastResult.ok ? 'text-success-fg' : 'text-danger-fg')}>
          <Icon name={lastResult.ok ? 'circle-check' : 'circle-x'} />
          <span className="sr-only">{lastResult.ok ? T.accessTestOk : T.accessTestKo} : </span>
          {lastResult.detail}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {Object.values(secrets).some((v) => v.trim()) && (
          <Button
            variant="primary"
            size="sm"
            icon="key"
            busy={busy === 'secret'}
            disabled={busy !== null}
            onClick={() =>
              run('secret', async () => {
                const values = Object.fromEntries(Object.entries(secrets).filter(([, v]) => v.trim()));
                await api.putAccessSecrets(item.projectId, item.id, values);
                setSecrets({}); // never keep a secret in component state
              })
            }
          >
            {T.accessSaveSecret}
          </Button>
        )}
        <Button size="sm" busy={busy === 'save'} disabled={busy !== null} onClick={() => run('save', () => api.patchAccess(item.projectId, item.id, { fields }))}>
          {T.accessSave}
        </Button>
        {TESTABLE.has(item.kind) && (
          <Button size="sm" variant="ghost" busy={busy === 'test'} disabled={busy !== null} onClick={() => run('test', () => api.testAccess(item.projectId, item.id).then(setTestResult))}>
            {T.accessTest}
          </Button>
        )}
        {item.status !== 'skipped' ? (
          <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => run('skip', () => api.patchAccess(item.projectId, item.id, { status: 'skipped' }))}>
            {T.accessSkip}
          </Button>
        ) : (
          <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => run('unskip', () => api.patchAccess(item.projectId, item.id, { status: 'needed' }))}>
            {T.accessUnskip}
          </Button>
        )}
      </div>
    </Card>
  );
}

export function AccessPanel({ projectId }: { projectId: string }) {
  const [items, setItems] = useState<AccessDto[]>([]);
  const [secretsPresent, setSecretsPresent] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = () => {
    void api
      .access(projectId)
      .then((r) => {
        setItems(r.items);
        setSecretsPresent(r.secretsPresent);
      })
      .finally(() => setLoaded(true));
  };

  useEffect(refresh, [projectId]);

  if (!loaded) return null;

  const missing = items.filter((i) => i.required && i.status === 'needed').length;

  return (
    <Section
      title={T.accessTitle}
      description={T.accessSecurityNote}
      actions={
        <>
          {items.length > 0 && (
            <span className="text-caption text-fg-muted">
              {items.length - missing}/{items.length} {T.accessProvidedCount}
            </span>
          )}
          <IconButton icon="refresh" label={T.refresh} size="sm" onClick={refresh} />
        </>
      }
    >
      {items.length === 0 ? (
        <p className="text-fg-muted">{T.accessEmpty}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <AccessCard key={item.id} item={item} secretsPresent={secretsPresent} onChanged={refresh} />
          ))}
        </ul>
      )}
    </Section>
  );
}
