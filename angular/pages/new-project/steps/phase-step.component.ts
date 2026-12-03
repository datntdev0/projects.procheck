import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import type { Phase } from '@components/badge/phase-chip.component';
import { IconComponent } from '@components/icon/icon.component';
import { phaseProgress, phaseState } from '@features/projects/project-phases';
import { PHASES } from '@features/projects/projects.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { NewProjectForm } from '../new-project-form';
import { StepPanelComponent } from './step-panel.component';

interface PhaseOption {
  id: Phase;
  icon: string;
  tags: string[];
}

const PHASE_OPTIONS: PhaseOption[] = [
  { id: 'initial', icon: 'compass', tags: ['Meeting notes', 'BRD', 'Scope', 'Estimate', 'SOW'] },
  { id: 'release', icon: 'rocket', tags: ['Architecture', 'Scaffolding', 'Infra', 'CI/CD'] },
  { id: 'sdlc', icon: 'infinity', tags: ['Kanban', 'Worktree', 'E2E evidence', 'Pull request'] },
];

const PLAN_LABELS = { skipped: 'np.pv.skipped', current: 'np.pv.start', locked: 'np.pv.next' } as const;

@Component({
  selector: 'pc-np-phase-step',
  imports: [IconComponent, StepPanelComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-np-step-panel [title]="'np.s2.t' | t" [description]="'np.s2.d' | t">
      <div class="sec">
        <div class="opts" role="radiogroup">
          @for (option of options; track option.id) {
            <button
              type="button"
              class="opt"
              role="radio"
              [class.is-selected]="option.id === form.phase()"
              [class.is-skipped]="isSkipped(option.id)"
              [attr.aria-checked]="option.id === form.phase()"
              [attr.data-testid]="'np-phase-' + option.id"
              (click)="form.setPhase(option.id)"
            >
              <span class="tick"><pc-icon name="check" [size]="10" [strokeWidth]="3.5" /></span>
              <span class="opt-top">
                <span [class]="'opt-ico ' + option.id"><pc-icon [name]="option.icon" [size]="16" /></span>
                <h4>{{ 'np.phase.' + option.id + '.t' | t }}</h4>
              </span>
              <p>{{ 'np.phase.' + option.id + '.d' | t }}</p>
              @if (isSkipped(option.id)) {
                <span class="opt-skip"><pc-icon name="skip-forward" [size]="12" />{{ 'np.phase.skipped' | t }}</span>
              }
              <span class="tags">
                @for (tag of option.tags; track tag) {
                  <span class="tag">{{ tag }}</span>
                }
              </span>
            </button>
          }
        </div>
      </div>

      <div class="sec">
        <div>
          <div class="sub-title"><h5>{{ 'np.pv.title' | t }}</h5></div>
          <div class="pv">
            @for (phase of phases; track phase) {
              <div [class.is-start]="phase === form.phase()" [class.is-skipped]="isSkipped(phase)">
                <div class="bar"><i [style.width.%]="progress(phase)" [style.background]="'var(--phase-' + phase + ')'"></i></div>
                <b>{{ 'phase.' + phase | t }}</b>
                <span>{{ planLabel(phase) | t }}</span>
              </div>
            }
          </div>
        </div>
        @if (skippedCount()) {
          <p class="pv-note" data-testid="np-phase-skip-note">
            <pc-icon name="skip-forward" [size]="14" />{{ (skippedCount() > 1 ? 'np.pv.note.many' : 'np.pv.note.one') | t }}
          </p>
        }
      </div>
    </pc-np-step-panel>
  `,
})
export class PhaseStepComponent {
  protected readonly form = inject(NewProjectForm);

  protected readonly options = PHASE_OPTIONS;
  protected readonly phases = PHASES;

  protected progress(phase: Phase): number {
    return phaseProgress(this.form.phase(), phase);
  }

  protected planLabel(phase: Phase): string {
    return PLAN_LABELS[phaseState(this.form.phase(), phase)];
  }

  protected isSkipped(phase: Phase): boolean {
    return phaseState(this.form.phase(), phase) === 'skipped';
  }

  protected skippedCount(): number {
    return this.phases.filter((phase) => this.isSkipped(phase)).length;
  }
}
