import { useEffect, useState } from 'react';
import type { ArtifactNode } from '@pjgen/shared';
import { Markdown } from './Markdown.js';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { fmtSize, localizeStamps } from '../lib/format.js';
import { T } from '../i18n/fr.js';
import { Alert, Button, Card, cx, Icon } from '../ui/index.js';

/** One folder: a single open/closed chevron (the browser's own marker is hidden, it doubled ours). */
function DirNode({ node, onOpen, depth, selected }: { node: ArtifactNode; onOpen: (p: string) => void; depth: number; selected: string | null }) {
  const [open, setOpen] = useState(depth < 1);
  return (
    <details open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary className="flex min-h-9 cursor-pointer list-none select-none items-center gap-1.5 rounded-sm px-1 text-fg-soft hover:bg-surface-2 hover:text-fg pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden">
        <Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} className="text-fg-muted" />
        <Icon name="folder" size={14} className="text-fg-muted" />
        {node.name}
      </summary>
      {node.children && <Tree nodes={node.children} onOpen={onOpen} depth={depth + 1} selected={selected} />}
    </details>
  );
}

function Tree({ nodes, onOpen, depth = 0, selected }: { nodes: ArtifactNode[]; onOpen: (p: string) => void; depth?: number; selected: string | null }) {
  return (
    <ul className={depth ? 'ml-3 border-l border-line pl-2' : ''}>
      {nodes.map((n) => (
        <li key={n.path}>
          {n.type === 'dir' ? (
            <DirNode node={n} onOpen={onOpen} depth={depth} selected={selected} />
          ) : (
            <button
              type="button"
              aria-current={selected === n.path ? 'true' : undefined}
              className={cx(
                'flex min-h-9 w-full items-center gap-1.5 rounded-sm px-1 text-left hover:bg-surface-2 pointer-coarse:min-h-11',
                selected === n.path ? 'bg-surface-3 text-fg' : 'text-fg-soft',
              )}
              onClick={() => onOpen(n.path)}
            >
              <Icon name="file" size={14} className="text-fg-muted" />
              <span className="min-w-0 flex-1 truncate">{n.name}</span>
              <span className="shrink-0 text-caption text-fg-muted">{fmtSize(n.size)}</span>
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
      <Card padding="sm" className="flex flex-wrap items-center gap-2">
        <span className="text-caption text-fg-muted">{T.workspace} :</span>
        <code id="pjgen-workspace-path" className="min-w-0 flex-1 select-all truncate rounded-sm bg-page px-2 py-1.5 font-mono text-caption text-fg-soft">
          {workspacePath}
        </code>
        <Button size="sm" variant="ghost" icon={copied ? 'check' : 'copy'} onClick={() => void copy()}>
          {copied ? T.copied : T.copyPath}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon="folder"
          title={T.openFolderHint}
          onClick={() => {
            setOpenError(null);
            void api.openFolder(projectId).catch((e) => setOpenError((e as Error).message));
          }}
        >
          {T.openFolder}
        </Button>
      </Card>
      {openError && (
        <Alert tone="warning" className="mt-2">
          {openError}
        </Alert>
      )}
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
    { label: T.artifactsSpec, hint: T.artifactsSpecHint, path: docPath('SPEC.md') },
    { label: T.artifactsProgress, hint: T.artifactsProgressHint, path: docPath('PROGRESS.md') },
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
  // A key document already has its title above: its own leading « # … » becomes the subtitle
  // instead of being shown a second time right under it.
  const leadingH1 = selectedShortcut && isMd ? /^\s*#\s+(.+?)\s*(?:\n|$)/.exec(content) : null;
  const body = leadingH1 ? content.slice(leadingH1[0].length) : content;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
      <WorkspaceBar projectId={projectId} workspacePath={workspacePath} />
      <Card padding="sm" as="nav" aria-label={T.artifactsNav} className="max-h-[calc(100vh-16rem)] overflow-y-auto">
        {tree.length === 0 && <div className="text-fg-muted">{T.loading}</div>}
        {shortcuts.length > 0 && (
          <div className="mb-3 pb-1">
            <h3 className="mb-1.5 px-1 font-semibold text-fg">{T.artifactsShortcuts}</h3>
            <ul className="space-y-1">
              {shortcuts.map((s) => (
                <li key={s.path}>
                  <button
                    type="button"
                    className={cx(
                      'flex min-h-11 w-full flex-col justify-center rounded-md px-2 py-1 text-left hover:bg-surface-2',
                      selected === s.path ? 'bg-surface-3 text-fg' : 'text-fg-soft',
                    )}
                    aria-label={`${s.label} — ${s.hint}`}
                    aria-current={selected === s.path ? 'true' : undefined}
                    onClick={() => setSelected(s.path)}
                  >
                    <span className="block font-medium">{s.label}</span>
                    <span className="block text-caption text-fg-muted">{s.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Tree nodes={tree} onOpen={setSelected} selected={selected} />
      </Card>
      <Card className="max-h-[calc(100vh-16rem)] overflow-y-auto" tabIndex={0} aria-label={selectedShortcut?.label ?? selected ?? T.noSpec}>
        {error && <Alert tone="danger">{error}</Alert>}
        {!selected && !error && <div className="text-fg-muted">{T.noSpec}</div>}
        {selected && !error && (
          <>
            <div className="mb-3 text-caption text-fg-muted">
              {/* A key document reads by its name; the file path is only shown for raw files. */}
              {selectedShortcut ? (
                <h3 className="text-title font-semibold text-fg" title={selected}>
                  {selectedShortcut.label}
                  {truncated ? <span className="ml-1 text-caption font-normal text-fg-muted">{T.truncated}</span> : null}
                  {leadingH1 && <span className="block text-caption font-normal text-fg-muted">{localizeStamps(leadingH1[1])}</span>}
                </h3>
              ) : (
                <p>
                  <span className="font-mono">{selected}</span>
                  {truncated ? ` ${T.truncated}` : ''}
                </p>
              )}
            </div>
            {isMd ? (
              <div className="prose-chat">
                <Markdown>{localizeStamps(body)}</Markdown>
              </div>
            ) : (
              <pre className="overflow-x-auto whitespace-pre-wrap break-all font-mono text-caption text-fg-soft">{content}</pre>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
