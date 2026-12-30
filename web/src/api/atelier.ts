// Atelier API (server/src/http/routes/atelier.ts): runs of the v2 engine, gates, editable workflow.
import { req } from './client.js';

export interface V2Status {
  enabled: boolean;
  pipelines: string[];
  bundle?: { id: string; version: string; sha256: string; origin: 'builtin' | 'custom'; fallback: string | null };
  openGates?: number;
}

export interface RunInfo {
  projectId: string;
  projectTitle: string;
  id: string;
  workflow: string;
  status: string;
  error: string | null;
  createdAt: number;
  updatedAt: number;
  costUsd: number;
  openGates: number;
  bundleSha: string;
}

export interface StepRow {
  key: string;
  step_id: string;
  status: string;
  attempt: number;
  cost_usd: number;
  started_at: number;
  ended_at: number | null;
  failure: { kind?: string; message?: string } | null;
}

export interface EventRow {
  seq: number;
  at: number;
  type: string;
  step_key: string | null;
  data: Record<string, unknown> | null;
}

export interface Gate {
  id: string;
  run_id: string;
  key: string;
  kind: string;
  spec: { message?: string; actions: string[]; step_id?: string };
  created_at: number;
  projectId?: string;
  projectTitle?: string;
  workflow?: string;
}

export interface RunDetail {
  run: { id: string; workflow: string; status: string; error: string | null; created_at: number; updated_at: number; costUsd: number; bundle_sha: string };
  projectTitle: string;
  steps: StepRow[];
  events: EventRow[];
  gates: Gate[];
  /** workflows of the version this run is pinned to */
  workflows: WorkflowSummary[];
}

export interface StepSummary {
  id: string;
  kind: string;
  description?: string;
  models?: string[];
  policy?: string;
  handler?: string;
  use?: string;
  workflow?: string;
  evaluators?: string[];
  conditional?: boolean;
  condition?: string;
  repeat?: string;
  next?: string[];
  branches?: { to: string; when?: string }[];
  onFailure?: string;
  children?: StepSummary[];
}

export interface WorkflowSummary {
  id: string;
  description?: string;
  params: string[];
  steps: StepSummary[];
}

export interface CheckResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  sha256?: string;
  summary?: { id: string; version: string; entry: string; workflows: WorkflowSummary[] };
}

export interface WorkflowDoc {
  source: string;
  origin: 'builtin' | 'custom';
  fallback: string | null;
  sha256: string;
  check: CheckResult;
  history: { file: string; sha256: string; at: number }[];
}

export const atelierApi = {
  status: () => req<V2Status>('/api/v2/status'),
  runs: () => req<{ runs: RunInfo[] }>('/api/v2/runs'),
  run: (projectId: string, runId: string) => req<RunDetail>(`/api/v2/runs/${encodeURIComponent(projectId)}/${encodeURIComponent(runId)}`),
  gates: () => req<{ gates: Gate[] }>('/api/v2/gates'),
  answer: (projectId: string, gateId: string, action: string, text?: string) =>
    req<{ ok: boolean; resumed: boolean }>(`/api/v2/gates/${encodeURIComponent(projectId)}/${encodeURIComponent(gateId)}`, {
      method: 'POST',
      body: JSON.stringify(text ? { action, text } : { action }),
    }),
  workflow: () => req<WorkflowDoc>('/api/v2/workflow'),
  builtin: () => req<{ source: string }>('/api/v2/workflow/builtin'),
  historyVersion: (file: string) => req<{ source: string }>(`/api/v2/workflow/history/${encodeURIComponent(file)}`),
  check: (source: string) => req<CheckResult>('/api/v2/workflow/check', { method: 'POST', body: JSON.stringify({ source }) }),
  activate: (source: string) => req<CheckResult>('/api/v2/workflow', { method: 'PUT', body: JSON.stringify({ source }) }),
  reset: () => req<{ ok: boolean }>('/api/v2/workflow', { method: 'DELETE', body: '{}' }),
};
