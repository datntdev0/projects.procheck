import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BadgeComponent } from '@components/badge/badge.component';
import { IconComponent } from '@components/icon/icon.component';
import { STAGES, ScaffoldingStage, ScaffoldingStageId } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { STAGE_BADGE, stageState } from './scaffolding-stages';

/** The four stages of Scaffolding as tabs (`stripHTML` in _proto/scaffolding/screens/scaffolding.js); later ones stay locked. */
@Component({
  selector: 'pc-stage-strip',
  imports: [BadgeComponent, IconComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="stg" [attr.aria-label]="'sc.stages' | t" data-testid="scaffolding-stages">
      @for (item of items(); track item.id; let i = $index) {
        <a
          [class]="'is-' + item.state"
          [class.is-active]="item.id === active()"
          [routerLink]="item.state === 'locked' ? null : ['/projects', projectId(), 'scaffolding', item.id]"
          [attr.aria-disabled]="item.state === 'locked' ? 'true' : null"
          [attr.aria-current]="item.id === active() ? 'page' : null"
          [attr.data-testid]="'scaffolding-stage-' + item.id"
        >
          <span class="top">
            <span class="num">
              @switch (item.state) {
                @case ('done') { <pc-icon name="check" [size]="12" /> }
                @case ('locked') { <pc-icon name="lock" [size]="12" /> }
                @default { {{ i + 1 }} }
              }
            </span>
            <b>{{ 'sc.stage.' + item.id | t }}</b>
            @if (item.state !== 'locked') {
              <pc-badge [tone]="badge[item.state]">{{ 'sc.state.' + item.state | t }}</pc-badge>
            }
          </span>
          <span class="meta">{{ 'sc.stage.' + item.id + (item.state === 'locked' ? '.after' : '.meta') | t }}</span>
        </a>
      }
    </nav>
  `,
})
export class StageStripComponent {
  readonly projectId = input.required<string>();
  readonly stage = input.required<ScaffoldingStage>();
  readonly active = input.required<ScaffoldingStageId>();

  protected readonly badge = STAGE_BADGE;
  protected readonly items = computed(() => STAGES.map((id) => ({ id, state: stageState(this.stage(), id) })));
}
