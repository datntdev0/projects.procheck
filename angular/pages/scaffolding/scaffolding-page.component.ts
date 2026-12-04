import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { PhaseChipComponent } from '@components/badge/phase-chip.component';
import { ButtonComponent } from '@components/button/button.component';
import { EmptyStateComponent } from '@components/empty-state/empty-state.component';
import { IconComponent } from '@components/icon/icon.component';
import { ToastService } from '@components/toast/toast.service';
import { ArtifactsStore } from '@features/projects/artifacts.store';
import { ProjectsService } from '@features/projects/projects.service';
import { DOCUMENT_STAGES, RUN_STAGES, ScaffoldingStageId, ScaffoldingView, isStageId } from '@features/projects/scaffolding.model';
import { ScaffoldingService } from '@features/projects/scaffolding.service';
import { injectRouteParam } from '@layout/breadcrumbs';
import { injectCurrentProject, injectCurrentProjectId } from '@layout/current-project';
import { DesktopIpcError } from '@shared/desktop/desktop-ipc-error';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { emptySteps, phasePercent, toInitialSteps } from '../initial-phase/initial-steps';
import { ProjectGateComponent } from '../project/project-gate.component';
import { BuildStageComponent } from './build-stage.component';
import { DocumentStageComponent } from './document-stage.component';
import { ScaffoldingLockedComponent } from './scaffolding-locked.component';
import { STAGE_ICON, activeStage, stageState } from './scaffolding-stages';
import { StageStripComponent } from './stage-strip.component';

export const STAGE_PARAM = 'stage';

/** Scaffolding phase (ported from _proto/scaffolding/screens/scaffolding.js): locked until the Initial phase is signed off, then one stage at a time. */
@Component({
  selector: 'pc-scaffolding-page',
  imports: [BuildStageComponent, ButtonComponent, DocumentStageComponent, EmptyStateComponent, IconComponent, PhaseChipComponent, ProjectGateComponent, ScaffoldingLockedComponent, StageStripComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:focus)': 'onWindowFocus()' },
  template: `
    <div class="canvas-inner scaffolding-page" data-testid="scaffolding-page">
      <pc-project-gate>
        @if (project(); as current) {
          @if (error(); as key) {
            <pc-empty-state icon="triangle-alert" [title]="'sc.err.title' | t" [description]="key | t" data-testid="scaffolding-error" />
          } @else if (view(); as state) {
            @if (state.access === 'locked') {
              <pc-scaffolding-locked [projectId]="current.id" [prerequisites]="state.prerequisites" [percent]="initialPercent()" />
            } @else if (active(); as stage) {
              <header class="page-head">
                <div class="grow">
                  <pc-phase-chip phase="release">{{ 'phase.release' | t }}</pc-phase-chip>
                  <h1 class="mt-2">{{ 'sc.title' | t }}</h1>
                  <div class="subtitle">{{ 'sc.sub' | t }}</div>
                </div>
                <div class="actions">
                  <button pcButton type="button" data-testid="scaffolding-terminal" (click)="openTerminal(current.id)"><pc-icon name="terminal" />{{ 'sc.open.terminal' | t }}</button>
                  <button pcButton type="button" data-testid="scaffolding-vscode" (click)="openInVsCode(current.id)"><pc-icon name="code-xml" />{{ 'ws.vscode' | t }}</button>
                </div>
              </header>

              <pc-stage-strip [projectId]="current.id" [view]="state" [active]="stage" />

              <div class="tab-panel" role="tabpanel" [attr.data-testid]="'scaffolding-panel-' + stage">
                @if (documentStage(); as stageView) {
                  <pc-document-stage
                    [projectId]="current.id"
                    [stage]="stageView"
                    [candidates]="state.candidates"
                    [agent]="state.agent ?? 'claude'"
                    [target]="state.target"
                    [plan]="state.plan"
                    [design]="state.design"
                    [diagram]="state.diagram"
                    [language]="current.manifest.documentLanguage"
                    [environment]="state.environment"
                    (viewChange)="view.set($event)"
                    (turnEnded)="load(current.id)"
                  />
                } @else if (runStage(); as stageView) {
                  <pc-build-stage [projectId]="current.id" [stage]="stageView" [view]="state" (changed)="load(current.id)" (viewChange)="view.set($event)" />
                } @else {
                  <pc-empty-state [icon]="stageIcon[stage]" [title]="'sc.stage.' + stage | t" [description]="stageDescription(stage)" />
                }
              </div>
            }
          }
        }
      </pc-project-gate>
    </div>
  `,
})
export class ScaffoldingPageComponent {
  private readonly service = inject(ScaffoldingService);
  private readonly artifacts = inject(ArtifactsStore);
  private readonly projects = inject(ProjectsService);
  private readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);
  private readonly projectId = injectCurrentProjectId();
  private readonly stageParam = injectRouteParam(STAGE_PARAM);

  protected readonly project = injectCurrentProject();
  protected readonly view = signal<ScaffoldingView | null>(null);
  protected readonly error = signal<TranslationKey | null>(null);
  protected readonly stageIcon = STAGE_ICON;

  protected readonly active = computed<ScaffoldingStageId | null>(() => {
    const view = this.view();
    if (!view) return null;
    const wanted = this.stageParam();
    return isStageId(wanted) && stageState(view.stage, wanted) !== 'locked' ? wanted : activeStage(view.stage);
  });

  protected readonly documentStage = computed(() => {
    const stage = this.active();
    if (!stage || !DOCUMENT_STAGES.includes(stage)) return null;
    return this.view()?.stages.find((s) => s.id === stage) ?? null;
  });

  protected readonly runStage = computed(() => {
    const stage = this.active();
    if (!stage || !RUN_STAGES.includes(stage)) return null;
    return this.view()?.stages.find((s) => s.id === stage) ?? null;
  });

  protected readonly initialPercent = computed(() => {
    const overview = this.artifacts.overview(this.projectId());
    return phasePercent(overview?.steps.length ? toInitialSteps(overview.steps) : emptySteps());
  });

  constructor() {
    effect(() => {
      const id = this.projectId();
      const ready = !!this.project();
      if (id && ready && this.projects.loaded()) untracked(() => void this.load(id));
    });
  }

  protected onWindowFocus(): void {
    const id = this.projectId();
    if (id && this.project()) void this.load(id);
  }

  protected stageDescription(stage: ScaffoldingStageId): string {
    return `${this.i18n.t(`sc.stage.${stage}.d` as TranslationKey)} ${this.i18n.t('sc.soon')}`;
  }

  protected async openTerminal(id: string): Promise<void> {
    try {
      await this.service.openTerminal(id);
    } catch {
      this.toast.show(this.i18n.t('sc.open.terminal.failed'), { icon: 'circle-alert', tone: 'danger' });
    }
  }

  protected async openInVsCode(id: string): Promise<void> {
    try {
      await this.service.openInVsCode(id);
    } catch {
      this.toast.show(this.i18n.t('ws.vscode.failed'), { icon: 'circle-alert', tone: 'danger', duration: 6000 });
    }
  }

  protected async load(id: string): Promise<void> {
    try {
      const view = await this.service.view(id);
      if (id !== this.projectId()) return;
      this.view.set(view);
      this.error.set(null);
      if (view.access === 'locked') void this.artifacts.load(id);
    } catch (error) {
      if (id !== this.projectId()) return;
      console.error(`Could not read the scaffolding phase of project ${id}`, error);
      this.view.set(null);
      this.error.set(error instanceof DesktopIpcError && error.code === 'notSupported' ? 'sc.err.unsupported' : 'sc.err.load');
    }
  }
}
