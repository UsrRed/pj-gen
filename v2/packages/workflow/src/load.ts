import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import YAML from 'yaml';
import type { Bundle } from './types.ts';

export interface LoadedBundle { bundle: Bundle; sha256: string; path: string }

/** Parse a bundle file (YAML or JSON). Anchors/aliases allowed, duplicate keys refused. */
export function loadBundle(path: string): LoadedBundle {
  const text = readFileSync(path, 'utf8');
  const doc = YAML.parseDocument(text, { uniqueKeys: true });
  if (doc.errors.length) throw new Error(`YAML: ${doc.errors.map((e) => e.message).join('; ')}`);
  const bundle = doc.toJS({ maxAliasCount: 100 }) as Bundle;
  return { bundle, sha256: createHash('sha256').update(text).digest('hex'), path };
}

/** Same as loadBundle, from text (an edited bundle that is not on disk yet). */
export function parseBundle(text: string): { bundle: Bundle; sha256: string } {
  const doc = YAML.parseDocument(text, { uniqueKeys: true });
  if (doc.errors.length) throw new Error(`YAML: ${doc.errors.map((e) => e.message).join('; ')}`);
  const bundle = doc.toJS({ maxAliasCount: 100 }) as Bundle;
  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) throw new Error('le document n’est pas un objet YAML');
  return { bundle, sha256: createHash('sha256').update(text).digest('hex') };
}
