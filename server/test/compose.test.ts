import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { composeCommand, isolateCompose, parsePorts } from '../src/preview/compose.js';
import { assistCommand } from '../src/console/consoleService.js';

describe('preview of a Docker Compose project', () => {
  it('runs attached with fresh images, whatever surrounds the command', () => {
    const run = (cmd: string) => {
      const c = composeCommand(cmd)!;
      return c.run(c.base);
    };
    expect(run('docker compose up -d')).toBe('docker compose up --build');
    expect(run('cp .env.example .env && docker compose -f dev.yml up --detach --build web && echo ok')).toBe(
      'cp .env.example .env && docker compose -f dev.yml up --build web && echo ok',
    );
    expect(composeCommand('npm run dev')).toBeNull();
  });

  it('reads the published ports, one object per line or one array', () => {
    const web = { Publishers: [{ PublishedPort: 8080, Protocol: 'tcp' }, { PublishedPort: 8080, Protocol: 'tcp' }] };
    const inner = { Publishers: [{ PublishedPort: 0, Protocol: 'tcp' }] };
    expect(parsePorts(`${JSON.stringify(web)}\n${JSON.stringify(inner)}\n`)).toEqual([8080]);
    expect(parsePorts(JSON.stringify([web, { Publishers: null }]))).toEqual([8080]);
  });

  it("never shares the Compose project or container names of the user's own checkout", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pjgen-compose-'));
    fs.writeFileSync(path.join(dir, 'docker-compose.yml'), 'services: {}\n');
    // `echo web #` stands for docker: it lists one service.
    const c = isolateCompose({ base: 'echo web #', cwd: dir, env: { PATH: process.env.PATH } }, 'demo', path.join(dir, 'out'));
    expect(c.env.COMPOSE_PROJECT_NAME).toBe('pjgen-demo');
    expect(c.env.COMPOSE_FILE).toBe(`docker-compose.yml:${path.join(dir, 'out/demo.yml')}`);
    expect(fs.readFileSync(path.join(dir, 'out/demo.yml'), 'utf8')).toContain('"web":\n    container_name: !reset null');
    fs.rmSync(dir, { recursive: true });
  });
});

it('« Dépannage » uses the paths of this install, never the container ones', () => {
  const cmd = assistCommand({ dbPath: "/tmp/l'essai/db.sqlite", port: 4310, workspaceRoot: '/home/x/ws' });
  expect(cmd).toMatch(/^cd '\/.+' && claude '/);
  expect(cmd).not.toContain('/app');
  expect(cmd).toContain("/tmp/l'\\''essai/db.sqlite");
  expect(cmd).toContain('http://127.0.0.1:4310');
});
