// Headless browser given to the UX tester (policy `ux_browser`, MCP server `navigateur`).
// Same server as ux/boucle.sh, run next to pj-gen instead of in its own container.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import type { McpServerConfig } from '../claude/types.js';

export const BROWSER_MCP = 'navigateur';
const MOBILE_CONFIG = path.resolve(import.meta.dirname, '../../../ux/navigateur-mobile.json');

/** PJGEN_BROWSER_PATH, else the newest Chromium in Playwright's cache (projects download theirs there). */
export function findBrowser(cache = process.env.PLAYWRIGHT_BROWSERS_PATH ?? path.join(os.homedir(), '.cache', 'ms-playwright')): string | null {
  const forced = process.env.PJGEN_BROWSER_PATH;
  if (forced) return fs.existsSync(forced) ? forced : null;
  let dirs: string[] = [];
  try {
    dirs = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d));
  } catch {
    return null;
  }
  dirs.sort((a, b) => Number(b.slice(9)) - Number(a.slice(9)));
  for (const d of dirs) {
    for (const sub of ['chrome-linux64', 'chrome-linux']) {
      const exe = path.join(cache, d, sub, 'chrome');
      if (fs.existsSync(exe)) return exe;
    }
  }
  return null;
}

/** `cwd` receives the screenshots; its last folder is the profile (`captures/mobile`). */
export function browserMcp(browser: string, cwd: string): McpServerConfig {
  const cli = path.join(path.dirname(createRequire(import.meta.url).resolve('@playwright/mcp/package.json')), 'cli.js');
  const profile = path.basename(cwd) === 'mobile' ? ['--config', MOBILE_CONFIG] : ['--viewport-size', '1280x800'];
  return { name: BROWSER_MCP, command: process.execPath, args: [cli, '--headless', '--isolated', '--executable-path', browser, '--output-dir', cwd, ...profile] };
}
