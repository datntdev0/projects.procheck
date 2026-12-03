import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { Phase } from '@components/badge/phase-chip.component';
import { ButtonComponent } from '@components/button/button.component';
import { EmptyStateComponent } from '@components/empty-state/empty-state.component';
import { IconComponent } from '@components/icon/icon.component';
import { phaseSegment } from '@layout/navigation';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** What a project that skipped the phase does not have. The last phase can never be skipped. */
const MISSING: Partial<Record<Phase, TranslationKey>> = {
  initial: 'proj.skip.what.initial',
  release: 'proj.skip.what.release',
};

/** Shown instead of a phase page when the project started at a later phase. */
@Component({
  selector: 'pc-phase-skipped',
  imports: [ButtonComponent, EmptyStateComponent, IconComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-testid': 'phase-skipped' },
  template: `
    <pc-empty-state icon="skip-forward" [title]="title()" [description]="description()">
      <a pcButton variant="primary" [routerLink]="['/projects', projectId(), startSegment()]" data-testid="phase-skipped-go">
        <pc-icon name="arrow-right" />{{ 'proj.skip.go' | t: { phase: startName() } }}
      </a>
      <a pcButton [routerLink]="['/projects', projectId(), 'overview']">
        <pc-icon name="layout-dashboard" />{{ 'proj.skip.overview' | t }}
      </a>
    </pc-empty-state>
  `,
})
export class PhaseSkippedComponent {
  private readonly i18n = inject(I18nService);

  readonly projectId = input.required<string>();
  readonly phase = input.required<Phase>();
  readonly start = input.required<Phase>();

  protected readonly startSegment = computed(() => phaseSegment(this.start()));
  protected readonly startName = computed(() => this.phaseName(this.start()));
  protected readonly title = computed(() => this.i18n.t('proj.skip.title', { phase: this.phaseName(this.phase()) }));
  protected readonly description = computed(() => {
    const reason = this.i18n.t('proj.skip.desc', { start: this.startName() });
    const missing = MISSING[this.phase()];
    return missing ? `${reason} ${this.i18n.t(missing)}` : reason;
  });

  private phaseName(phase: Phase): string {
    return this.i18n.t(`phase.${phase}` as TranslationKey);
  }
}
