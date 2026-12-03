import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { QuestionCardComponent } from '@components/asks/question-card.component';
import type { Answers, AnsweredAsk } from '@features/asks/asks.model';
import type { ChatItem } from '@features/chats/chats.model';

import { ChatToolRowComponent } from './chat-tool-row.component';
import { MarkdownComponent } from './markdown.component';

/** The parts of an answer in order: text, tool calls and questions. */
@Component({
  selector: 'pc-chat-items',
  imports: [ChatToolRowComponent, MarkdownComponent, QuestionCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'chat-items' },
  template: `
    @for (item of items(); track $index) {
      @if (item.type === 'text') {
        <pc-markdown [class.caret]="live() && $last" [source]="item.text" />
      } @else if (item.type === 'tool') {
        <pc-chat-tool-row [item]="item" (answered)="answered.emit($event)" />
      } @else {
        <pc-question-card [questions]="item.questions" [status]="item.status" [answers]="item.answers" (answered)="answerQuestion(item.askId, $event)" />
      }
    }
  `,
})
export class ChatItemsComponent {
  readonly items = input.required<ChatItem[]>();
  readonly live = input(false);
  readonly answered = output<AnsweredAsk>();

  protected answerQuestion(askId: string, answers: Answers): void {
    this.answered.emit({ askId, answer: { type: 'answers', answers } });
  }
}
