import type { BadgeTone } from '@components/badge/badge.component';
import { STAGES, ScaffoldingStage, ScaffoldingStageId } from '@features/projects/scaffolding.model';
import type { StepStatus } from '@features/projects/artifacts.model';

export type StageState = 'done' | 'current' | 'locked';

export const STAGE_ICON: Record<ScaffoldingStageId, string> = {
  design: 'drafting-compass',
  plan: 'list-checks',
  build: 'hammer',
  verify: 'shield-check',
};

export const STAGE_BADGE: Record<StageState, BadgeTone> = {
  done: 'success',
  current: 'brand',
  locked: 'outline',
};

export const PREREQUISITE_ICON: Record<StepStatus, string> = {
  done: 'circle-check',
  review: 'eye',
  current: 'circle-dot',
  todo: 'circle-dashed',
};

export function activeStage(stage: ScaffoldingStage): ScaffoldingStageId {
  return stage === 'done' ? 'verify' : stage;
}

export function stageState(current: ScaffoldingStage, stage: ScaffoldingStageId): StageState {
  if (current === 'done') return 'done';
  const offset = STAGES.indexOf(stage) - STAGES.indexOf(current);
  return offset < 0 ? 'done' : offset === 0 ? 'current' : 'locked';
}
