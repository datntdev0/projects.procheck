import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BadgeComponent } from '@components/badge/badge.component';
import { IconComponent } from '@components/icon/icon.component';
import { BuildService } from '@features/projects/build.service';
import { STAGES, ScaffoldingStageId, ScaffoldingView } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { stageState, stageSummary } from './scaffolding-stages';

/** The four stages of Scaffolding as tabs (`stripHTML` in _proto/scaffolding/screens/scaffolding.js), each with where it stands; later ones stay locked. */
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
            @if (item.summary.badge; as badge) {
              <pc-badge [tone]="badge.tone" [attr.data-testid]="'scaffolding-stage-badge-' + item.id">{{ badge.key | t: badge.params }}</pc-badge>
            }
          </span>
          <span class="meta">{{ item.summary.meta.key | t: item.summary.meta.params }}</span>
        </a>
      }
    </nav>
  `,
})
export class StageStripComponent {
  private readonly builds = inject(BuildService);

  readonly projectId = input.required<string>();
  readonly view = input.required<ScaffoldingView>();
  readonly active = input.required<ScaffoldingStageId>();

  protected readonly items = computed(() => {
    const view = this.view();
    const snapshots = this.builds.snapshots();
    return STAGES.map((id) => {
      const session = view.stages.find((s) => s.id === id)?.session;
      return { id, state: stageState(view.stage, id), summary: stageSummary(view, id, session ? (snapshots[session] ?? null) : null) };
    });
  });
}
