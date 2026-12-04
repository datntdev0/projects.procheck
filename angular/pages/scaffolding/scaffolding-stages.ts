import type { BadgeTone } from '@components/badge/badge.component';
import type { RunSnapshot } from '@features/projects/build.model';
import { STAGES, ScaffoldingStage, ScaffoldingStageId, ScaffoldingView, StageView } from '@features/projects/scaffolding.model';
import type { StepStatus } from '@features/projects/artifacts.model';
import type { TranslationKey } from '@shared/i18n/locales/en';

export type StageState = 'done' | 'current' | 'locked';

export const STAGE_ICON: Record<ScaffoldingStageId, string> = {
  design: 'drafting-compass',
  plan: 'list-checks',
  build: 'hammer',
  verify: 'shield-check',
};

export const PREREQUISITE_ICON: Record<StepStatus, string> = {
  done: 'circle-check',
  review: 'eye',
  current: 'circle-dot',
  todo: 'circle-dashed',
};

export interface StageText {
  key: TranslationKey;
  params: Record<string, string | number>;
}

export interface StageBadge extends StageText {
  tone: BadgeTone;
}

/** What the stage strip says about one stage (`stageInfo` in _proto/scaffolding/screens/scaffolding.js). */
export interface StageSummary {
  badge: StageBadge | null;
  meta: StageText;
}

function text(key: TranslationKey, params: Record<string, string | number> = {}): StageText {
  return { key, params };
}

function badge(tone: BadgeTone, key: TranslationKey, params: Record<string, string | number> = {}): StageBadge {
  return { tone, key, params };
}

function fileName(path: string): string {
  return path.split(/[\\/]/).at(-1) ?? path;
}

export function activeStage(stage: ScaffoldingStage): ScaffoldingStageId {
  return stage === 'done' ? 'verify' : stage;
}

export function stageState(current: ScaffoldingStage, stage: ScaffoldingStageId): StageState {
  if (current === 'done') return 'done';
  const offset = STAGES.indexOf(stage) - STAGES.indexOf(current);
  return offset < 0 ? 'done' : offset === 0 ? 'current' : 'locked';
}

function documentBadge(stage: StageView): StageBadge {
  switch (stage.status) {
    case 'setup':
      return badge('outline', 'sc.as.not_started');
    case 'working':
      return badge('brand', 'sc.strip.working');
    case 'review':
      return badge('warning', stage.id === 'design' ? 'sc.strip.review.design' : 'sc.strip.review.plan');
    case 'approved':
      return badge('success', 'sc.as.approved');
  }
}

function runBadge(stage: StageView, run: RunSnapshot | null): StageBadge {
  if (stage.status === 'approved') return badge('success', stage.id === 'verify' ? 'sc.strip.allPass' : 'sc.bd.status.done');
  if (!stage.session || !run) return badge('outline', 'sc.as.not_started');
  if (run.asks.length) return badge('warning', 'sc.strip.needs', { count: run.asks.length });
  return badge(run.live ? 'brand' : 'warning', `sc.bd.status.${run.record.status}` as TranslationKey);
}

function stageMeta(view: ScaffoldingView, stage: StageView): StageText {
  const plan = view.plan?.plan;
  switch (stage.id) {
    case 'design':
      return stage.document ? text('sc.strip.document', { name: fileName(stage.document), version: Math.max(stage.rounds, 1) }) : text('sc.stage.design.meta');
    case 'plan':
      return plan ? text('sc.strip.plan', { tasks: plan.tasks.length, rows: plan.dod.length }) : text('sc.stage.plan.meta');
    case 'build':
      return text('sc.strip.committed', { done: plan?.tasks.filter((t) => t.state === 'done').length ?? 0, total: plan?.tasks.length ?? 0 });
    case 'verify':
      return text('sc.strip.rows', { done: plan?.dod.filter((d) => d.result === 'pass').length ?? 0, total: plan?.dod.length ?? 0 });
  }
}

export function stageSummary(view: ScaffoldingView, id: ScaffoldingStageId, run: RunSnapshot | null): StageSummary {
  const stage = view.stages.find((s) => s.id === id);
  if (stageState(view.stage, id) === 'locked' || !stage) return { badge: null, meta: text(`sc.stage.${id}.after` as TranslationKey) };
  const runStage = id === 'build' || id === 'verify';
  return { badge: runStage ? runBadge(stage, run) : documentBadge(stage), meta: stageMeta(view, stage) };
}
