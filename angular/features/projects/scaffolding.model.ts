import type { StepStatus } from './artifacts.model';

export const STAGES = ['design', 'plan', 'build', 'verify'] as const;
export type ScaffoldingStageId = (typeof STAGES)[number];

/** Mirrors `Stage` in desktop/src/features/projects/scaffolding.rs. */
export type ScaffoldingStage = ScaffoldingStageId | 'done';

/** Mirrors `Access` in desktop/src/features/projects/scaffolding.rs. */
export type ScaffoldingAccess = 'open' | 'locked' | 'skipped';

/** Mirrors `Prerequisite` in desktop/src/features/projects/scaffolding.rs: an Initial step and how far it got. */
export interface ScaffoldingPrerequisite {
  stepId: string;
  status: StepStatus;
  approved: number;
  artifacts: number;
  gate: boolean;
}

/** Mirrors `ScaffoldingView` in desktop/src/features/projects/scaffolding.rs. */
export interface ScaffoldingView {
  access: ScaffoldingAccess;
  stage: ScaffoldingStage;
  prerequisites: ScaffoldingPrerequisite[];
}

export function isStageId(value: string | null): value is ScaffoldingStageId {
  return STAGES.includes(value as ScaffoldingStageId);
}
