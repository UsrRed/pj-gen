// Evaluators of module 4 (docs/v2/EVALUATORS.md), registered in the engine by `impl` name:
//   new Engine({ …, evaluators: EVALUATORS })
import type { EvaluatorImpl } from '@pjgen/engine';
import { command } from './command.ts';
import { requestCheck } from './request-check.ts';
import { outputJudge } from './output-judge.ts';
import { uxJudge } from './ux-judge.ts';
import { securityVerdict } from './security-verdict.ts';

export const EVALUATORS: Record<string, EvaluatorImpl> = {
  command,
  request_check: requestCheck,
  output_judge: outputJudge,
  ux_judge: uxJudge,
  security_verdict: securityVerdict,
};

export { command, requestCheck, outputJudge, uxJudge, securityVerdict };
export { REQUEST_CHECK_SCHEMA, requestCheckPrompt } from './request-check.ts';
export { ISSUE_VERDICT_SCHEMA, SIGNALS, securityPrompt } from './security-verdict.ts';
export { PJGEN_UX_AXES, PJGEN_UX_RUBRIC, UX_JUDGE_SCHEMA, UX_COMPARE_SCHEMA } from './ux-judge.ts';
export { scoreRubric, rubricFindings, rubricText, NOTES_SCHEMA } from './rubric.ts';
export type { Rubric, Criterion, Axis, Note, Scored } from './rubric.ts';
