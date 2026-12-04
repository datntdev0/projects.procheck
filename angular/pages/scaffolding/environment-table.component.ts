import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { BadgeComponent, BadgeTone } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { ToolCheck } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

const STATUS_TONE: Record<ToolCheck['status'], BadgeTone> = { ok: 'success', missing: 'warning', outdated: 'warning', unknown: 'outline', manual: 'brand' };

export interface ToolConfirmation {
  tool: string;
  confirmed: boolean;
}

/**
 * The tools the plan needs on this PC (`envHTML` in _proto/scaffolding/screens/scaffolding.js). Check again
 * has an agent look; a tool the checks cannot find can be marked as checked by the user.
 */
@Component({
  selector: 'pc-environment-table',
  imports: [BadgeComponent, ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ps', 'data-testid': 'sc-env' },
  template: `
    <h5>{{ 'sc.env.title' | t }}</h5>
    @if (checks().length) {
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>{{ 'sc.env.tool' | t }}</th>
              <th>{{ 'sc.env.required' | t }}</th>
              <th>{{ 'sc.env.installed' | t }}</th>
              <th>{{ 'sc.env.status' | t }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (check of checks(); track check.tool) {
              <tr [attr.data-testid]="'sc-env-' + check.tool">
                <td>{{ check.tool }}</td>
                <td class="mono">{{ check.required ?? '—' }}</td>
                <td class="mono">{{ check.installed ?? '—' }}</td>
                <td><pc-badge [tone]="tone[check.status]">{{ 'sc.env.st.' + check.status | t }}</pc-badge></td>
                <td class="env-act">
                  @if (check.status === 'manual') {
                    <button pcButton variant="ghost" size="sm" type="button" data-testid="sc-env-unconfirm" [disabled]="busy()" (click)="confirm.emit({ tool: check.tool, confirmed: false })">
                      {{ 'sc.env.unconfirm' | t }}
                    </button>
                  } @else if (check.status !== 'ok') {
                    <button pcButton variant="ghost" size="sm" type="button" data-testid="sc-env-confirm" [disabled]="busy()" (click)="confirm.emit({ tool: check.tool, confirmed: true })">
                      <pc-icon name="check" />{{ 'sc.env.confirm' | t }}
                    </button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p class="text-sm text-subtle sc-env-none">{{ 'sc.env.none' | t }}</p>
    }
    <div class="sc-env-foot">
      @if (checking()) {
        <p class="text-xs text-subtle grow" data-testid="sc-env-checking"><span class="spinner"></span>{{ 'sc.env.checking' | t }}</p>
      } @else if (pending()) {
        <p class="text-xs text-warning grow">{{ 'sc.env.wait' | t }}</p>
      } @else {
        <span class="grow"></span>
      }
      <button pcButton size="sm" type="button" data-testid="sc-env-recheck" [disabled]="busy() || checking()" (click)="recheck.emit()">
        <pc-icon name="refresh-cw" />{{ 'sc.env.recheck' | t }}
      </button>
    </div>
  `,
})
export class EnvironmentTableComponent {
  readonly checks = input.required<ToolCheck[]>();
  readonly busy = input(false);
  readonly checking = input(false);
  readonly recheck = output<void>();
  readonly confirm = output<ToolConfirmation>();

  protected readonly tone = STATUS_TONE;
  protected readonly pending = computed(() => this.checks().some((check) => check.status === 'missing' || check.status === 'outdated'));
}
