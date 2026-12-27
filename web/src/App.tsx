import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api/client.js';
import { fmtTime } from './lib/format.js';
import { ConfirmButton } from './components/ConfirmButton.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { ProjectPage } from './pages/ProjectPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { StatsPage } from './pages/StatsPage.js';
import { GithubPage } from './pages/GithubPage.js';
import { IssuePage } from './pages/IssuePage.js';
import { ConsolePage } from './pages/ConsolePage.js';
import { AtelierPage, AtelierRunPage } from './pages/AtelierPage.js';
import { useStore } from './store/useStore.js';
import { T } from './i18n/fr.js';
import { Alert, Badge, Button, cx, Icon, type IconName } from './ui/index.js';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto mt-16 max-w-xl">
          <Alert tone="danger" title="Erreur d'affichage" actions={<Button icon="refresh" onClick={() => location.reload()}>Recharger</Button>}>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-caption">{String(this.state.error?.stack ?? this.state.error)}</pre>
          </Alert>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Live (SSE) connection: a dot plus its text, never colour alone. */
function LiveIndicator({ connected, className }: { connected: boolean; className?: string }) {
  return (
    <span role="status" className={cx('flex items-center gap-1.5 text-caption', connected ? 'text-success-fg' : 'text-warning-fg', className)} title={connected ? T.connected : T.disconnected}>
      <span aria-hidden="true" className={cx('h-2 w-2 rounded-full', connected ? 'bg-success-solid' : 'animate-pulse bg-warning-solid')} />
      {connected ? T.connected : T.disconnected}
    </span>
  );
}

const NAV: { to: string; label: string; icon: IconName; match: (path: string, search: string) => boolean; title?: string }[] = [
  // Only the dashboard itself: a project page has its own title and breadcrumb, no tab is « current » there.
  { to: '/', label: T.dashboard, icon: 'home', match: (p) => p === '/' },
  { to: '/github', label: T.github, icon: 'github', match: (p) => p === '/github' },
  { to: '/console?debloquer=1', label: T.unblock, icon: 'wrench', title: T.consoleAssist, match: (p, s) => p === '/console' && s.includes('debloquer') },
  { to: '/console', label: T.console, icon: 'terminal', match: (p, s) => p === '/console' && !s.includes('debloquer') },
  { to: '/atelier', label: T.atelier, icon: 'workflow', title: T.atelierTitle, match: (p) => p.startsWith('/atelier') },
  { to: '/stats', label: T.stats, icon: 'chart', match: (p) => p === '/stats' },
  { to: '/settings', label: T.settings, icon: 'settings', match: (p) => p === '/settings' },
];

function Shell({ children }: { children: React.ReactNode }) {
  const connected = useStore((s) => s.connected);
  const quota = useStore((s) => s.quota);
  const setQuota = useStore((s) => s.setQuota);
  // SSE only runs on Dashboard/Project pages — seed the quota so the global buttons work everywhere.
  useEffect(() => {
    void api.quota().then(setQuota).catch(() => undefined);
  }, [setQuota]);
  // Simulation mode (PJGEN_FAKE_CLI): canned answers must never pass for a real assistant.
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    void api
      .health()
      .then((h) => setDemo(h.fakeCli))
      .catch(() => undefined);
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);
  // The live (SSE) feed only runs on the dashboard and project pages: elsewhere the
  // indicator would read "reconnexion…" forever, which looks like a failure.
  const liveFeed = location.pathname === '/' || location.pathname.startsWith('/projects/') || location.pathname === '/settings';
  const pauseAll = () => void api.pauseAll().then(() => api.quota().then(setQuota)).catch(() => undefined);
  const resumeAll = () => void api.resumeAll().then(() => api.quota().then(setQuota)).catch(() => undefined);
  const links = (mobile: boolean) =>
    NAV.map((n) => {
      const active = n.match(location.pathname, location.search);
      return (
        <Link
          key={n.to}
          to={n.to}
          title={n.title}
          aria-current={active ? 'page' : undefined}
          className={cx(
            // 44 × 44 px minimum on every size; in the phone menu, each entry spans the full width.
            'flex min-h-11 min-w-11 items-center gap-2 whitespace-nowrap rounded-md px-3 transition-colors',
            mobile ? 'w-full text-body' : 'xl:px-2.5',
            active ? 'bg-surface-2 font-semibold text-fg' : 'text-fg-muted hover:bg-surface-1 hover:text-fg',
          )}
        >
          <Icon name={n.icon} size={mobile ? 18 : 16} />
          {n.label}
        </Link>
      );
    });
  // Header (mouse): compact; phone menu: full 44 px target.
  const globalPause = (size: 'sm' | 'md') =>
    quota?.globalPaused ? (
      <Button variant="secondary" size={size} icon="play" onClick={resumeAll}>
        {T.resumeAll}
      </Button>
    ) : (
      // A global, high-impact action: a real (secondary) button with its icon, never styled like a nav link.
      <ConfirmButton label={T.pauseAll} confirmLabel={T.pauseAllConfirm} variant="secondary" size={size} icon="pause" onConfirm={pauseAll} />
    );
  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="sticky top-0 z-40 bg-page/90 shadow-raised backdrop-blur">
        <div className="mx-auto flex min-h-[var(--header-height)] max-w-6xl items-center gap-3 px-4 py-2">
          <Link to="/" className="flex min-h-11 min-w-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md" aria-label={`${T.appName} — ${T.dashboard}`}>
            <span className="text-title font-bold tracking-tight text-accent-fg">{T.appName}</span>
            <span className="hidden text-caption text-fg-muted xl:inline">{T.tagline}</span>
          </Link>
          {liveFeed && <LiveIndicator connected={connected} className="ml-auto lg:hidden" />}
          <Button
            variant="secondary"
            icon={menuOpen ? 'x' : 'menu'}
            className={cx('lg:hidden', !liveFeed && 'ml-auto')}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {T.menu}
          </Button>
          <nav aria-label="Navigation principale" className="ml-auto hidden items-center gap-1 lg:flex">
            {links(false)}
          </nav>
          <div className="hidden items-center gap-3 border-l border-line pl-3 lg:flex">
            {quota?.scheduledCut && (
              <Badge tone="accent" icon="clock" title={T.cutScheduled(new Date(quota.scheduledCut.targetAt).toLocaleString('fr-FR'))}>
                {T.cutShort(fmtTime(quota.scheduledCut.targetAt))}
              </Badge>
            )}
            {quota?.globalPaused && <Badge tone="warning" icon="pause">{T.globalPausedPill}</Badge>}
            {globalPause('sm')}
            {liveFeed && <LiveIndicator connected={connected} />}
          </div>
        </div>
        {menuOpen && (
          /* Its own surface (card fill + top rule), so the open menu never blends into the page. */
          <nav id="menu-mobile" aria-label="Navigation principale" className="flex flex-col gap-1 border-t border-line bg-surface-1 px-4 pb-4 pt-2 shadow-overlay lg:hidden">
            {links(true)}
            <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-line pt-3">
              {quota?.globalPaused && <Badge tone="warning" icon="pause">{T.globalPausedPill}</Badge>}
              {globalPause('md')}
            </div>
          </nav>
        )}
      </header>
      {demo && (
        /* Neutral, not yellow: the warning colour is kept for what asks the user to act. */
        <div role="note" className="border-b border-line bg-surface-1">
          <p className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2 text-caption text-fg-soft">
            <Icon name="info" className="mt-0.5 shrink-0 text-info-fg" />
            {/* Phone: one short line, so the page content starts higher; the full sentence on wider screens. */}
            <span className="sm:hidden">{T.demoBannerShort}</span>
            <span className="hidden sm:inline">{T.demoBanner}</span>
          </p>
        </div>
      )}
      <main className="mx-auto min-w-0 max-w-6xl px-4 py-4 sm:py-6">{children}</main>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Shell>
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects/:id" element={<ProjectPage />} />
            <Route path="/projects/:id/issues/:issueId" element={<IssuePage />} />
            <Route path="/github" element={<GithubPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/console" element={<ConsolePage />} />
            <Route path="/atelier" element={<AtelierPage />} />
            <Route path="/atelier/runs/:projectId/:runId" element={<AtelierRunPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </ErrorBoundary>
      </Shell>
    </BrowserRouter>
  );
}
