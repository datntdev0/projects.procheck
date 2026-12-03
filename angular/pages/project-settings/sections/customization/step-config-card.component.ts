import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { InputDirective } from '@components/form/input.directive';
import { IconComponent } from '@components/icon/icon.component';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/**
 * One step (Initial) or stage (Scaffolding) of a phase in Project settings → Customization, collapsible: free-text
 * instructions for the Assistant, then what the step produces (projected). Presentational only.
 */
@Component({
  selector: 'pc-step-config-card',
  imports: [ButtonComponent, IconComponent, InputDirective, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fstep',
    '[class.is-open]': 'open()',
    '[attr.data-testid]': "'ps-cz-step-' + stepId()",
  },
  template: `
    <div class="fs-head">
      <button type="button" class="fs-toggle" [attr.aria-expanded]="open()" (click)="open.set(!open())">
        <span class="fs-n">{{ number() }}</span>
        <span class="fs-t">
          <b>{{ name() | t }}</b>
          <small>{{ summary() }}</small>
        </span>
        @if (custom()) {
          <span class="tag">{{ 'ps.fl.custom' | t }}</span>
        }
      </button>
      <button type="button" class="fs-chev" [attr.aria-expanded]="open()" [attr.aria-label]="name() | t" (click)="open.set(!open())">
        <pc-icon name="chevron-down" [size]="16" class="chev" />
      </button>
    </div>

    @if (open()) {
      <div class="fs-body">
        <div class="fs-block">
          <div class="fs-block-head">
            <div class="sinfo">
              <div class="slabel">{{ 'ps.fl.instr' | t }}</div>
              <div class="sdesc">{{ 'ps.fl.instr.d' | t }}</div>
            </div>
            @if (custom()) {
              <button pcButton variant="ghost" size="sm" type="button" data-testid="ps-fl-instr-reset" (click)="resetInstructions.emit()">
                <pc-icon name="rotate-ccw" />{{ 'ps.fl.instr.reset' | t }}
              </button>
            }
          </div>
          <textarea
            pcInput
            class="instr"
            spellcheck="false"
            data-testid="ps-fl-instr"
            [value]="instructions()"
            (input)="instructionsChange.emit(text($event))"
          ></textarea>
        </div>

        <ng-content />
      </div>
    }
  `,
})
export class StepConfigCardComponent {
  readonly stepId = input.required<string>();
  readonly name = input.required<TranslationKey>();
  readonly index = input.required<number>();
  readonly summary = input.required<string>();
  readonly instructions = input.required<string>();
  readonly custom = input(false);
  readonly open = model(false);

  readonly instructionsChange = output<string>();
  readonly resetInstructions = output<void>();

  protected readonly number = computed(() => String(this.index() + 1).padStart(2, '0'));

  protected text(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }
}
