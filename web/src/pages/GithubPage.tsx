import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { GithubRepoView, GithubStatusDto, IssueDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { T } from '../i18n/fr.js';
import { DECISION_TONES } from '../components/badges.js';
import { Alert, Button, buttonClass, Card, cx, Icon, IconButton, Input, PageHeader, Section, Spinner, StatusBadge as UiStatusBadge } from '../ui/index.js';
import { DEFAULT_ISSUE_LIMIT, sortIssuesByPriority } from '../lib/issuePriority.js';

function CommandBlock({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.getElementById('pjgen-gh-setup-cmd');
      if (el) window.getSelection()?.selectAllChildren(el);
    }
  };
  return (
    <div className="mt-2 space-y-2">
      <p className="text-caption">{T.ghSetupHint}</p>
      <pre id="pjgen-gh-setup-cmd" tabIndex={0} className="max-w-full select-all overflow-x-auto rounded-md bg-page px-3 py-2 font-mono text-caption text-fg-soft">
        {command}
      </pre>
      <Button size="sm" icon={copied ? 'check' : 'copy'} onClick={() => void copy()}>
        {copied ? T.copied : T.ghCopyCmd}
      </Button>
    </div>
  );
}

function LinkedRepoCard({ repo, onAction, busy }: { repo: GithubRepoView; onAction: (name: string, fn: () => Promise<unknown>) => void; busy: string | null }) {
  const [message, setMessage] = useState('');
  const stable = repo.projectStatus !== 'building' && repo.projectStatus !== 'deploying';
  const sync =
    repo.ahead === null || repo.ahead === undefined
      ? T.ghSyncUnknown
      : repo.ahead === 0 && (repo.behind ?? 0) === 0
        ? T.ghUpToDate
        : [repo.ahead > 0 ? T.ghAhead(repo.ahead) : '', (repo.behind ?? 0) > 0 ? T.ghBehind(repo.behind!) : ''].filter(Boolean).join(' · ');
  const key = repo.projectId!;
  const isPrivate = repo.visibility?.toLowerCase() === 'private';
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Link to={`/projects/${repo.projectId}`} className="text-title font-semibold text-fg hover:text-accent-fg">
          {repo.title}
        </Link>
        {repo.projectStatus && <StatusBadge status={repo.projectStatus} />}
        <a href={repo.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-caption text-fg-muted underline hover:text-fg">
          {repo.nameWithOwner}
          <Icon name="external" size={12} />
        </a>
        <span className="text-caption text-fg-muted">{repo.visibility ? T.ghVisibility[repo.visibility.toLowerCase()] ?? repo.visibility.toLowerCase() : ''}</span>
        <span className={cx('text-caption sm:ml-auto', repo.ahead ? 'text-warning-fg' : 'text-fg-muted')}>{sync}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Input className="sm:!w-80" aria-label={T.ghPushMessage} placeholder={T.ghPushMessage} value={message} onChange={(e) => setMessage(e.target.value)} disabled={!stable} />
        <Button
          size="sm"
          icon="upload"
          busy={busy === `push:${key}`}
          disabled={!stable || busy !== null}
          title={stable ? undefined : T.ghBusy}
          onClick={() => onAction(`push:${key}`, () => api.githubPush(key, message.trim() || undefined).then(() => setMessage('')))}
        >
          {T.ghPushBtn}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon="check"
          busy={busy === `ci:${key}`}
          disabled={!stable || busy !== null}
          title={T.ghGenerateCiHint}
          onClick={() => onAction(`ci:${key}`, () => api.githubGenerateCi(key))}
        >
          {T.ghGenerateCi}
        </Button>
        <label
          className={cx('flex min-h-11 cursor-pointer items-center gap-2 sm:ml-auto', isPrivate ? 'text-fg-soft' : 'cursor-not-allowed text-fg-muted')}
          title={isPrivate ? T.ghAutoModeHint : T.ghAutoModePublic}
        >
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={repo.autoMode ?? false}
            disabled={!isPrivate || busy !== null}
            onChange={(e) => onAction(`auto:${key}`, () => api.githubAutoMode(key, e.target.checked))}
          />
          <Icon name="bot" />
          {T.ghAutoMode}
        </label>
      </div>
    </Card>
  );
}

export function IssuesSection({ issues, onDecision, busy }: { issues: IssueDto[]; onDecision: (id: number, d: 'skipped' | 'queued') => void; busy: string | null }) {
  const [expanded, setExpanded] = useState(false);
  if (!issues.length) return <p className="text-fg-muted">{T.ghNoIssues}</p>;
  const sorted = sortIssuesByPriority(issues);
  const visible = expanded ? sorted : sorted.slice(0, DEFAULT_ISSUE_LIMIT);
  const hidden = sorted.length - visible.length;
  return (
    <div className="space-y-1.5">
      <ul className="space-y-1.5">
        {visible.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-2 rounded-md bg-surface-1 px-3 py-2">
            <span className="shrink-0 font-mono text-caption text-fg-muted">#{i.number}</span>
            <UiStatusBadge tone={DECISION_TONES[i.decision] ?? 'neutral'} label={T.ghIssueDecision[i.decision]} />
            {i.ghState === 'closed' && <span className="shrink-0 text-caption text-fg-muted">{T.ghClosed}</span>}
            <span className="min-w-0 flex-1 truncate text-fg-soft" title={i.body}>
              {i.title}
            </span>
            <span className="shrink-0 text-caption text-fg-muted">@{i.author}</span>
            {['fixing', 'ci_running', 'fixed', 'failed', 'needs_clarification'].includes(i.decision) && (
              <Link to={`/projects/${i.projectId}/issues/${i.id}`} className={buttonClass({ variant: 'ghost', size: 'sm' })}>
                <Icon name="clipboard" />
                {T.issueTrack}
              </Link>
            )}
            {(i.decision === 'pending' || i.decision === 'skipped' || i.decision === 'failed') && i.ghState === 'open' && (
              <Button size="sm" icon="play" disabled={busy !== null} onClick={() => onDecision(i.id, 'queued')}>
                {T.ghIssueDo}
              </Button>
            )}
            {i.decision === 'pending' && (
              <Button size="sm" variant="ghost" icon="x" disabled={busy !== null} onClick={() => onDecision(i.id, 'skipped')}>
                {T.ghIssueSkip}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {(hidden > 0 || expanded) && sorted.length > DEFAULT_ISSUE_LIMIT && (
        <Button size="sm" variant="ghost" icon={expanded ? 'chevron-up' : 'chevron-down'} onClick={() => setExpanded((e) => !e)}>
          {expanded ? T.ghIssuesShowLess : T.ghIssuesShowMore(hidden)}
        </Button>
      )}
    </div>
  );
}
export function GithubPage() {
  const [status, setStatus] = useState<GithubStatusDto | null>(null);
  const [repos, setRepos] = useState<GithubRepoView[] | null>(null);
  const [issues, setIssues] = useState<IssueDto[]>([]);
  const [trusted, setTrusted] = useState<string[]>([]);
  const [newTrusted, setNewTrusted] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    void Promise.all([api.githubRepos(), api.issues().catch(() => ({ issues: [] })), api.trustedUsers().catch(() => ({ users: [] }))])
      .then(([r, i, t]) => {
        setStatus(r.status);
        setRepos(r.repos);
        setIssues(i.issues);
        setTrusted(t.users);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const act = (name: string, fn: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(name);
    setError(null);
    void fn()
      .then(() => refresh())
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(null));
  };

  const decide = (id: number, decision: 'skipped' | 'queued') =>
    act(`issue:${id}`, () => api.issueDecision(id, decision).then((updated) => setIssues((list) => list.map((i) => (i.id === updated.id ? updated : i)))));

  if (loading && !repos)
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-fg-muted" role="status">
        <Spinner /> {T.loading}
      </div>
    );

  const linked = (repos ?? []).filter((r) => r.category === 'linked');
  const unpublished = (repos ?? []).filter((r) => r.category === 'local_unpublished');
  const remoteOnly = (repos ?? []).filter((r) => r.category === 'remote_only');
  const issuesByProject = new Map<string, IssueDto[]>();
  for (const i of issues) issuesByProject.set(i.projectId, [...(issuesByProject.get(i.projectId) ?? []), i]);
  const none = <p className="text-fg-muted">{T.ghNone}</p>;
  const addTrusted = () =>
    act('trust', () =>
      api.addTrustedUser(newTrusted.trim()).then((r) => {
        setTrusted(r.users);
        setNewTrusted('');
      }),
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title={T.ghTitle}
        meta={status?.authOk && status.login ? <span className="text-success-fg">{T.ghConnectedAs(status.login)}</span> : undefined}
        secondaryActions={
          <Button icon="refresh" busy={loading} onClick={refresh}>
            {T.ghRefresh}
          </Button>
        }
      />

      {error && <Alert tone="danger">{error}</Alert>}

      {status && !status.authOk && (
        <Alert tone="warning" title={status.installed ? T.ghNotAuth : T.ghNotInstalled}>
          {status.detail && <div className="text-caption text-fg-muted">{status.detail}</div>}
          <CommandBlock command={status.installed ? T.ghSetupAuthCmd : T.ghSetupInstallCmd} />
        </Alert>
      )}

      {status?.authOk && (
        <>
          <Section card={false} title={T.ghLinked}>
            {linked.length ? (
              <div className="space-y-4">
                {linked.map((r) => (
                  <div key={r.projectId} className="space-y-2">
                    <LinkedRepoCard repo={r} onAction={act} busy={busy} />
                    {(issuesByProject.get(r.projectId!) ?? []).length > 0 && (
                      <div className="sm:ml-4">
                        <h3 className="mb-1.5 font-semibold text-fg-soft">{T.ghIssues}</h3>
                        <IssuesSection issues={issuesByProject.get(r.projectId!) ?? []} onDecision={decide} busy={busy} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              none
            )}
          </Section>

          <Section card={false} title={T.ghLocalUnpublished}>
            {unpublished.length ? (
              <ul className="space-y-2">
                {unpublished.map((r) => (
                  <Card as="li" key={r.projectId} className="flex flex-wrap items-center gap-2">
                    <Link to={`/projects/${r.projectId}`} className="font-semibold text-fg hover:text-accent-fg">
                      {r.title}
                    </Link>
                    {r.projectStatus && <StatusBadge status={r.projectStatus} />}
                    <span className="font-mono text-caption text-fg-muted">{r.slug}</span>
                    <Button
                      size="sm"
                      icon="lock"
                      className="sm:ml-auto"
                      busy={busy === `link:${r.projectId}`}
                      disabled={busy !== null || r.projectStatus === 'building' || r.projectStatus === 'deploying'}
                      title={r.projectStatus === 'building' ? T.ghBusy : undefined}
                      onClick={() => act(`link:${r.projectId}`, () => api.githubLink(r.projectId!))}
                    >
                      {T.ghPublishPrivate}
                    </Button>
                  </Card>
                ))}
              </ul>
            ) : (
              none
            )}
          </Section>

          <Section card={false} title={T.ghRemoteOnly}>
            {remoteOnly.length ? (
              <ul className="space-y-1.5">
                {remoteOnly.map((r) => (
                  <li key={r.nameWithOwner} className="flex flex-wrap items-center gap-2 rounded-md bg-surface-1 px-3 py-2">
                    <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-caption text-fg-soft underline hover:text-accent-fg">
                      {r.nameWithOwner}
                      <Icon name="external" size={12} />
                    </a>
                    <span className="text-caption text-fg-muted">{r.visibility ? T.ghVisibility[r.visibility.toLowerCase()] ?? r.visibility.toLowerCase() : ''}</span>
                    {r.updatedAt && <span className="text-caption text-fg-muted sm:ml-auto">{new Date(r.updatedAt).toLocaleDateString('fr-FR')}</span>}
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="download"
                      busy={busy === `clone:${r.nameWithOwner}`}
                      disabled={busy !== null}
                      title={T.ghCloneHint}
                      onClick={() => act(`clone:${r.nameWithOwner}`, () => api.githubClone(r.nameWithOwner!))}
                    >
                      {T.ghClone}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              none
            )}
          </Section>

          <Section title={T.ghTrustedUsers} description={T.ghTrustedHint}>
            <div className="flex flex-wrap items-center gap-2">
              {trusted.map((login) => (
                <span key={login} className="inline-flex items-center gap-1 rounded-sm bg-surface-2 py-0.5 pl-2.5 text-caption text-fg-soft">
                  @{login}
                  <IconButton
                    icon="x"
                    size="sm"
                    label={T.ghTrustedRemove(login)}
                    onClick={() => act(`untrust:${login}`, () => api.removeTrustedUser(login).then((r) => setTrusted(r.users)))}
                  />
                </span>
              ))}
              <Input
                className="!w-48"
                aria-label={T.ghTrustedPlaceholder}
                placeholder={T.ghTrustedPlaceholder}
                value={newTrusted}
                onChange={(e) => setNewTrusted(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTrusted.trim()) addTrusted();
                }}
              />
              <Button size="sm" icon="plus" disabled={!newTrusted.trim() || busy !== null} onClick={addTrusted}>
                {T.ghTrustedAdd}
              </Button>
            </div>
          </Section>
        </>
      )}
    </div>
  );
}
