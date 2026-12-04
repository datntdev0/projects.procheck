import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { Answers, Question, QuestionOption } from '@features/asks/asks.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

const RECOMMENDED = /\s*\((recommended|khuyến nghị)\)\s*$/i;
const OTHER = '\u0000other';

interface Choice {
  label: string;
  shown: string;
  description: string;
  recommended: boolean;
}

function choice(option: QuestionOption): Choice {
  const recommended = RECOMMENDED.test(option.label);
  return { label: option.label, shown: option.label.replace(RECOMMENDED, ''), description: option.description, recommended };
}

function defaultPick(question: Question): string[] {
  if (question.multiSelect) return [];
  const recommended = question.options.find((option) => RECOMMENDED.test(option.label)) ?? question.options[0];
  return recommended ? [recommended.label] : [];
}

function defaultPicks(questions: Question[]): Answers {
  return Object.fromEntries(questions.map((question) => [question.question, defaultPick(question)]));
}

function toggled(current: string[], label: string, multi: boolean): string[] {
  if (!multi) return [label];
  return current.includes(label) ? current.filter((l) => l !== label) : [...current, label];
}

/** The decisions an agent cannot make on its own (`questionsHTML` in _proto/scaffolding/screens/scaffolding.js): one block per question, the recommended option first and picked. */
@Component({
  selector: 'pc-decisions-card',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', 'data-testid': 'sc-decisions' },
  template: `
    <div class="ph">
      <pc-icon name="message-circle-question-mark" [size]="16" class="text-subtle" />
      <h4>{{ 'sc.dq.title' | t: { round: round() } }}</h4>
      <span class="text-xs text-subtle">{{ 'sc.dq.sub' | t }}</span>
      <div class="acts">
        <button pcButton variant="primary" size="sm" type="button" data-testid="question-submit" [disabled]="!complete() || sent()" (click)="submit()">
          <pc-icon name="send" />{{ 'sc.dq.send' | t }}
        </button>
      </div>
    </div>
    @for (question of view(); track question.question; let i = $index) {
      <div class="dq">
        <div class="q"><span class="n">{{ i + 1 }}.</span>{{ question.question }}</div>
        @for (option of question.choices; track option.label) {
          <label class="opt" data-testid="question-option">
            <input [type]="question.multiSelect ? 'checkbox' : 'radio'" [name]="'dq-' + i" [checked]="isPicked(question.question, option.label)" [disabled]="sent()" (change)="pick(question, option.label)" />
            <div>
              {{ option.shown }}
              @if (option.recommended) {
                <span class="rec">{{ 'sc.dq.recommended' | t }}</span>
              }
              @if (option.description) {
                <small>{{ option.description }}</small>
              }
            </div>
          </label>
        }
        @if (!question.multiSelect) {
          <label class="opt">
            <input type="radio" [name]="'dq-' + i" [checked]="isPicked(question.question, other)" [disabled]="sent()" (change)="pick(question, other)" />
            <div class="grow">
              {{ 'sc.dq.other' | t }}
              @if (isPicked(question.question, other)) {
                <input class="input" data-testid="question-other" [placeholder]="'sc.dq.other.ph' | t" [value]="others()[question.question] ?? ''" (input)="setOther(question.question, $event)" />
              }
            </div>
          </label>
        }
      </div>
    }
  `,
})
export class DecisionsCardComponent {
  readonly questions = input.required<Question[]>();
  readonly round = input(1);
  readonly answered = output<Answers>();

  protected readonly other = OTHER;
  protected readonly sent = linkedSignal({ source: this.questions, computation: () => false });
  protected readonly others = linkedSignal<Question[], Record<string, string>>({ source: this.questions, computation: () => ({}) });
  protected readonly picks = linkedSignal<Question[], Answers>({ source: this.questions, computation: defaultPicks });
  protected readonly view = computed(() => this.questions().map((question) => ({ question: question.question, multiSelect: question.multiSelect, choices: question.options.map(choice) })));
  private readonly answers = computed<Answers>(() =>
    Object.fromEntries(Object.entries(this.picks()).map(([question, labels]) => [question, labels.map((label) => (label === OTHER ? (this.others()[question] ?? '').trim() : label)).filter(Boolean)])),
  );
  protected readonly complete = computed(() => this.questions().every((question) => (this.answers()[question.question] ?? []).length > 0));

  protected isPicked(question: string, label: string): boolean {
    return (this.picks()[question] ?? []).includes(label);
  }

  protected pick(question: { question: string; multiSelect: boolean }, label: string): void {
    this.picks.update((all) => ({ ...all, [question.question]: toggled(all[question.question] ?? [], label, question.multiSelect) }));
  }

  protected setOther(question: string, event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.others.update((all) => ({ ...all, [question]: text }));
  }

  protected submit(): void {
    this.sent.set(true);
    this.answered.emit(this.answers());
  }
}
