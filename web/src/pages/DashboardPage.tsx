import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { needsAction, ProjectCard } from '../components/ProjectCard.js';
import { NewProjectModal } from '../components/NewProjectModal.js';
import { QuotaBanner, QuotaGauge } from '../components/QuotaBanner.js';
import { T } from '../i18n/fr.js';
import { fmtCount } from '../lib/format.js';
import { Button, EmptyState, Icon, PageHeader, Section } from '../ui/index.js';
import type { ProjectStatus } from '@pjgen/shared';

const URGENT: ProjectStatus[] = ['failed', 'deploy_failed', 'awaiting_deploy_approval', 'spec_ready', 'draft', 'interrupted', 'paused_user'];
const urgency = (s: ProjectStatus) => {
  const i = URGENT.indexOf(s);
  return i === -1 ? URGENT.length : i;
};

export function DashboardPage() {
  const projects = useStore((s) => s.projects);
  const queue = useStore((s) => s.queue);
  const settings = useStore((s) => s.settings);
  const setProjects = useStore((s) => s.setProjects);
  const setQueue = useStore((s) => s.setQueue);
  const setQuota = useStore((s) => s.setQuota);
  const setSettings = useStore((s) => s.setSettings);
  const [showNew, setShowNew] = useState(false);
  useSse(null);

  useEffect(() => {
    void api.listProjects().then((r) => {
      setProjects(r.projects);
      setQueue(r.queue);
    });
    void api.quota().then(setQuota);
    void api.settings().then(setSettings);
  }, [setProjects, setQueue, setQuota, setSettings]);

  // Projects waiting on the user first (failed, to approve, to answer), then by recency.
  const all = useMemo(
    () => Object.values(projects).sort((a, b) => urgency(a.status) - urgency(b.status) || b.createdAt - a.createdAt),
    [projects],
  );
  const todo = all.filter((p) => needsAction(p.status));
  const others = all.filter((p) => !needsAction(p.status));
  const active = queue.activeIds.map((id) => projects[id]).filter(Boolean);
  const queued = queue.queuedIds.map((id) => projects[id]).filter(Boolean);
  const slots = settings?.maxConcurrentBuilds ?? 2;

  const quota = useStore((s) => s.quota);
  const consumed = quota?.window.tokensInWindow.total ?? 0;

  // Mobile: the projects (sorted by urgency) come first, the gauge and build slots after them,
  // so a project needing action is visible without scrolling — and a one-line summary under the
  // title keeps « is something building, how much quota is left » visible at a glance.
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={T.dashboard}
        compact
        meta={
          <a href="#activite" className="inline-flex min-h-11 items-center gap-2 text-fg-soft underline-offset-4 hover:underline md:hidden">
            <Icon name={active.length ? 'loader' : 'clock'} className={active.length ? 'animate-spin text-accent-fg' : ''} />
            {T.dashboardSummary(active.length, slots, consumed ? fmtCount(consumed) : null)}
          </a>
        }
        primaryAction={
          <Button variant="primary" icon="plus" onClick={() => setShowNew(true)}>
            {T.newProject}
          </Button>
        }
      />
      <QuotaBanner gauge={false} />

      <div id="activite" className="order-3 scroll-mt-24 md:order-none">
        <QuotaGauge />
      </div>

      <Section card={false} className="order-4 md:order-none" title={`${T.activeBuilds} (${active.length}/${slots})`}>
        {active.length === 0 ? (
          <EmptyState compact icon="clock" title={T.noActiveBuilds} description={T.noActiveBuildsHint} />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {active.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </Section>

      {queued.length > 0 && (
        <Section card={false} className="order-5 md:order-none" title={`${T.queue} (${queued.length})`}>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            {queued.map((p) => (
              <ProjectCard key={p.id} p={p} compact />
            ))}
          </div>
        </Section>
      )}

      {/* Projects waiting on the user get their own group, first: the one to handle is found at a glance. */}
      {todo.length > 0 && (
        <Section card={false} className="order-1 md:order-none" title={T.todoProjects(todo.length)} description={T.todoProjectsHint}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {todo.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        </Section>
      )}

      <Section card={false} className="order-2 md:order-none" title={todo.length > 0 ? T.otherProjects : T.allProjects}>
        {all.length === 0 ? (
          <EmptyState
            icon="folder"
            title={T.noProjects}
            action={
              <Button variant="secondary" icon="plus" onClick={() => setShowNew(true)}>
                {T.newProject}
              </Button>
            }
          />
        ) : others.length === 0 ? (
          <p className="text-fg-muted">{T.noOtherProjects}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {others.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </Section>

      {showNew && <NewProjectModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
