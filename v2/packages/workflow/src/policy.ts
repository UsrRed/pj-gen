// Policy predicates shared by the validator (static) and the engine (run time).
// See WORKFLOW-FORMAT.md § Contamination and § Politique d'outils.
import type { Policy } from './types.ts';

/** no tool at all, no MCP server */
export function toolLess(p: Policy | null | undefined): boolean {
  return !!p && p.tools === 'none' && !p.mcp?.length;
}
/** read-only file tools, no network, no MCP */
export function readOnly(p: Policy | null | undefined): boolean {
  return !!p && p.tools === 'read_only' && !p.mcp?.length && p.network?.mode === 'none';
}
/** disposable container, no network, no secret, no MCP */
export function isolated(p: Policy | null | undefined): boolean {
  return !!p && p.sandbox === 'container' && p.network?.mode === 'none' && !p.secrets?.env?.length && !p.mcp?.length;
}
/** acceptable for a step that receives untrusted text directly */
export function safeDirect(p: Policy | null | undefined): boolean {
  return toolLess(p) || readOnly(p);
}
/** acceptable for a step of a tainted run */
export function safeTainted(p: Policy | null | undefined): boolean {
  return safeDirect(p) || isolated(p);
}
/** a policy that hands secrets to the session (forbidden for runs derived from untrusted text) */
export function hasSecrets(p: Policy | null | undefined): boolean {
  return !!p?.secrets?.env?.length;
}
/** bypass (no per-call confirmation) only inside a disposable container */
export function permissionsOk(p: Policy | null | undefined): boolean {
  return !p || p.permissions !== 'bypass' || p.sandbox === 'container';
}
/** a gate whose answers come from outside the owner's UI (e.g. a GitHub comment) */
export function externalGate(st: any): boolean {
  return st?.kind === 'gate' && (st.gate.channels ?? []).some((c: string) => c !== 'ui');
}
