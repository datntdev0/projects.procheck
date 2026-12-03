import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { Answers, AskStatus, Question, QuestionOption } from '@features/asks/asks.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

function toggled(current: string[], label: string, multi: boolean): string[] {
  if (!multi) return [label];
  return current.includes(label) ? current.filter((l) => l !== label) : [...current, label];
}

/** Questions an agent asks, each with options; once answered it shows the answers. */
@Component({
  selector: 'pc-question-card',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "pending() ? 'ask-card is-question' : 'ask-done'", 'data-testid': 'question-card' },
  template: `
    @if (pending()) {
      @for (q of questions(); track q.question) {
        <div class="ask-q">
          <pc-icon name="message-circle-question-mark" [size]="14" />
          <div>
            @if (q.header) {
              <span class="ask-h">{{ q.header }}</span>
            }
            {{ q.question }}
          </div>
        </div>
        <div class="ask-opts" [attr.role]="q.multiSelect ? 'group' : 'radiogroup'" [attr.aria-label]="q.question">
          @for (option of q.options; track option.label) {
            <button
              type="button"
              class="ask-opt"
              data-testid="question-option"
              [attr.role]="q.multiSelect ? 'checkbox' : 'radio'"
              [attr.aria-checked]="isPicked(q, option)"
              [class.is-picked]="isPicked(q, option)"
              [disabled]="sent()"
              (click)="pick(q, option)"
            >
              <b>{{ option.label }}</b>
              @if (option.description) {
                <span>{{ option.description }}</span>
              }
            </button>
          }
        </div>
      }
      <div class="ask-acts">
        <button pcButton variant="primary" size="sm" type="button" data-testid="question-submit" [disabled]="!complete() || sent()" (click)="submit()">
          {{ 'ask.answer' | t }}
        </button>
      </div>
    } @else {
      @for (q of questions(); track q.question) {
        <pc-icon name="message-circle-question-mark" [size]="13" />
        <div>
          {{ q.question }}
          @if (answerOf(q); as answer) {
            <b>{{ answer }}</b>
          } @else {
            <span class="ask-none">{{ 'ask.unanswered' | t }}</span>
          }
        </div>
      }
    }
  `,
})
export class QuestionCardComponent {
  readonly questions = input.required<Question[]>();
  readonly status = input.required<AskStatus>();
  readonly answers = input<Answers | undefined>(undefined);
  readonly answered = output<Answers>();

  protected readonly picks = signal<Answers>({});
  protected readonly sent = signal(false);
  protected readonly pending = computed(() => this.status() === 'pending');
  protected readonly complete = computed(() => this.questions().every((q) => (this.picks()[q.question] ?? []).length > 0));

  protected isPicked(question: Question, option: QuestionOption): boolean {
    return (this.picks()[question.question] ?? []).includes(option.label);
  }

  protected pick(question: Question, option: QuestionOption): void {
    this.picks.update((all) => ({ ...all, [question.question]: toggled(all[question.question] ?? [], option.label, question.multiSelect) }));
  }

  protected submit(): void {
    this.sent.set(true);
    this.answered.emit(this.picks());
  }

  protected answerOf(question: Question): string | null {
    const labels = this.answers()?.[question.question] ?? [];
    return labels.length ? labels.join(', ') : null;
  }
}
