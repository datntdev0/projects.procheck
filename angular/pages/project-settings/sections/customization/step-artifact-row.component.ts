import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { InputDirective } from '@components/form/input.directive';
import { IconComponent } from '@components/icon/icon.component';
import { TooltipDirective } from '@components/tooltip/tooltip.directive';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { ArtifactView } from './customization.model';
import { TemplateFileComponent } from './template-file.component';

/**
 * One artifact of a step: name, Markdown template (or a file dropped on the row) and remove.
 * Presentational only: every change is emitted to the parent, which checks the file.
 */
@Component({
  selector: 'pc-step-artifact-row',
  imports: [ButtonComponent, IconComponent, InputDirective, TemplateFileComponent, TooltipDirective, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fa',
    '[class.is-over]': 'dragOver()',
    '[attr.data-testid]': "'ps-fl-art-' + artifact().id",
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)',
  },
  template: `
    <pc-icon class="fa-glyph" [name]="artifact().template ? 'file-badge' : 'file-text'" [size]="16" />
    <input
      pcInput
      data-testid="ps-fl-art-name"
      [invalid]="!artifact().name.trim()"
      [value]="artifact().name"
      [placeholder]="'ps.fl.name_ph' | t"
      (input)="rename.emit(text($event))"
    />

    <pc-template-file
      [template]="artifact().template"
      [canRestore]="artifact().canRestore"
      (attach)="attach.emit($event)"
      (preview)="preview.emit()"
      (restore)="restore.emit()"
      (remove)="removeTemplate.emit()"
    />

    <button pcButton variant="ghost" size="sm" type="button" [iconOnly]="true" [pcTooltip]="'ps.fl.rm' | t" data-testid="ps-fl-art-remove" (click)="remove.emit()">
      <pc-icon name="trash-2" />
    </button>
  `,
})
export class StepArtifactRowComponent {
  readonly artifact = input.required<ArtifactView>();

  readonly rename = output<string>();
  readonly attach = output<File>();
  readonly preview = output<void>();
  readonly restore = output<void>();
  readonly removeTemplate = output<void>();
  readonly remove = output<void>();

  protected readonly dragOver = signal(false);

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this.dragOver.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    const host = event.currentTarget as HTMLElement;
    if (!host.contains(event.relatedTarget as Node | null)) this.dragOver.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.attach.emit(file);
  }
}
