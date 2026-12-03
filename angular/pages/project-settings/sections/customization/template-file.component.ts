import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import { TooltipDirective } from '@components/tooltip/tooltip.directive';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { TemplateView, fileSizeLabel } from './customization.model';

/** The Markdown template of an artifact or a stage: attach, replace, remove, preview or restore the default. Presentational only. */
@Component({
  selector: 'pc-template-file',
  imports: [ButtonComponent, IconComponent, TooltipDirective, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fa-file', '[attr.data-testid]': "template() ? 'ps-fl-art-template' : null" },
  template: `
    @if (template(); as file) {
      <pc-icon name="file-badge" [size]="14" />
      <span class="nm" [title]="file.name">{{ file.name }}</span>
      <span class="sz">{{ sizeLabel(file.size) }}</span>
      @if (file.pending) {
        <span class="tag is-pending" data-testid="ps-fl-art-pending">{{ 'ps.fl.pending' | t }}</span>
      } @else if (file.origin === 'default') {
        <span class="tag" data-testid="ps-fl-art-default">{{ 'ps.fl.default' | t }}</span>
      }
      @if (file.previewable) {
        <button pcButton variant="ghost" size="sm" type="button" [iconOnly]="true" [pcTooltip]="'ps.fl.preview' | t" data-testid="ps-fl-art-preview" (click)="preview.emit()">
          <pc-icon name="eye" />
        </button>
      }
      @if (canRestore()) {
        <button pcButton variant="ghost" size="sm" type="button" [iconOnly]="true" [pcTooltip]="'ps.fl.restore' | t" data-testid="ps-fl-art-restore" (click)="restore.emit()">
          <pc-icon name="rotate-ccw" />
        </button>
      }
      <button pcButton variant="ghost" size="sm" type="button" [iconOnly]="true" [pcTooltip]="'ps.fl.replace' | t" (click)="picker.click()">
        <pc-icon name="replace" />
      </button>
      <button pcButton variant="ghost" size="sm" type="button" [iconOnly]="true" [pcTooltip]="'ps.fl.rmfile' | t" data-testid="ps-fl-art-unfile" (click)="remove.emit()">
        <pc-icon name="x" />
      </button>
    } @else {
      <button pcButton size="sm" type="button" class="fa-attach" data-testid="ps-fl-art-attach" (click)="picker.click()">
        <pc-icon name="paperclip" />{{ 'ps.fl.attach' | t }}
      </button>
      @if (canRestore()) {
        <button pcButton variant="ghost" size="sm" type="button" data-testid="ps-fl-art-restore" (click)="restore.emit()">
          <pc-icon name="rotate-ccw" />{{ 'ps.fl.restore' | t }}
        </button>
      }
    }
    <input #picker type="file" hidden accept=".md,text/markdown" (change)="onPick($event)" />
  `,
})
export class TemplateFileComponent {
  readonly template = input.required<TemplateView | null>();
  readonly canRestore = input(false);

  readonly attach = output<File>();
  readonly preview = output<void>();
  readonly restore = output<void>();
  readonly remove = output<void>();

  protected readonly sizeLabel = fileSizeLabel;

  protected onPick(event: Event): void {
    const el = event.target as HTMLInputElement;
    const file = el.files?.[0];
    if (file) this.attach.emit(file);
    el.value = '';
  }
}
