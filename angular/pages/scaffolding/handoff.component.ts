import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { ScaffoldingView } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The end of the Scaffolding phase (`handoffHTML` in _proto/scaffolding/screens/scaffolding.js): what is done, and the branch handed over for the user to merge. */
@Component({
  selector: 'pc-handoff',
  imports: [BadgeComponent, ButtonComponent, IconComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'section', 'data-testid': 'scaffolding-handoff' },
  template: `
    <div class="section-title">
      <div>
        <h3>{{ 'sc.ho.title' | t }}</h3>
        <div class="sub">{{ 'sc.ho.never' | t }}</div>
      </div>
    </div>
    <div class="card">
      <div class="hand">
        <div class="ps">
          @for (row of rows(); track row.key) {
            <div class="chk" [class]="row.ok ? 'ok' : 'todo'">
              <pc-icon [name]="row.ok ? 'circle-check' : 'circle-dashed'" [size]="16" />
              <div class="grow">{{ row.key | t }}<small>{{ row.detail }}</small></div>
            </div>
          }
          @if (view().handoff; as handoff) {
            <p class="hand-merge text-xs" data-testid="scaffolding-handoff-merge">{{ 'sc.ho.merge' | t: { branch: handoff.branch, base: handoff.base, repository: handoff.repository } }}</p>
            <ol class="hand-commits">
              @for (commit of handoff.commits; track commit.sha) {
                <li data-testid="scaffolding-handoff-commit"><span class="sha">{{ commit.sha }}</span> {{ commit.subject }}</li>
              } @empty {
                <li class="text-subtle">{{ 'sc.ho.none' | t }}</li>
              }
            </ol>
          }
        </div>
        <div class="hand-cta">
          @if (view().handoff) {
            <pc-badge tone="success"><pc-icon name="check" [size]="12" />{{ 'sc.ho.passed' | t }}</pc-badge>
            <a pcButton variant="primary" [routerLink]="['/projects', projectId(), 'board']"><pc-icon name="kanban" />{{ 'sc.ho.open' | t }}</a>
          } @else {
            <button pcButton variant="primary" type="button" data-testid="build-finish" [disabled]="!complete() || busy()" (click)="finish.emit()">
              <pc-icon name="git-merge" />{{ 'sc.vf.finish' | t }}
            </button>
            <button pcButton type="button" disabled><pc-icon name="lock" />{{ 'sc.ho.open' | t }}</button>
          }
        </div>
      </div>
    </div>
  `,
})
export class HandoffComponent {
  readonly projectId = input.required<string>();
  readonly view = input.required<ScaffoldingView>();
  readonly busy = input(false);
  readonly finish = output<void>();

  private readonly plan = computed(() => this.view().plan?.plan ?? null);
  protected readonly complete = computed(() => {
    const dod = this.plan()?.dod ?? [];
    return dod.length > 0 && dod.every((row) => row.result === 'pass');
  });
  protected readonly rows = computed(() => {
    const view = this.view();
    const tasks = this.plan()?.tasks ?? [];
    const dod = this.plan()?.dod ?? [];
    const design = view.stages.find((stage) => stage.id === 'design');
    const committed = tasks.filter((task) => task.state === 'done').length;
    const passed = dod.filter((row) => row.result === 'pass').length;
    const branch = view.handoff ?? view.target;
    return [
      { key: 'sc.ho.design' as const, ok: !!design?.approved, detail: design?.approved?.commit ?? '' },
      { key: 'sc.ho.tasks' as const, ok: tasks.length > 0 && committed === tasks.length, detail: `${committed}/${tasks.length}` },
      { key: 'sc.ho.dod' as const, ok: this.complete(), detail: `${passed}/${dod.length}` },
      { key: 'sc.ho.branch' as const, ok: !!view.handoff, detail: branch ? `${branch.branch} → ${branch.base}` : '' },
    ];
  });
}
