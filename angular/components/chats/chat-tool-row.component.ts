import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { PermissionCardComponent } from '@components/asks/permission-card.component';
import { IconComponent } from '@components/icon/icon.component';
import type { AnsweredAsk, AskStatus, PermissionDecision } from '@features/asks/asks.model';
import type { ToolItem } from '@features/chats/chats.model';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

const TOOL_ICONS: Record<string, string> = {
  Read: 'file-text',
  Glob: 'folder-search',
  Grep: 'search',
  Edit: 'file-pen-line',
  MultiEdit: 'file-pen-line',
  Write: 'file-pen-line',
  Delete: 'file-pen-line',
  Bash: 'square-terminal',
};

const ASK_LABELS: Partial<Record<AskStatus, TranslationKey>> = {
  allowed: 'ask.status.allowed',
  allowedForChat: 'ask.status.allowedForChat',
  denied: 'ask.status.denied',
  cancelled: 'ask.status.cancelled',
};

type LineTone = 'add' | 'del' | 'plain';

function lineTone(line: string): LineTone {
  if (line.startsWith('+')) return 'add';
  if (line.startsWith('-')) return 'del';
  return 'plain';
}

/** One tool call of an answer: what it worked on, how it ended, its output, and its permission. */
@Component({
  selector: 'pc-chat-tool-row',
  imports: [IconComponent, PermissionCardComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tool-call-block', 'data-testid': 'chat-tool' },
  template: `
    <details class="tool-row" [class.is-running]="item().status === 'running'" [class.is-off]="item().status === 'denied' || item().status === 'failed'">
      <summary>
        <pc-icon [name]="icon()" [size]="13" />
        <b>{{ item().name }}</b>
        <code class="truncate">{{ item().target ?? '' }}</code>
        @switch (item().status) {
          @case ('running') {
            <span class="spinner tool-spin" [attr.aria-label]="'ask.tool.running' | t"></span>
          }
          @case ('done') {
            <pc-icon name="check" [size]="13" class="tool-ok" />
          }
          @default {
            <pc-icon name="circle-x" [size]="13" class="tool-x" />
          }
        }
      </summary>
      @if (item().note; as note) {
        <div class="tool-note"><pc-icon name="shield-check" [size]="12" />{{ note }}</div>
      }
      @if (lines().length) {
        <div class="tool-out">
          @for (line of lines(); track $index) {
            <span [class]="'ln-' + tone(line)">{{ line }}</span>
          }
        </div>
      }
    </details>
    @if (item().ask; as ask) {
      @if (ask.status === 'pending') {
        <pc-permission-card [tool]="item().name" [target]="item().target" (decided)="decide(ask.id, $event)" />
      } @else if (askLabel(); as label) {
        <div class="ask-done" [class.is-denied]="ask.status !== 'allowed' && ask.status !== 'allowedForChat'">
          <pc-icon [name]="ask.status === 'allowed' || ask.status === 'allowedForChat' ? 'shield-check' : 'circle-x'" [size]="13" />
          <div>{{ label | t }}</div>
        </div>
      }
    }
  `,
})
export class ChatToolRowComponent {
  readonly item = input.required<ToolItem>();
  readonly answered = output<AnsweredAsk>();

  protected readonly icon = computed(() => TOOL_ICONS[this.item().name] ?? 'settings-2');
  protected readonly lines = computed(() => (this.item().status === 'running' ? [] : (this.item().output?.split('\n') ?? [])));
  protected readonly askLabel = computed(() => {
    const status = this.item().ask?.status;
    return status ? (ASK_LABELS[status] ?? null) : null;
  });

  protected tone(line: string): LineTone {
    return lineTone(line);
  }

  protected decide(askId: string, decision: PermissionDecision): void {
    this.answered.emit({ askId, answer: { type: decision } });
  }
}
