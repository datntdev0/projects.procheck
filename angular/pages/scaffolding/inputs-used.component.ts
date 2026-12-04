import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { BadgeComponent } from '@components/badge/badge.component';
import { IconComponent } from '@components/icon/icon.component';
import type { InputCandidate } from '@features/projects/scaffolding.model';
import type { SourceRecord } from '@features/sources/sources.model';
import { I18nService } from '@shared/i18n/i18n.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { inputRows } from './input-rows';

/** The files the stage's agent started from, fixed once it started (`inputsCardHTML` in _proto/scaffolding/screens/scaffolding.js). */
@Component({
  selector: 'pc-inputs-used',
  imports: [BadgeComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', 'data-testid': 'sc-inputs-used' },
  template: `
    <div class="ph">
      <pc-icon name="files" [size]="16" class="text-subtle" />
      <h4>{{ 'sc.in.title' | t }}</h4>
      @if (version()) {
        <pc-badge tone="outline">{{ 'sc.in.used' | t: { v: 'v' + version() } }}</pc-badge>
      }
      <span class="text-xs text-subtle">{{ 'sc.in.count' | t: { n: rows().length } }}</span>
    </div>
    <div class="ps">
      <div class="in-list">
        @for (row of rows(); track row.path) {
          <div class="in-row is-readonly">
            <pc-icon [name]="row.icon" [size]="16" />
            <div class="nm">
              <b [title]="row.name">{{ row.name }}</b>
              <small>{{ row.sub }}</small>
            </div>
            @if (row.version) {
              <pc-badge tone="outline">{{ row.version }}</pc-badge>
            } @else {
              <span></span>
            }
          </div>
        }
      </div>
      <p class="in-note">{{ 'sc.in.locked' | t }}</p>
    </div>
  `,
})
export class InputsUsedComponent {
  private readonly i18n = inject(I18nService);

  readonly inputs = input.required<string[]>();
  readonly candidates = input<InputCandidate[]>([]);
  readonly sources = input<SourceRecord[]>([]);
  readonly version = input(0);

  protected readonly rows = computed(() => inputRows(this.inputs(), this.candidates(), this.sources(), this.i18n));
}
