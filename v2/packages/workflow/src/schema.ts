import { readFileSync } from 'node:fs';

/** JSON Schema (2020-12) of the pjgen.workflow/v0 format. */
export const SCHEMA: Record<string, unknown> = JSON.parse(
  readFileSync(new URL('../schema/workflow.schema.json', import.meta.url), 'utf8'),
);
export const FORMAT = 'pjgen.workflow/v0';
