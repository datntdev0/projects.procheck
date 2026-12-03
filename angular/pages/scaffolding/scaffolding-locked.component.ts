import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BadgeComponent } from '@components/badge/badge.component';
import { PhaseChipComponent } from '@components/badge/phase-chip.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import { ProgressComponent } from '@components/progress/progress.component';
import { ScaffoldingPrerequisite } from '@features/projects/scaffolding.model';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { PREREQUISITE_ICON } from './scaffolding-stages';

const DOES: TranslationKey[] = ['sc.lk.do1', 'sc.lk.do2', 'sc.lk.do3'];

/** Locked-phase state of Scaffolding (`lockedHTML` in _proto/scaffolding/screens/scaffolding.js). */
@Component({
  selector: 'pc-scaffolding-locked',
  imports: [BadgeComponent, ButtonComponent, IconComponent, PhaseChipComponent, ProgressComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-testid': 'scaffolding-locked' },
  template: `
    <header class="page-head">
      <div class="grow">
        <pc-phase-chip phase="release">{{ 'phase.release' | t }}</pc-phase-chip>
        <h1 class="mt-2">{{ 'sc.lk.title' | t }}</h1>
        <div class="meta">
          <pc-badge tone="outline"><pc-icon name="lock" [size]="12" />{{ 'sc.lk.badge' | t }}</pc-badge>
          <span>{{ 'sc.lk.gate' | t }}</span>
        </div>
      </div>
      <div class="actions">
        <a pcButton [routerLink]="['/projects', projectId(), 'overview']">{{ 'proj.skip.overview' | t }}</a>
        <a pcButton variant="primary" [routerLink]="['/projects', projectId(), 'initial']" data-testid="scaffolding-locked-cta">
          {{ 'sc.lk.cta' | t }}<pc-icon name="arrow-right" />
        </a>
      </div>
    </header>

    <section class="card">
      <div class="lk-cols">
        <div class="lk-col">
          <div class="panel-head"><h4>{{ 'sc.lk.does' | t }}</h4></div>
          <ol class="lk-does">
            @for (key of does; track key; let i = $index) {
              <li><span class="n">{{ i + 1 }}.</span><span>{{ key | t }}</span></li>
            }
          </ol>
        </div>
        <div class="lk-col">
          <div class="panel-head">
            <h4>{{ 'sc.lk.pre' | t }}</h4>
            <span class="text-xs text-subtle">{{ 'sc.lk.met' | t: { n: met(), m: prerequisites().length } }}</span>
          </div>
          <ul class="lk-pre">
            @for (pre of prerequisites(); track pre.stepId) {
              <li [class]="'k-' + pre.status" [attr.data-testid]="'scaffolding-pre-' + pre.stepId">
                <pc-icon [name]="icon[pre.status]" />
                <span class="tx">
                  {{ 'in.step.' + pre.stepId | t }}
                  @if (pre.gate) {
                    <span class="tag">{{ 'sc.lk.gate_tag' | t }}</span>
                  }
                  <small>{{ 'sc.lk.approved' | t: { a: pre.approved, n: pre.artifacts } }}</small>
                </span>
                <span class="st">{{ 'in.st.' + pre.status | t }}</span>
              </li>
            }
          </ul>
        </div>
      </div>
      <div class="lk-foot">
        <span class="cap">{{ 'sc.lk.prev' | t }}</span>
        <div class="lk-bar">
          <div class="row between">
            <span>{{ 'phase.initial' | t }} · <b>{{ percent() }}%</b></span>
            <span class="text-subtle">{{ 'sc.lk.steps' | t: { d: met(), n: prerequisites().length } }}</span>
          </div>
          <pc-progress [value]="percent()" color="var(--phase-initial)" />
        </div>
      </div>
    </section>
  `,
})
export class ScaffoldingLockedComponent {
  readonly projectId = input.required<string>();
  readonly prerequisites = input.required<ScaffoldingPrerequisite[]>();
  readonly percent = input.required<number>();

  protected readonly does = DOES;
  protected readonly icon = PREREQUISITE_ICON;
  protected readonly met = computed(() => this.prerequisites().filter((p) => p.status === 'done').length);
}
