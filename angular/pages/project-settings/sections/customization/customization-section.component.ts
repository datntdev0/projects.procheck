import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ButtonComponent } from '@components/button/button.component';
import { DialogComponent, DialogFooterDirective } from '@components/dialog/dialog.component';
import { InputDirective } from '@components/form/input.directive';
import { SegmentedComponent, SegmentedOption } from '@components/form/segmented.component';
import { EmptyStateComponent } from '@components/empty-state/empty-state.component';
import { IconComponent } from '@components/icon/icon.component';
import { ToastService } from '@components/toast/toast.service';
import { MarkdownComponent } from '@components/chats/markdown.component';
import type { TemplatePhase } from '@features/projects/customization.model';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { SETTINGS_SECTION } from '../../../settings/settings-section.component';
import { ProjectCustomizationForm, TemplateUploadResult } from '../../project-customization-form';
import { INITIAL_PHASE, SCAFFOLDING_PHASE, StageView, StepView } from './customization.model';
import { StepArtifactRowComponent } from './step-artifact-row.component';
import { StepConfigCardComponent } from './step-config-card.component';
import { TemplateFileComponent } from './template-file.component';

/** Why a picked file was not attached as a template. */
const UPLOAD_ERRORS: Record<Exclude<TemplateUploadResult, 'ok'>, TranslationKey> = {
  templateType: 'ps.fl.err.type',
  templateTooLarge: 'ps.fl.err.size',
  unreadable: 'ps.fl.err.read',
};

const DEFINITIONS = { initial: INITIAL_PHASE, scaffolding: SCAFFOLDING_PHASE };

/**
 * Customization: how the Assistant works in each phase of the project. Initial: a phase prompt, then steps with
 * free-text instructions and the artifacts they produce (name + optional Markdown template). Scaffolding: a phase
 * prompt, then its four stages with instructions and an optional template. Everything is edited in
 * {@link ProjectCustomizationForm} and saved through the save bar to `.procheck\settings.json` → `customization`
 * (templates in `.procheck\templates\`).
 */
@Component({
  selector: 'pc-customization-section',
  imports: [
    ButtonComponent,
    DialogComponent,
    DialogFooterDirective,
    EmptyStateComponent,
    IconComponent,
    InputDirective,
    MarkdownComponent,
    RouterLink,
    SegmentedComponent,
    StepArtifactRowComponent,
    StepConfigCardComponent,
    TemplateFileComponent,
    TranslatePipe,
    ...SETTINGS_SECTION,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-settings-section class="cz-sec" sectionId="customize" [title]="'ps.n.cz' | t" [description]="'ps.cz.d' | t">
      @if (form.status() === 'loading') {
        <div class="cz-state text-sm text-subtle" data-testid="ps-cz-loading">{{ 'ps.cz.loading' | t }}</div>
      } @else if (form.status() === 'error') {
        <pc-empty-state icon="circle-alert" [title]="'ps.cz.err.t' | t" [description]="'ps.cz.err.d' | t" data-testid="ps-cz-error">
          <button pcButton type="button" data-testid="ps-cz-retry" (click)="form.load()"><pc-icon name="refresh-cw" />{{ 'ps.cz.retry' | t }}</button>
        </pc-empty-state>
      } @else if (!form.phase()) {
        <pc-empty-state icon="history" [title]="'ps.cz.none.t' | t" [description]="'ps.cz.none.d' | t" data-testid="ps-cz-empty" />
      } @else {
        @if (form.scaffolding()) {
          <div class="cz-phases">
            <pc-segmented [options]="phaseOptions()" [value]="templatePhase()" (valueChange)="selectPhase($event)" data-testid="ps-cz-phases" />
          </div>
        }
        <div class="cz-body" [attr.data-testid]="'ps-cz-panel-' + def().id">
          <div class="fl-bar">
            <span class="text-xs text-subtle" data-testid="ps-fl-summary">
              @if (templatePhase() === 'initial') {
                {{ 'ps.fl.sum' | t: { a: artifactCount(), t: templateCount() } }}
              } @else {
                {{ 'ps.fl.sum.stages' | t: { n: stages().length, t: stageTemplateCount() } }}
              }
            </span>
            <span class="grow"></span>
            @if (hasDefaults()) {
              <button pcButton variant="ghost" size="sm" type="button" data-testid="ps-fl-reset" (click)="resetOpen.set(true)">
                <pc-icon name="rotate-ccw" />{{ 'ps.fl.reset' | t }}
              </button>
            }
            <a pcButton size="sm" [routerLink]="['/projects', projectId(), def().segment]">
              <pc-icon name="external-link" />{{ 'ps.cz.open.' + def().id | t }}
            </a>
          </div>

          <div class="cz-prompt">
            <div class="fs-block-head">
              <div class="sinfo">
                <div class="slabel">{{ 'ps.cz.prompt' | t }}</div>
                <div class="sdesc">{{ 'ps.cz.prompt.d' | t }}</div>
              </div>
              @if (promptCustom()) {
                <button pcButton variant="ghost" size="sm" type="button" data-testid="ps-cz-prompt-reset" (click)="resetPrompt()">
                  <pc-icon name="rotate-ccw" />{{ 'ps.fl.instr.reset' | t }}
                </button>
              }
            </div>
            <textarea
              pcInput
              class="prompt"
              spellcheck="false"
              data-testid="ps-cz-prompt"
              [value]="form.prompt(templatePhase())"
              (input)="form.setPrompt(templatePhase(), text($event))"
            ></textarea>
          </div>

          <div class="cz-steps-h">
            <span class="slabel">{{ 'ps.cz.steps.' + def().id | t }}</span>
            <span class="sdesc">{{ 'ps.cz.steps.' + def().id + '.d' | t }}</span>
          </div>

          @if (templatePhase() === 'initial') {
            @for (step of steps(); track step.id; let i = $index) {
              <pc-step-config-card
                [stepId]="step.id"
                [name]="stepName(step.id)"
                [index]="i"
                [summary]="stepSummary(step)"
                [instructions]="step.instructions"
                [custom]="step.custom"
                [open]="openStep() === step.id"
                (openChange)="openStep.set($event ? step.id : null)"
                (instructionsChange)="form.setInstructions(step.id, $event)"
                (resetInstructions)="resetInstructions(step.id)"
              >
                <div class="fs-block">
                  <div class="fs-block-head">
                    <div class="sinfo">
                      <div class="slabel">{{ 'ps.fl.arts' | t }}</div>
                      <div class="sdesc">{{ 'ps.cz.arts.d.initial' | t }}</div>
                    </div>
                    <button pcButton size="sm" type="button" data-testid="ps-fl-art-add" (click)="form.addArtifact(step.id)">
                      <pc-icon name="plus" />{{ 'ps.fl.add' | t }}
                    </button>
                  </div>
                  <div class="fa-list">
                    @for (artifact of step.artifacts; track artifact.id) {
                      <pc-step-artifact-row
                        [artifact]="artifact"
                        (rename)="form.renameArtifact(artifact.id, $event)"
                        (attach)="attach('initial', artifact.id, $event)"
                        (preview)="showPreview('initial', artifact.id)"
                        (restore)="form.restoreTemplate('initial', artifact.id)"
                        (removeTemplate)="form.removeTemplate('initial', artifact.id)"
                        (remove)="form.removeArtifact(artifact.id)"
                      />
                    } @empty {
                      <div class="fa-none">{{ 'ps.fl.none' | t }}</div>
                    }
                  </div>
                </div>
              </pc-step-config-card>
            }
          } @else {
            @for (stage of stages(); track stage.id; let i = $index) {
              <pc-step-config-card
                [stepId]="stage.id"
                [name]="stageName(stage.id)"
                [index]="i"
                [summary]="stage.template?.name ?? ('ps.fl.notpl' | t)"
                [instructions]="stage.instructions"
                [custom]="stage.custom"
                [open]="openStage() === stage.id"
                (openChange)="openStage.set($event ? stage.id : null)"
                (instructionsChange)="form.setStageInstructions(stage.id, $event)"
                (resetInstructions)="resetStageInstructions(stage.id)"
              >
                <div class="fs-block">
                  <div class="fs-block-head">
                    <div class="sinfo">
                      <div class="slabel">{{ 'ps.fl.tpl' | t }}</div>
                      <div class="sdesc">{{ 'ps.cz.arts.d.release' | t }}</div>
                    </div>
                  </div>
                  <div class="fa-list cz-stage-tpl" [attr.data-testid]="'ps-cz-stage-tpl-' + stage.id">
                    <pc-template-file
                      [template]="stage.template"
                      [canRestore]="stage.canRestore"
                      (attach)="attach('scaffolding', stage.id, $event)"
                      (preview)="showPreview('scaffolding', stage.id)"
                      (restore)="form.restoreTemplate('scaffolding', stage.id)"
                      (remove)="form.removeTemplate('scaffolding', stage.id)"
                    />
                  </div>
                </div>
              </pc-step-config-card>
            }
          }
        </div>
      }
      <div class="note-row">
        <pc-icon name="info" [size]="14" />
        <span>{{ 'ps.fl.note' | t }}</span>
      </div>
    </pc-settings-section>

    <pc-dialog [(open)]="resetOpen" [title]="'ps.fl.reset.t' | t: { ph: (def().label | t) }" width="min(480px, 100%)">
      <p class="text-sm text-muted" style="margin: 0">{{ 'ps.fl.reset.d' | t }}</p>
      <div pcDialogFooter class="modal-footer">
        <button pcButton variant="ghost" type="button" (click)="resetOpen.set(false)">{{ 'common.cancel' | t }}</button>
        <button pcButton variant="primary" type="button" data-testid="ps-fl-reset-confirm" (click)="reset()">
          <pc-icon name="rotate-ccw" />{{ 'ps.fl.reset' | t }}
        </button>
      </div>
    </pc-dialog>

    <pc-dialog [(open)]="previewOpen" [title]="preview()?.name ?? ''" width="min(760px, 100%)">
      <div class="tpl-preview" data-testid="ps-fl-preview">
        @if (preview(); as file) {
          <pc-markdown [source]="file.content" />
        }
      </div>
      <div pcDialogFooter class="modal-footer">
        <button pcButton variant="ghost" type="button" (click)="previewOpen.set(false)">{{ 'common.close' | t }}</button>
      </div>
    </pc-dialog>
  `,
})
export class CustomizationSectionComponent {
  /** Project id, for the links to the phase pages. */
  readonly projectId = input.required<string>();

  protected readonly form = inject(ProjectCustomizationForm);
  private readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  protected readonly templatePhase = signal<TemplatePhase>('initial');
  protected readonly def = computed(() => DEFINITIONS[this.templatePhase()]);
  protected readonly openStep = signal<string | null>('discovery');
  protected readonly openStage = signal<string | null>('design');
  protected readonly resetOpen = signal(false);
  protected readonly previewOpen = signal(false);
  protected readonly preview = signal<{ name: string; content: string } | null>(null);

  protected readonly phaseOptions = computed<SegmentedOption[]>(() =>
    (['initial', 'scaffolding'] as const).map((phase) => ({
      value: phase,
      label: this.i18n.t(DEFINITIONS[phase].label),
      icon: DEFINITIONS[phase].icon,
    })),
  );

  /** The steps with their artifacts as the user currently sees them (staged template changes applied). */
  protected readonly steps = computed<StepView[]>(() => {
    const defaults = this.form.defaults();
    return (this.form.phase()?.steps ?? []).map((step) => ({
      id: step.id,
      instructions: step.instructions,
      custom: !!defaults && step.instructions !== defaults.steps.find((s) => s.id === step.id)?.instructions,
      artifacts: step.artifacts.map((artifact) => ({
        id: artifact.id,
        name: artifact.name,
        template: this.form.template('initial', artifact.id),
        canRestore: this.form.canRestore('initial', artifact.id),
      })),
    }));
  });

  protected readonly stages = computed<StageView[]>(() => {
    const defaults = this.form.scaffoldingDefaults();
    return (this.form.scaffolding()?.stages ?? []).map((stage) => ({
      id: stage.id,
      instructions: stage.instructions,
      custom: !!defaults && stage.instructions !== defaults.stages.find((s) => s.id === stage.id)?.instructions,
      template: this.form.template('scaffolding', stage.id),
      canRestore: this.form.canRestore('scaffolding', stage.id),
    }));
  });

  protected readonly hasDefaults = computed(() => this.form.defaultPrompt(this.templatePhase()) !== null);
  protected readonly promptCustom = computed(() => {
    const prompt = this.form.defaultPrompt(this.templatePhase());
    return prompt !== null && this.form.prompt(this.templatePhase()) !== prompt;
  });
  protected readonly artifactCount = computed(() => this.steps().reduce((n, s) => n + s.artifacts.length, 0));
  protected readonly templateCount = computed(() => this.steps().reduce((n, s) => n + s.artifacts.filter((a) => a.template).length, 0));
  protected readonly stageTemplateCount = computed(() => this.stages().filter((s) => s.template).length);

  protected selectPhase(value: string): void {
    this.templatePhase.set(value === 'scaffolding' ? 'scaffolding' : 'initial');
  }

  protected stepName(stepId: string): TranslationKey {
    return (INITIAL_PHASE.steps.find((s) => s.id === stepId) ?? INITIAL_PHASE.steps[0]).name;
  }

  protected stageName(stageId: string): TranslationKey {
    return (SCAFFOLDING_PHASE.steps.find((s) => s.id === stageId) ?? SCAFFOLDING_PHASE.steps[0]).name;
  }

  protected stepSummary(step: StepView): string {
    const count = this.i18n.t('ps.fl.count', { n: step.artifacts.length });
    const names = step.artifacts
      .map((a) => a.name.trim())
      .filter(Boolean)
      .join(', ');
    return names ? `${count} · ${names}` : count;
  }

  protected text(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  protected resetPrompt(): void {
    const prompt = this.form.defaultPrompt(this.templatePhase());
    if (prompt !== null) this.form.setPrompt(this.templatePhase(), prompt);
  }

  protected resetInstructions(stepId: string): void {
    const instructions = this.form.defaults()?.steps.find((s) => s.id === stepId)?.instructions;
    if (instructions !== undefined) this.form.setInstructions(stepId, instructions);
  }

  protected resetStageInstructions(stageId: string): void {
    const instructions = this.form.scaffoldingDefaults()?.stages.find((s) => s.id === stageId)?.instructions;
    if (instructions !== undefined) this.form.setStageInstructions(stageId, instructions);
  }

  protected async attach(phase: TemplatePhase, id: string, file: File): Promise<void> {
    const result = await this.form.stageUpload(phase, id, file);
    if (result === 'ok') {
      this.toast.show(this.i18n.t('ps.fl.attached', { f: file.name }), { icon: 'paperclip' });
    } else {
      this.toast.show(this.i18n.t(UPLOAD_ERRORS[result], { f: file.name }), { icon: 'circle-alert', tone: 'danger', duration: 6000 });
    }
  }

  protected async showPreview(phase: TemplatePhase, id: string): Promise<void> {
    try {
      this.preview.set(await this.form.readTemplate(phase, id));
      this.previewOpen.set(true);
    } catch (error) {
      console.error('Could not read the template', error);
      this.toast.show(this.i18n.t('ps.fl.err.preview'), { icon: 'circle-alert', tone: 'danger' });
    }
  }

  /** Puts the phase back to the bundled defaults; it is saved with the save bar. */
  protected reset(): void {
    this.form.resetPhase(this.templatePhase());
    this.resetOpen.set(false);
    this.toast.show(this.i18n.t('ps.fl.reset.done', { ph: this.i18n.t(this.def().label) }), { icon: 'rotate-ccw' });
  }
}
