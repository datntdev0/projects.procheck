import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, input, output, signal, viewChild } from '@angular/core';

import { AvatarComponent } from '@components/avatar/avatar.component';
import { ButtonComponent } from '@components/button/button.component';
import { ChatItemsComponent } from '@components/chats/chat-items.component';
import { ChatMessageComponent } from '@components/chats/chat-message.component';
import { scrollThreadToEnd } from '@components/chats/chat-thread';
import { IconComponent } from '@components/icon/icon.component';
import { AGENT_NAMES } from '@features/agents/agents.service';
import type { AnsweredAsk } from '@features/asks/asks.model';
import type { ChatMessage, LiveTurn } from '@features/chats/chats.model';
import type { AgentId } from '@features/settings/app-settings.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/**
 * The log of an agent session of a stage: the brief it started with (folded), its answers with tool
 * calls, permission requests and questions, and a box to reply or stop it. Presentational only.
 */
@Component({
  selector: 'pc-agent-session',
  imports: [AvatarComponent, ButtonComponent, ChatItemsComponent, ChatMessageComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel sc-session', 'data-testid': 'sc-session' },
  template: `
    <div class="panel-head">
      <h4>{{ 'sc.ses.title' | t }}</h4>
      <span class="text-xs text-subtle">{{ agentName() }}</span>
    </div>
    <div #thread class="as-thread sc-thread" role="log" aria-live="polite">
      @if (brief(); as brief) {
        <details class="sc-brief" data-testid="sc-session-brief">
          <summary><pc-icon name="file-text" [size]="14" />{{ 'sc.ses.brief' | t }}</summary>
          <pre>{{ brief.text }}</pre>
        </details>
      }
      @for (message of conversation(); track message.id) {
        <pc-chat-message [message]="message" [agent]="agent()" />
      }
      @if (live(); as turn) {
        <div class="m" data-testid="sc-session-live">
          <pc-avatar [ai]="true" />
          <div class="m-body">
            <div class="m-meta"><b>{{ agentName() }}</b></div>
            @if (turn.items.length) {
              <pc-chat-items [items]="turn.items" [live]="true" (answered)="answered.emit($event)" />
            } @else {
              <div class="typing" [attr.aria-label]="'ch.thinking' | t"><i></i><i></i><i></i></div>
            }
          </div>
        </div>
      }
    </div>
    <div class="sc-reply">
      <textarea
        rows="2"
        data-testid="sc-session-input"
        [placeholder]="'sc.ses.ph' | t"
        [value]="draft()"
        (input)="draft.set(text($event))"
        (keydown.control.enter)="submit()"
      ></textarea>
      @if (live()) {
        <button pcButton size="sm" type="button" data-testid="sc-session-stop" (click)="stop.emit()"><pc-icon name="square" />{{ 'sc.ses.stop' | t }}</button>
      } @else {
        <button pcButton variant="primary" size="sm" type="button" data-testid="sc-session-send" [disabled]="!draft().trim()" (click)="submit()">
          <pc-icon name="send" />{{ 'sc.ses.send' | t }}
        </button>
      }
    </div>
  `,
})
export class AgentSessionComponent {
  readonly messages = input.required<ChatMessage[]>();
  readonly live = input<LiveTurn | null>(null);
  readonly agent = input.required<AgentId>();

  readonly send = output<string>();
  readonly stop = output<void>();
  readonly answered = output<AnsweredAsk>();

  protected readonly draft = signal('');
  protected readonly agentName = computed(() => AGENT_NAMES[this.agent()]);
  protected readonly brief = computed(() => {
    const first = this.messages()[0];
    return first?.role === 'user' ? first : null;
  });
  protected readonly conversation = computed(() => (this.brief() ? this.messages().slice(1) : this.messages()));

  private readonly thread = viewChild<ElementRef<HTMLElement>>('thread');

  constructor() {
    effect(() => {
      const streaming = !!this.live();
      this.messages();
      this.live();
      queueMicrotask(() => scrollThreadToEnd(this.thread()?.nativeElement, streaming));
    });
  }

  protected text(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  protected submit(): void {
    const text = this.draft().trim();
    if (!text || this.live()) return;
    this.send.emit(text);
    this.draft.set('');
  }
}
