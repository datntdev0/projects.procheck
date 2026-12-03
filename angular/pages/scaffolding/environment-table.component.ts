import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { ToolCheck } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

const STATUS_ICON = { ok: 'circle-check', missing: 'circle-x', outdated: 'triangle-alert', unknown: 'circle-question-mark' } as const;

/** The tools the plan needs, as Procheck found them on this PC, with Recheck. */
@Component({
  selector: 'pc-environment-table',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-env', 'data-testid': 'sc-env' },
  template: `
    <div class="sc-plan-h">
      <span class="grow">{{ 'sc.env.title' | t }}</span>
      <button pcButton variant="ghost" size="sm" type="button" data-testid="sc-env-recheck" [disabled]="busy()" (click)="recheck.emit()">
        <pc-icon name="refresh-cw" />{{ 'sc.env.recheck' | t }}
      </button>
    </div>
    @if (checks().length) {
      <table class="sc-env-table">
        <thead>
          <tr>
            <th>{{ 'sc.env.tool' | t }}</th>
            <th>{{ 'sc.env.required' | t }}</th>
            <th>{{ 'sc.env.installed' | t }}</th>
            <th>{{ 'sc.env.status' | t }}</th>
          </tr>
        </thead>
        <tbody>
          @for (check of checks(); track check.tool) {
            <tr [class]="'is-' + check.status" [attr.data-testid]="'sc-env-' + check.tool">
              <td>{{ check.tool }}</td>
              <td class="mono">{{ check.required ?? '—' }}</td>
              <td class="mono">{{ check.installed ?? '—' }}</td>
              <td><pc-icon [name]="icon[check.status]" [size]="14" />{{ 'sc.env.st.' + check.status | t }}</td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <div class="text-xs text-subtle sc-env-none">{{ 'sc.env.none' | t }}</div>
    }
  `,
})
export class EnvironmentTableComponent {
  readonly checks = input.required<ToolCheck[]>();
  readonly busy = input(false);
  readonly recheck = output<void>();

  protected readonly icon = STATUS_ICON;
}
