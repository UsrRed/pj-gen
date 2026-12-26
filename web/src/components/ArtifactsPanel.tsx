import { useEffect, useState } from 'react';
import type { ArtifactNode } from '@pjgen/shared';
import { Markdown } from './Markdown.js';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { fmtSize, localizeStamps } from '../lib/format.js';
import { T } from '../i18n/fr.js';

/** One folder: a single open/closed chevron (the browser's own marker is hidden, it doubled ours). */
function DirNode({ node, onOpen, depth, selected }: { node: ArtifactNode; onOpen: (p: string) => void; depth: number; selected: string | null }) {
  const [open, setOpen] = useState(depth < 1);
  return (
    <details open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary className="flex min-h-8 cursor-pointer list-none select-none items-center gap-1.5 py-0.5 text-sm text-zinc-300 hover:text-zinc-100 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="inline-block w-3 text-zinc-400">{open ? '▾' : '▸'}</span>
        {node.name}/
      </summary>
      {node.children && <Tree nodes={node.children} onOpen={onOpen} depth={depth + 1} selected={selected} />}
    </details>
  );
}

function Tree({ nodes, onOpen, depth = 0, selected }: { nodes: ArtifactNode[]; onOpen: (p: string) => void; depth?: number; selected: string | null }) {
  return (
    <ul className={depth ? 'ml-3 border-l border-zinc-800 pl-2' : ''}>
      {nodes.map((n) => (
        <li key={n.path}>
          {n.type === 'dir' ? (
            <DirNode node={n} onOpen={onOpen} depth={depth} selected={selected} />
          ) : (
            <button
              className={`flex w-full items-center justify-between gap-2 rounded px-1 py-0.5 text-left text-sm hover:bg-zinc-800/60 ${
                selected === n.path ? 'bg-zinc-800 text-indigo-300' : 'text-zinc-300'
              }`}
              onClick={() => onOpen(n.path)}
            >
              <span className="truncate">{n.name}</span>
              <span className="shrink-0 text-[11px] text-zinc-400">{fmtSize(n.size)}</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function WorkspaceBar({ projectId, workspacePath }: { projectId: string; workspacePath: string }) {
  const [copied, setCopied] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(workspacePath);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked (http/permissions): select the path so Ctrl+C works
      const el = document.getElementById('pjgen-workspace-path');
      if (el) window.getSelection()?.selectAllChildren(el);
    }
  };

  return (
    <div className="lg:col-span-2">
      <div className="card flex flex-wrap items-center gap-2 px-3 py-2">
        <span className="text-xs text-zinc-500">{T.workspace} :</span>
        <code id="pjgen-workspace-path" className="min-w-0 flex-1 select-all truncate rounded bg-zinc-950 px-2 py-1 font-mono text-xs text-zinc-300">
          {workspacePath}
        </code>
        <button className="btn-ghost !px-2.5 !py-1 !text-xs" onClick={() => void copy()}>
          {copied ? T.copied : T.copyPath}
        </button>
        <button
          className="btn-ghost !px-2.5 !py-1 !text-xs"
          title="Ouvre le gestionnaire de fichiers sur la machine qui héberge pj-gen"
          onClick={() => {
            setOpenError(null);
            void api.openFolder(projectId).catch((e) => setOpenError((e as Error).message));
          }}
        >
          {T.openFolder}
        </button>
      </div>
      {openError && <div className="mt-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">{openError}</div>}
    </div>
  );
}

export function ArtifactsPanel({ projectId, workspacePath }: { projectId: string; workspacePath: string }) {
  const [tree, setTree] = useState<ArtifactNode[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const artifactsVersion = useStore((s) => s.artifactsVersion);

  useEffect(() => {
    void api
      .artifacts(projectId)
      .then((r) => setTree(r.tree))
      .catch((e) => setError((e as Error).message));
  }, [projectId, artifactsVersion]);

  useEffect(() => {
    if (!selected) return;
    void api
      .artifactFile(projectId, selected)
      .then((r) => {
        setContent(r.content);
        setTruncated(r.truncated);
        setError(null);
      })
      .catch((e) => setError((e as Error).message));
  }, [projectId, selected, artifactsVersion]);

  const docs = tree.find((n) => n.name === 'docs' && n.type === 'dir');
  const docPath = (name: string) => docs?.children?.find((n) => n.name === name && n.type !== 'dir')?.path ?? null;
  // Plain-language entry points, the end-of-build report first: nobody should have to guess file names.
  const shortcuts = [
    { label: T.artifactsReport, hint: T.artifactsReportHint, path: docPath('FEATURE_AUDIT.md') },
    { label: T.artifactsSpec, hint: 'Ce qui a été demandé et validé', path: docPath('SPEC.md') },
    { label: T.artifactsProgress, hint: 'Ce qui a été fait, étape par étape', path: docPath('PROGRESS.md') },
  ].filter((s): s is { label: string; hint: string; path: string } => s.path !== null);

  useEffect(() => {
    if (!selected && tree.length) {
      const first = docPath('FEATURE_AUDIT.md') ?? docPath('SPEC.md');
      if (first) setSelected(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree, selected]);

  const isMd = selected?.endsWith('.md');
  const selectedShortcut = shortcuts.find((s) => s.path === selected);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
      <WorkspaceBar projectId={projectId} workspacePath={workspacePath} />
      <div className="card max-h-[calc(100vh-16rem)] overflow-y-auto p-3">
        {tree.length === 0 && <div className="text-sm text-zinc-400">{T.loading}</div>}
        {shortcuts.length > 0 && (
          <div className="mb-3 border-b border-zinc-800 pb-3">
            <h3 className="mb-1.5 text-sm font-semibold text-zinc-300">{T.artifactsShortcuts}</h3>
            <ul className="space-y-1">
              {shortcuts.map((s) => (
                <li key={s.path}>
                  <button
                    className={`flex min-h-11 w-full flex-col justify-center rounded px-2 py-1 text-left hover:bg-zinc-800/60 ${
                      selected === s.path ? 'bg-zinc-800 text-indigo-300' : 'text-zinc-200'
                    }`}
                    aria-label={`${s.label} — ${s.hint}`}
                    aria-current={selected === s.path ? 'true' : undefined}
                    onClick={() => setSelected(s.path)}
                  >
                    <span className="block text-sm font-medium">{s.label}</span>
                    <span className="block text-xs text-zinc-400">{s.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Tree nodes={tree} onOpen={setSelected} selected={selected} />
      </div>
      <div className="card max-h-[calc(100vh-16rem)] overflow-y-auto p-4">
        {error && <div className="text-sm text-red-400">{error}</div>}
        {!selected && !error && <div className="text-sm text-zinc-400">{T.noSpec}</div>}
        {selected && !error && (
          <>
            <div className="mb-2 border-b border-zinc-800 pb-2 text-xs text-zinc-400">
              {/* A key document reads by its name; the file path is only shown for raw files. */}
              {selectedShortcut ? (
                <h3 className="text-sm font-semibold text-zinc-200" title={selected}>
                  {selectedShortcut.label}
                  {truncated ? <span className="ml-1 font-normal text-zinc-400">(tronqué)</span> : null}
                </h3>
              ) : (
                <p>
                  <span className="font-mono">{selected}</span>
                  {truncated ? ' (tronqué)' : ''}
                </p>
              )}
            </div>
            {isMd ? (
              <div className="prose-chat">
                <Markdown>{localizeStamps(content)}</Markdown>
              </div>
            ) : (
              <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-xs text-zinc-300">{content}</pre>
            )}
          </>
        )}
      </div>
    </div>
  );
}
