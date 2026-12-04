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
  version: number;
}

/** Mirrors `Target` in desktop/src/features/projects/scaffolding/target.rs. */
export interface ScaffoldingTarget {
  path: string;
  kind: 'existing' | 'new';
  base: string;
  branch: string;
  worktree: string;
  dirty: boolean;
}

/** Mirrors `ToolCheck` in desktop/src/features/projects/scaffolding/environment.rs. */
export interface ToolCheck {
  tool: string;
  required: string | null;
  installed: string | null;
  status: 'ok' | 'missing' | 'outdated' | 'unknown' | 'manual';
}

/** Mirrors `Plan` and its parts in desktop/src/features/projects/scaffolding/plan.rs. */
export interface PlanSubtask {
  id: string;
  summary: string;
  owns: string[];
}

export interface PlanTask {
  id: number;
  commit: string;
  summary: string;
  verify: string;
  state: 'pending' | 'running' | 'done';
  sha: string | null;
  subtasks: PlanSubtask[];
}

export interface DodItem {
  criterion: string;
  how: string;
  result: 'pass' | 'fail' | null;
  evidence: string | null;
}

export interface ScaffoldingPlan {
  tasks: PlanTask[];
  dod: DodItem[];
  outOfScope: string[];
  environment: { tool: string; minVersion: string | null }[];
}

/** Mirrors `PlanIssue` in desktop/src/features/projects/scaffolding/plan.rs. */
export type PlanIssue =
  | { code: 'noTasks' }
  | { code: 'noDod' }
  | { code: 'duplicateTask'; id: number }
  | { code: 'emptyVerify'; task: number }
  | { code: 'noSubtasks'; task: number }
  | { code: 'subtaskId'; task: number; subtask: string }
  | { code: 'noOwns'; subtask: string }
  | { code: 'overlappingOwns'; task: number; first: string; second: string; path: string };

/** Mirrors `PlanView` in desktop/src/features/projects/scaffolding.rs. */
export interface PlanView {
  plan: ScaffoldingPlan;
  issues: PlanIssue[];
}

/** Mirrors `Design` in desktop/src/features/projects/scaffolding/design.rs. */
export interface ScaffoldingDesign {
  context: string;
  services: DesignService[];
  codebase: DesignDirectory[];
  constraints: string[];
  decisions: DesignDecision[];
}

export interface DesignService {
  catalog: string;
  service: string;
  tech: string;
  description: string;
}

export type DirectoryState = 'new' | 'existing' | 'changed';

export interface DesignDirectory {
  path: string;
  stack: string;
  description: string;
  state: DirectoryState | null;
}

export interface DesignDecision {
  question: string;
  chosen: string;
  notChosen: string[];
  recommended: boolean;
  round: number;
}

/** Mirrors `CommitLine` in desktop/src/features/projects/scaffolding/target.rs. */
export interface CommitLine {
  sha: string;
  subject: string;
}

/** Mirrors `Handoff` in desktop/src/features/projects/scaffolding/state.rs. */
export interface Handoff {
  at: string;
  repository: string;
  branch: string;
  base: string;
  commits: CommitLine[];
}

/** The stages whose work is an orchestrator run. */
export const RUN_STAGES: readonly ScaffoldingStageId[] = ['build', 'verify'];

/** Mirrors `ScaffoldingView` in desktop/src/features/projects/scaffolding.rs. */
export interface ScaffoldingView {
  access: ScaffoldingAccess;
  stage: ScaffoldingStage;
  agent: AgentId | null;
  prerequisites: ScaffoldingPrerequisite[];
  stages: StageView[];
  candidates: InputCandidate[];
  target: ScaffoldingTarget | null;
  plan: PlanView | null;
  design: ScaffoldingDesign | null;
  diagram: string | null;
  environment: ToolCheck[];
  handoff: Handoff | null;
}

/** Mirrors `StageDocument` in desktop/src/features/projects/scaffolding/session.rs. */
export interface StageDocument {
  path: string;
  content: string;
  version: number;
  modifiedAt: string | null;
}

export function isStageId(value: string | null): value is ScaffoldingStageId {
  return STAGES.includes(value as ScaffoldingStageId);
}
