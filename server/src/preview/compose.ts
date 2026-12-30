import { execFile, execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface ComposeCtx {
  base: string;
  cwd: string;
  env: NodeJS.ProcessEnv;
}

/**
 * `docker compose up -d` returns at once: the app would look stopped while its containers run.
 * Run it attached, and rebuild the images so the preview always shows the current code.
 */
export function composeCommand(cmd: string): { base: string; run: (base: string) => string } | null {
  const m = /(docker[ -]compose\b[^&|;]*?)\sup\b([^&|;]*)/.exec(cmd);
  if (!m) return null;
  const opts = m[2].split(/\s+/).filter((o) => o && o !== '-d' && o !== '--detach');
  if (!opts.includes('--build') && !opts.includes('--no-build')) opts.unshift('--build');
  return { base: m[1], run: (base) => `${cmd.slice(0, m.index)}${base} up ${opts.join(' ')} ${cmd.slice(m.index + m[0].length)}`.trimEnd() };
}

const COMPOSE_FILES = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'];
const OVERRIDES = ['compose.override.yaml', 'compose.override.yml', 'docker-compose.override.yml', 'docker-compose.override.yaml'];

/**
 * The preview gets its own Compose project and drops the fixed `container_name`s: without this,
 * previewing a workspace would replace the containers of the user's own checkout of the same repo.
 */
export function isolateCompose(c: ComposeCtx, slug: string, overrideDir: string): ComposeCtx {
  const env: NodeJS.ProcessEnv = { ...c.env, COMPOSE_PROJECT_NAME: `pjgen-${slug}` };
  const files = [COMPOSE_FILES, OVERRIDES].flatMap((names) => names.filter((f) => fs.existsSync(path.join(c.cwd, f))).slice(0, 1));
  const explicit = /\s(-f|--file)[\s=]/.test(c.base);
  if (!files.length && !explicit) return { ...c, env };
  let services: string[];
  try {
    services = execFileSync('bash', ['-c', `${c.base} config --services`], { cwd: c.cwd, env, encoding: 'utf8', timeout: 10_000, stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n')
      .filter(Boolean);
  } catch {
    return { ...c, env }; // the launch itself will show Docker's error
  }
  fs.mkdirSync(overrideDir, { recursive: true });
  const override = path.join(overrideDir, `${slug}.yml`);
  fs.writeFileSync(override, `services:\n${services.map((s) => `  ${JSON.stringify(s)}:\n    container_name: !reset null\n`).join('')}`);
  if (explicit) return { ...c, base: `${c.base} -f '${override}'`, env };
  return { ...c, env: { ...env, COMPOSE_FILE: [...files, override].join(':') } };
}

export function runCompose(c: ComposeCtx, args: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile('bash', ['-c', `${c.base} ${args}`], { cwd: c.cwd, env: c.env, timeout: 40_000 }, (err, stdout) => (err ? reject(err) : resolve(stdout)));
  });
}

/** Fire and forget, for pj-gen's own shutdown: the command must outlive this process. */
export function stopComposeDetached(c: ComposeCtx): void {
  spawn('bash', ['-c', `${c.base} stop`], { cwd: c.cwd, env: c.env, detached: true, stdio: 'ignore' }).on('error', () => undefined).unref();
}

/** Published TCP ports out of `docker compose ps --format json` (one object per line, or one array in older versions). */
export function parsePorts(json: string): number[] {
  const rows = json
    .split('\n')
    .filter((l) => l.trim())
    .flatMap((l) => JSON.parse(l) as { Publishers?: { PublishedPort: number; Protocol: string }[] | null });
  const ports = rows.flatMap((r) => r.Publishers ?? []).filter((p) => p.PublishedPort > 0 && p.Protocol === 'tcp');
  return [...new Set(ports.map((p) => p.PublishedPort))];
}

export async function composePorts(c: ComposeCtx): Promise<number[]> {
  try {
    return parsePorts(await runCompose(c, 'ps --format json'));
  } catch {
    return [];
  }
}

/** First port that answers with an HTML page: skips databases and bare APIs. */
export async function findWebUrl(ports: number[]): Promise<string | null> {
  for (const port of ports) {
    const url = `http://localhost:${port}`;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      await res.body?.cancel();
      if (res.ok && res.headers.get('content-type')?.includes('text/html')) return url;
    } catch {
      /* not HTTP, or not ready yet */
    }
  }
  return null;
}
