import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { InputCandidate } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** Picks the files a stage's agent starts from: Initial documents (approved ones preselected) and sources. */
@Component({
  selector: 'pc-stage-inputs',
  imports: [ButtonComponent, IconComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel sc-inputs', 'data-testid': 'sc-inputs' },
  template: `
    <div class="panel-head">
      <div class="grow">
        <h4>{{ 'sc.in.title' | t }}</h4>
        <div class="text-xs text-subtle">{{ 'sc.in.d' | t }}</div>
      </div>
      <a pcButton variant="ghost" size="sm" [routerLink]="['/projects', projectId(), 'sources']"><pc-icon name="plus" />{{ 'sc.in.add' | t }}</a>
    </div>
    @for (group of groups(); track group.kind) {
      @if (group.items.length) {
        <div class="sc-in-group">{{ group.label | t }}</div>
        <ul class="sc-in-list">
          @for (item of group.items; track item.path) {
            <li>
              <label>
                <input type="checkbox" [checked]="selected().includes(item.path)" [attr.data-path]="item.path" (change)="toggle(item.path)" />
                <span class="mono truncate">{{ item.path }}</span>
                @if (item.approved) {
                  <span class="tag">{{ 'sc.in.approved' | t }}</span>
                }
              </label>
            </li>
          }
        </ul>
      }
    } @empty {
      <div class="sc-in-none">{{ 'sc.in.none' | t }}</div>
    }
    <div class="sc-in-foot">
      <span class="text-xs text-subtle">{{ 'sc.in.count' | t: { n: selected().length } }}</span>
      <span class="grow"></span>
      <button pcButton variant="primary" size="sm" type="button" data-testid="sc-inputs-start" [disabled]="(!optional() && !selected().length) || busy()" (click)="start.emit(selected())">
        <pc-icon name="play" />{{ 'sc.in.start' | t }}
      </button>
    </div>
  `,
})
export class StageInputsComponent {
  readonly projectId = input.required<string>();
  readonly candidates = input.required<InputCandidate[]>();
  readonly busy = input(false);
  readonly optional = input(false);
  readonly start = output<string[]>();

  protected readonly selected = linkedSignal<string, string[]>({
    source: () => this.candidates().map((c) => `${c.path}:${c.approved}`).join('|'),
    computation: () => this.candidates().filter((c) => c.approved).map((c) => c.path),
  });
  protected readonly groups = computed(() =>
    [
      { kind: 'artifact', label: 'sc.in.artifacts' as const, items: this.candidates().filter((c) => c.kind === 'artifact') },
      { kind: 'source', label: 'sc.in.sources' as const, items: this.candidates().filter((c) => c.kind === 'source') },
    ].filter((g) => g.items.length),
  );

  protected toggle(path: string): void {
    this.selected.update((list) => (list.includes(path) ? list.filter((p) => p !== path) : [...list, path]));
  }
}
