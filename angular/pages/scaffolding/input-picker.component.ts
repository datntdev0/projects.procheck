import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output, signal } from '@angular/core';

import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { DialogComponent, DialogFooterDirective } from '@components/dialog/dialog.component';
import { IconComponent } from '@components/icon/icon.component';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import type { InputRow } from './input-rows';

interface PickerGroup {
  label: 'sc.in.pick.art' | 'sc.in.pick.src';
  rows: InputRow[];
}

/** Add inputs from the project (`openInputPicker` in _proto/scaffolding/screens/scaffolding.js): approved Initial documents and sources, searchable. */
@Component({
  selector: 'pc-input-picker',
  imports: [BadgeComponent, ButtonComponent, DialogComponent, DialogFooterDirective, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-dialog [title]="'sc.in.pick.title' | t" width="min(640px, 100%)" [(open)]="open">
      <div class="in-pick-tools">
        <div class="input-group">
          <pc-icon name="search" [size]="14" />
          <input class="input" data-testid="sc-in-pick-search" [placeholder]="'sc.in.pick.search' | t" [value]="query()" (input)="query.set(text($event))" />
        </div>
      </div>
      <div class="in-pick-list">
        @for (group of groups(); track group.label) {
          <div class="in-grp">
            <div class="in-group">{{ group.label | t }}</div>
            @for (row of group.rows; track row.path) {
              <label class="in-pick" data-testid="sc-in-pick-row" [attr.data-path]="row.path">
                <input type="checkbox" [checked]="picked().includes(row.path)" (change)="toggle(row.path)" />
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
              </label>
            } @empty {
              <p class="in-none">{{ 'sc.in.pick.nosrc' | t }}</p>
            }
          </div>
        }
        @if (query() && !matches()) {
          <p class="in-none">{{ 'sc.in.pick.none' | t }}</p>
        }
      </div>
      <div class="in-pick-sum">{{ 'sc.in.pick.sum' | t: { n: picked().length } }}</div>
      <div pcDialogFooter class="modal-footer">
        <button pcButton variant="ghost" type="button" (click)="open.set(false)">{{ 'common.cancel' | t }}</button>
        <button pcButton variant="primary" type="button" data-testid="sc-in-pick-apply" (click)="apply()"><pc-icon name="check" />{{ 'sc.in.pick.apply' | t }}</button>
      </div>
    </pc-dialog>
  `,
})
export class InputPickerComponent {
  readonly open = model(false);
  readonly rows = input.required<InputRow[]>();
  readonly selected = input.required<string[]>();
  readonly applied = output<string[]>();

  protected readonly query = signal('');
  protected readonly picked = linkedSignal(() => (this.open() ? this.selected() : []));
  private readonly shown = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.rows().filter((row) => !query || `${row.name} ${row.sub}`.toLowerCase().includes(query));
  });
  protected readonly matches = computed(() => this.shown().length);
  protected readonly groups = computed<PickerGroup[]>(() => {
    const artifacts = this.shown().filter((row) => row.kind === 'artifact');
    const sources = this.shown().filter((row) => row.kind === 'source');
    const groups: PickerGroup[] = artifacts.length ? [{ label: 'sc.in.pick.art', rows: artifacts }] : [];
    return this.query() && !sources.length ? groups : [...groups, { label: 'sc.in.pick.src', rows: sources }];
  });

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected toggle(path: string): void {
    this.picked.update((list) => (list.includes(path) ? list.filter((p) => p !== path) : [...list, path]));
  }

  protected apply(): void {
    const picked = this.picked();
    const kept = this.selected().filter((path) => picked.includes(path));
    this.applied.emit([...kept, ...picked.filter((path) => !kept.includes(path))]);
    this.open.set(false);
    this.query.set('');
  }
}
