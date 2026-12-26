import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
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
import { useStore } from './store/useStore.js';
import { T } from './i18n/fr.js';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto mt-16 max-w-xl rounded-xl border border-red-500/40 bg-red-500/10 p-6 text-sm text-red-200">
          <div className="font-semibold">Erreur d'affichage</div>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs">{String(this.state.error?.stack ?? this.state.error)}</pre>
          <button className="btn-ghost mt-4" onClick={() => location.reload()}>
            Recharger
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
  const navCls = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap ${isActive ? 'font-semibold text-zinc-100 underline decoration-indigo-400 underline-offset-4' : 'text-zinc-400 hover:text-zinc-100'}`;
  const links = (
    <>
      <NavLink to="/" end className={navCls}>
        🏠 {T.dashboard}
      </NavLink>
      <NavLink to="/github" className={navCls}>
        🐙 {T.github}
      </NavLink>
      <NavLink
        to="/console?debloquer=1"
        title={T.consoleAssist}
        className={() => `whitespace-nowrap ${location.pathname === '/console' && location.search.includes('debloquer') ? 'font-semibold text-zinc-100' : 'text-zinc-400 hover:text-zinc-100'}`}
      >
        🛠 {T.unblock}
      </NavLink>
      <NavLink
        to="/console"
        className={() => `whitespace-nowrap ${location.pathname === '/console' && !location.search.includes('debloquer') ? 'font-semibold text-zinc-100 underline decoration-indigo-400 underline-offset-4' : 'text-zinc-400 hover:text-zinc-100'}`}
      >
        ⌨ {T.console}
      </NavLink>
      <NavLink to="/stats" className={navCls}>
        📊 {T.stats}
      </NavLink>
      <NavLink to="/settings" className={navCls}>
        ⚙ {T.settings}
      </NavLink>
    </>
  );
  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-baseline gap-2 whitespace-nowrap" aria-label={`${T.appName} — ${T.dashboard}`}>
            <span className="text-lg font-bold tracking-tight text-indigo-400">⚡ {T.appName}</span>
            <span className="hidden text-xs text-zinc-500 lg:inline">{T.tagline}</span>
          </Link>
          {liveFeed && (
            <span
              className={`ml-auto flex items-center gap-1.5 text-xs lg:hidden ${connected ? 'text-emerald-400' : 'text-amber-400'}`}
              title={connected ? T.connected : T.disconnected}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'animate-pulse bg-amber-400'}`} />
              {connected ? T.connected : T.disconnected}
            </span>
          )}
          <button
            className={`btn-ghost !px-3 !py-1.5 text-sm lg:hidden ${liveFeed ? '' : 'ml-auto'}`}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? '✕' : '☰'} {T.menu}
          </button>
          <nav className="ml-auto hidden items-center gap-3 text-sm lg:flex">
            {quota?.scheduledCut && (
              <span
                className="hidden text-xs text-indigo-300 sm:inline"
                title={T.cutScheduled(new Date(quota.scheduledCut.targetAt).toLocaleString('fr-FR'))}
              >
                ✂ {fmtTime(quota.scheduledCut.targetAt)}
              </span>
            )}
            {quota?.globalPaused ? (
              <>
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-300">
                  {T.globalPausedPill}
                </span>
                <button
                  className="btn-primary !px-2.5 !py-1 text-xs"
                  onClick={() => void api.resumeAll().then(() => api.quota().then(setQuota)).catch(() => undefined)}
                >
                  {T.resumeAll}
                </button>
              </>
            ) : (
              <ConfirmButton
                label={T.pauseAll}
                confirmLabel={T.pauseAllConfirm}
                className="btn-ghost !px-2.5 !py-1 text-xs"
                onConfirm={() => void api.pauseAll().then(() => api.quota().then(setQuota)).catch(() => undefined)}
              />
            )}
            {liveFeed && (
              <span className={`flex items-center gap-1.5 text-xs ${connected ? 'text-emerald-400' : 'text-amber-400'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'animate-pulse bg-amber-400'}`} />
                {connected ? T.connected : T.disconnected}
              </span>
            )}
            {links}
          </nav>
        </div>
        {menuOpen && (
          <nav id="menu-mobile" className="flex flex-col gap-3 border-t border-zinc-800 px-4 py-3 text-base lg:hidden">
            {links}
            <div className="border-t border-zinc-800 pt-3">
              {quota?.globalPaused ? (
                <button
                  className="btn-primary text-sm"
                  onClick={() => void api.resumeAll().then(() => api.quota().then(setQuota)).catch(() => undefined)}
                >
                  {T.resumeAll}
                </button>
              ) : (
                <ConfirmButton
                  label={T.pauseAll}
                  confirmLabel={T.pauseAllConfirm}
                  className="btn-ghost text-sm"
                  onConfirm={() => void api.pauseAll().then(() => api.quota().then(setQuota)).catch(() => undefined)}
                />
              )}
            </div>
          </nav>
        )}
      </header>
      {demo && (
        <div role="note" className="border-b border-amber-500/30 bg-amber-500/10">
          <p className="mx-auto max-w-6xl px-4 py-2 text-xs text-amber-200">🧪 {T.demoBanner}</p>
        </div>
      )}
      <main className="mx-auto min-w-0 max-w-6xl px-4 py-6">{children}</main>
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
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </ErrorBoundary>
      </Shell>
    </BrowserRouter>
  );
}
