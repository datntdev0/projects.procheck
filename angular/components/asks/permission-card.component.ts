import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { PermissionDecision } from '@features/asks/asks.model';
import { I18nService } from '@shared/i18n/i18n.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** An agent waits for the user to allow or deny one tool call. */
@Component({
  selector: 'pc-permission-card',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ask-card', role: 'group', '[attr.aria-label]': 'label', 'data-testid': 'permission-card' },
  template: `
    <div class="ask-q">
      <pc-icon name="lock-keyhole" [size]="14" />
      <div>
        {{ 'ask.permission' | t: { tool: tool() } }}
        @if (target(); as target) {
          <code>{{ target }}</code>
        }
      </div>
    </div>
    <div class="ask-acts">
      <button pcButton variant="primary" size="sm" type="button" data-testid="permission-allow" [disabled]="sent()" (click)="decide('allow')">
        {{ 'ask.allow' | t }}
      </button>
      <button pcButton size="sm" type="button" data-testid="permission-allow-chat" [disabled]="sent()" (click)="decide('allowForChat')">
        {{ 'ask.allow.chat' | t }}
      </button>
      <button pcButton variant="ghost" size="sm" type="button" data-testid="permission-deny" [disabled]="sent()" (click)="decide('deny')">
        {{ 'ask.deny' | t }}
      </button>
    </div>
  `,
})
export class PermissionCardComponent {
  protected readonly label = inject(I18nService).t('ask.permission.label');
  readonly tool = input.required<string>();
  readonly target = input<string | null>(null);
  readonly decided = output<PermissionDecision>();

  protected readonly sent = signal(false);

  protected decide(decision: PermissionDecision): void {
    this.sent.set(true);
    this.decided.emit(decision);
  }
}
