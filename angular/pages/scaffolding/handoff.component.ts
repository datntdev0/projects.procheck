import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconComponent } from '@components/icon/icon.component';
import type { Handoff } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The end of the Scaffolding phase: the branch the scaffold lives on, its commits, and how to merge it. */
@Component({
  selector: 'pc-handoff',
  imports: [IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel bd-handoff', 'data-testid': 'scaffolding-handoff' },
  template: `
    <div class="panel-head">
      <pc-icon name="circle-check" [size]="16" />
      <h4>{{ 'sc.ho.title' | t }}</h4>
    </div>
    <p class="text-sm bd-handoff-merge" data-testid="scaffolding-handoff-merge">
      {{ 'sc.ho.merge' | t: { branch: handoff().branch, base: handoff().base, repository: handoff().repository } }}
    </p>
    <ol class="bd-handoff-commits">
      @for (commit of handoff().commits; track commit.sha) {
        <li data-testid="scaffolding-handoff-commit"><code>{{ commit.sha }}</code> {{ commit.subject }}</li>
      } @empty {
        <li class="text-subtle">{{ 'sc.ho.none' | t }}</li>
      }
    </ol>
  `,
})
export class HandoffComponent {
  readonly handoff = input.required<Handoff>();
}
