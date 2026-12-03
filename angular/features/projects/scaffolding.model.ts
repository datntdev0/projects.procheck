import type { AgentId } from '@features/settings/app-settings.model';

import type { StepStatus } from './artifacts.model';

export const STAGES = ['design', 'plan', 'build', 'verify'] as const;
export type ScaffoldingStageId = (typeof STAGES)[number];

/** The stages whose agent writes one document that the user reviews. */
export const DOCUMENT_STAGES: readonly ScaffoldingStageId[] = ['design', 'plan'];

/** Mirrors `Stage` in desktop/src/features/projects/scaffolding.rs. */
export type ScaffoldingStage = ScaffoldingStageId | 'done';

/** Mirrors `Access` in desktop/src/features/projects/scaffolding.rs. */
export type ScaffoldingAccess = 'open' | 'locked' | 'skipped';

/** Mirrors `StageStatus` in desktop/src/features/projects/scaffolding.rs. */
export type StageStatus = 'setup' | 'working' | 'review' | 'approved';

/** Mirrors `Prerequisite` in desktop/src/features/projects/scaffolding.rs: an Initial step and how far it got. */
export interface ScaffoldingPrerequisite {
  stepId: string;
  status: StepStatus;
  approved: number;
  artifacts: number;
  gate: boolean;
}

/** Mirrors `Approval` in desktop/src/features/projects/scaffolding/state.rs. */
export interface StageApproval {
  at: string;
  commit: string | null;
}

/** Mirrors `StageView` in desktop/src/features/projects/scaffolding.rs. */
export interface StageView {
  id: ScaffoldingStageId;
  status: StageStatus;
  session: string | null;
  running: boolean;
  inputs: string[];
  rounds: number;
  document: string | null;
  approved: StageApproval | null;
}

/** Mirrors `InputCandidate` in desktop/src/features/projects/scaffolding/inputs.rs. */
export interface InputCandidate {
  path: string;
  kind: 'artifact' | 'source';
  approved: boolean;
}

/** Mirrors `ScaffoldingView` in desktop/src/features/projects/scaffolding.rs. */
export interface ScaffoldingView {
  access: ScaffoldingAccess;
  stage: ScaffoldingStage;
  agent: AgentId | null;
  prerequisites: ScaffoldingPrerequisite[];
  stages: StageView[];
  candidates: InputCandidate[];
}

/** Mirrors `StageDocument` in desktop/src/features/projects/scaffolding/session.rs. */
export interface StageDocument {
  path: string;
  content: string;
  version: number;
}

export function isStageId(value: string | null): value is ScaffoldingStageId {
  return STAGES.includes(value as ScaffoldingStageId);
}
