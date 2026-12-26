import { useState } from 'react';
import type { ProjectDetail } from '@pjgen/shared';
import { api } from '../api/client.js';
import { T } from '../i18n/fr.js';
import { ChatPanel } from './ChatPanel.js';
import { LogViewer } from './LogViewer.js';
import { useStore } from '../store/useStore.js';
import { Alert, Button, EmptyState, Field, Section, Textarea } from '../ui/index.js';

export function DeployPanel({ detail }: { detail: ProjectDetail }) {
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const quota = useStore((s) => s.quota);
  const quotaLimited = Boolean(quota?.limitedUntil && quota.limitedUntil > Date.now());

  const deployRuns = detail.stepRuns.filter((r) => r.stepKey === 'deploy');
  const liveDeploy = deployRuns.find((r) => r.status === 'running');
  const lastDeployRun = liveDeploy ?? deployRuns[deployRuns.length - 1];

  if (detail.status === 'awaiting_deploy_approval') {
    return (
      <Section title={T.deployGateTitle} description={T.deployGateDesc}>
        <Field label={T.deployNotes} hint={T.deployNotesWarning} error={error}>
          {(p) => <Textarea {...p} className="min-h-32" value={notes} onChange={(e) => setNotes(e.target.value)} />}
        </Field>
        <div className="mt-4 flex sm:justify-end">
          <Button
            variant="primary"
            icon="check"
            fullWidth
            className="sm:w-auto"
            busy={busy}
            onClick={() => {
              setBusy(true);
              setError(null);
              api
                .approveDeploy(detail.id, notes)
                .catch((e) => setError((e as Error).message))
                .finally(() => setBusy(false));
            }}
          >
            {T.approveDeploy}
          </Button>
        </div>
      </Section>
    );
  }

  if (detail.status === 'deploying' || detail.status === 'deploy_failed' || detail.status === 'deployed') {
    return (
      <div className="space-y-4">
        {detail.status !== 'deployed' && (
          <Alert
            tone="info"
            icon="info"
            actions={
              <Button variant="primary" icon="check" onClick={() => void api.markDeployed(detail.id).catch(() => undefined)}>
                {T.markDeployed}
              </Button>
            }
          >
            {T.markDeployedHint}
          </Alert>
        )}
        <ChatPanel
          projectId={detail.id}
          messages={detail.messages}
          kind="deploy"
          sendSecondary={detail.status !== 'deployed'}
          disabled={detail.status === 'deployed' || quotaLimited}
          disabledHint={quotaLimited ? T.deployQuotaHint : undefined}
          emptyHint={T.deployChatStarting}
        />
        {lastDeployRun && (
          <div>
            <h3 className="mb-2 text-title font-semibold text-fg">{T.deployLogs}</h3>
            <LogViewer runId={lastDeployRun.id} />
          </div>
        )}
      </div>
    );
  }

  return <EmptyState icon="clock" title={T.deployNotYet} />;
}
