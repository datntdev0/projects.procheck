import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** What the user wants changed in a document under review, sent to the stage's agent. */
@Component({
  selector: 'pc-change-request',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ps sc-changes' },
  template: `
    <textarea class="textarea" rows="3" data-testid="sc-review-changes-text" [placeholder]="'sc.rv.changes.ph' | t" [value]="text()" (input)="text.set(value($event))"></textarea>
    <div class="sc-changes-acts">
      <button pcButton variant="ghost" size="sm" type="button" (click)="cancel.emit()">{{ 'common.cancel' | t }}</button>
      <button pcButton variant="primary" size="sm" type="button" data-testid="sc-review-changes-send" [disabled]="!text().trim() || busy()" (click)="submit()">
        <pc-icon name="send" />{{ 'sc.rv.changes.send' | t }}
      </button>
    </div>
  `,
})
export class ChangeRequestComponent {
  readonly busy = input(false);
  readonly sent = output<string>();
  readonly cancel = output<void>();

  protected readonly text = signal('');

  protected value(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  protected submit(): void {
    const text = this.text().trim();
    if (!text) return;
    this.sent.emit(text);
    this.text.set('');
  }
}
