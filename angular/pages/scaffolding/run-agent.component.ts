import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { PermissionCardComponent } from '@components/asks/permission-card.component';
import { QuestionCardComponent } from '@components/asks/question-card.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { AskAnswer, Answers, PermissionDecision } from '@features/asks/asks.model';
import { PendingAsk, RunAgent, RunEvent, isLiveState } from '@features/projects/build.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { EventLine, eventLine } from './build-events';

/** What one agent of a build run did, the request it waits on, and the user's ways to steer it. */
@Component({
  selector: 'pc-run-agent',
  imports: [ButtonComponent, IconComponent, PermissionCardComponent, QuestionCardComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel bd-agent-panel', 'data-testid': 'build-agent-panel' },
  template: `
    <div class="panel-head">
      <h4>{{ agent().name }}</h4>
      <span class="text-xs text-subtle">{{ agent().role }}</span>
      <span class="bd-state" [attr.data-state]="agent().state" data-testid="build-agent-panel-state">{{ 'sc.bd.state.' + agent().state | t }}</span>
    </div>
    @if (agent().owns.length) {
      <div class="bd-owns text-xs text-subtle">{{ 'sc.bd.owns' | t }}: {{ agent().owns.join(', ') }}</div>
    }
    <ol class="bd-log" role="log" data-testid="build-agent-log">
      @for (entry of lines(); track $index) {
        <li class="bd-ev" [attr.data-tone]="entry.tone">
          <pc-icon [name]="entry.icon" [size]="14" />
          <div class="bd-ev-body">
            <div>{{ entry.key | t: entry.params }}</div>
            @if (entry.text) {
              <pre class="bd-ev-text">{{ entry.text }}</pre>
            }
          </div>
        </li>
      } @empty {
        <li class="bd-ev text-subtle">{{ 'sc.bd.noEvents' | t }}</li>
      }
    </ol>
    @if (ask(); as pending) {
      <div class="bd-ask" data-testid="build-agent-ask">
        @if (pending.kind.type === 'permission') {
          <pc-permission-card [tool]="pending.kind.tool" [target]="pending.kind.target" (decided)="decide(pending.id, $event)" />
        } @else {
          <pc-question-card [questions]="pending.kind.questions" status="pending" (answered)="reply(pending.id, $event)" />
        }
      </div>
    }
    @if (live() && alive()) {
      <div class="sc-reply">
        <textarea
          rows="2"
          data-testid="build-agent-input"
          [placeholder]="'sc.bd.ph' | t: { name: agent().name }"
          [value]="draft()"
          (input)="draft.set(text($event))"
          (keydown.control.enter)="submit()"
        ></textarea>
        <button pcButton size="sm" type="button" data-testid="build-agent-interrupt" [disabled]="agent().state !== 'working'" (click)="interrupt.emit()">
          <pc-icon name="square" />{{ 'sc.bd.interrupt' | t }}
        </button>
        <button pcButton variant="primary" size="sm" type="button" data-testid="build-agent-send" [disabled]="!draft().trim()" (click)="submit()">
          <pc-icon name="send" />{{ 'sc.ses.send' | t }}
        </button>
      </div>
    }
  `,
})
export class RunAgentComponent {
  readonly agent = input.required<RunAgent>();
  readonly events = input.required<RunEvent[]>();
  readonly ask = input<PendingAsk | null>(null);
  readonly live = input(false);

  readonly answered = output<{ askId: string; answer: AskAnswer }>();
  readonly send = output<string>();
  readonly interrupt = output<void>();

  protected readonly draft = signal('');
  protected readonly alive = computed(() => isLiveState(this.agent().state));
  protected readonly lines = computed(() =>
    this.events()
      .filter((event) => event.agent === this.agent().name)
      .map(eventLine)
      .filter((entry): entry is EventLine => entry !== null),
  );

  protected text(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  protected decide(askId: string, decision: PermissionDecision): void {
    this.answered.emit({ askId, answer: { type: decision } });
  }

  protected reply(askId: string, answers: Answers): void {
    this.answered.emit({ askId, answer: { type: 'answers', answers } });
  }

  protected submit(): void {
    const text = this.draft().trim();
    if (!text) return;
    this.send.emit(text);
    this.draft.set('');
  }
}
