import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { ProjectCard } from '../components/ProjectCard.js';
import { NewProjectModal } from '../components/NewProjectModal.js';
import { QuotaBanner, QuotaGauge } from '../components/QuotaBanner.js';
import { T } from '../i18n/fr.js';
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
  const active = queue.activeIds.map((id) => projects[id]).filter(Boolean);
  const queued = queue.queuedIds.map((id) => projects[id]).filter(Boolean);
  const slots = settings?.maxConcurrentBuilds ?? 2;

  // Mobile: the projects (sorted by urgency) come first, the gauge and build slots after them,
  // so a project needing action is visible without scrolling. Desktop keeps the overview order.
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">{T.dashboard}</h1>
      <QuotaBanner gauge={false} />

      <div className="order-3 md:order-none">
        <QuotaGauge />
      </div>

      <section className="order-4 md:order-none">
        <h2 className="mb-2 text-sm font-semibold text-zinc-300">
          {T.activeBuilds} ({active.length}/{slots})
        </h2>
        {active.length === 0 ? (
          <p className="text-sm text-zinc-400">{T.noActiveBuilds}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {active.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
            {Array.from({ length: Math.max(0, slots - active.length) }).map((_, i) => (
              <div key={i} className="card hidden items-center justify-center border-dashed px-3 py-2 text-sm text-zinc-400 md:flex">
                {T.emptySlot}
              </div>
            ))}
          </div>
        )}
      </section>

      {queued.length > 0 && (
        <section className="order-5 md:order-none">
          <h2 className="mb-2 text-sm font-semibold text-zinc-300">
            {T.queue} ({queued.length})
          </h2>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            {queued.map((p) => (
              <ProjectCard key={p.id} p={p} compact />
            ))}
          </div>
        </section>
      )}

      <section className="order-2 md:order-none">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-300">{T.allProjects}</h2>
          <button className="btn-primary min-h-11" onClick={() => setShowNew(true)}>
            + {T.newProject}
          </button>
        </div>
        {all.length === 0 ? (
          <div className="card p-10 text-center text-zinc-500">{T.noProjects}</div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {all.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      {showNew && <NewProjectModal onClose={() => setShowNew(false)} />}
    </div>
  );
}
