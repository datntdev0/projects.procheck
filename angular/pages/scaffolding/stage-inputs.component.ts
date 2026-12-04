import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';

import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { InputCandidate } from '@features/projects/scaffolding.model';
import { ProjectsService } from '@features/projects/projects.service';
import type { SourceRecord } from '@features/sources/sources.model';
import { I18nService } from '@shared/i18n/i18n.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { SourceUpload } from '../sources/source-upload';
import { SourceUploadDialogComponent } from '../sources/source-upload-dialog.component';
import { SourcesStore } from '../sources/sources-store';
import { InputPickerComponent } from './input-picker.component';
import { inputRows, sourcePath } from './input-rows';

/**
 * The files a stage's agent starts from (`inputsStartHTML` in _proto/scaffolding/screens/scaffolding.js):
 * picked from the project, uploaded, or dropped on the window; uploads also become project sources.
 */
@Component({
  selector: 'pc-stage-inputs',
  imports: [BadgeComponent, ButtonComponent, IconComponent, InputPickerComponent, SourceUploadDialogComponent, TranslatePipe],
  providers: [SourcesStore, SourceUpload],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-testid': 'sc-inputs' },
  template: `
    <div class="in-head">
      <h5>{{ 'sc.in.title' | t }}</h5>
      <span class="text-xs text-subtle" data-testid="sc-inputs-count">{{ 'sc.in.count' | t: { n: selected().length } }}</span>
      <div class="acts">
        <button pcButton size="sm" type="button" data-testid="sc-inputs-add" [disabled]="busy()" (click)="picking.set(true)"><pc-icon name="library" />{{ 'sc.in.add' | t }}</button>
        <button pcButton size="sm" type="button" data-testid="sc-inputs-upload" [disabled]="busy()" (click)="upload.show()"><pc-icon name="upload" />{{ 'sc.in.upload' | t }}</button>
      </div>
    </div>
    <div class="in-list" [class.is-over]="dragOver()">
      @for (row of rows(); track row.path) {
        <div class="in-row" data-testid="sc-input" [attr.data-path]="row.path">
          <pc-icon [name]="row.icon" [size]="16" />
          <div class="nm">
            <b [title]="row.name">{{ row.name }}</b>
            <small>{{ row.sub }}</small>
          </div>
          @if (row.version) {
            <pc-badge tone="outline">{{ row.version }}</pc-badge>
          } @else {
            <span></span>
          }
          <button pcButton variant="ghost" size="sm" [iconOnly]="true" type="button" data-testid="sc-input-remove" [attr.aria-label]="'sc.in.remove' | t" [disabled]="busy()" (click)="remove(row.path)">
            <pc-icon name="x" />
          </button>
        </div>
      } @empty {
        <button type="button" class="dropzone" data-testid="sc-inputs-empty" [disabled]="busy()" (click)="upload.show()">
          <pc-icon name="cloud-upload" [size]="24" />
          <b>{{ 'sc.in.empty' | t }}</b>
          <span class="hint">{{ 'sc.in.empty.d' | t }}</span>
        </button>
      }
      @if (rows().length) {
        <div class="in-hint">{{ 'sc.in.drop' | t }}</div>
      }
    </div>
    @if (!selected().length) {
      <p class="in-note text-warning">{{ 'sc.in.need' | t }}</p>
    }
    <pc-input-picker [(open)]="picking" [rows]="choices()" [selected]="selected()" (applied)="selected.set($event)" />
    <pc-source-upload-dialog />
  `,
})
export class StageInputsComponent {
  private readonly i18n = inject(I18nService);
  private readonly store = inject(SourcesStore);
  protected readonly upload = inject(SourceUpload);

  readonly projectId = input.required<string>();
  readonly candidates = input.required<InputCandidate[]>();
  readonly sources = input<SourceRecord[]>([]);
  readonly busy = input(false);
  readonly selected = model.required<string[]>();
  readonly uploaded = output<string[]>();

  protected readonly picking = signal(false);
  protected readonly dragOver = signal(false);
  protected readonly rows = computed(() => inputRows(this.selected(), this.candidates(), this.sources(), this.i18n));
  protected readonly choices = computed(() =>
    inputRows(
      this.candidates().map((c) => c.path),
      this.candidates(),
      this.sources(),
      this.i18n,
    ),
  );
  private known: Set<string> | null = null;

  constructor() {
    effect(() => {
      const id = this.projectId();
      untracked(() => void this.store.load(id));
    });
    effect(() => this.noticeUploads(this.store.items()));
    const subscription = inject(ProjectsService).onFileDrop(
      (paths) => void this.upload.drop(paths),
      (over) => this.dragOver.set(over && !this.busy()),
    );
    inject(DestroyRef).onDestroy(() => void subscription.then((unlisten) => unlisten()));
  }

  protected remove(path: string): void {
    this.selected.update((list) => list.filter((p) => p !== path));
  }

  private noticeUploads(items: SourceRecord[]): void {
    if (this.store.loading()) return;
    const known = this.known;
    this.known = new Set(items.map((item) => item.id));
    if (!known) return;
    const added = items.filter((item) => !known.has(item.id)).map(sourcePath);
    if (!added.length) return;
    this.selected.update((list) => [...list, ...added.filter((path) => !list.includes(path))]);
    this.uploaded.emit(added);
  }
}
