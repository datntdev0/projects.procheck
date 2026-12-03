import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { ScaffoldingTarget } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** Where the scaffold is built: link an existing repository or create one; shows the prepared worktree. */
@Component({
  selector: 'pc-target-setup',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel sc-target', 'data-testid': 'sc-target' },
  template: `
    <div class="panel-head">
      <div class="grow">
        <h4>{{ 'sc.tg.title' | t }}</h4>
        <div class="text-xs text-subtle">{{ 'sc.tg.d' | t }}</div>
      </div>
    </div>
    @if (target(); as current) {
      <dl class="sc-target-info" data-testid="sc-target-info">
        <dt>{{ 'sc.tg.repo' | t }}</dt>
        <dd class="mono">{{ current.path }}</dd>
        <dt>{{ 'sc.tg.branch' | t }}</dt>
        <dd class="mono">{{ current.branch }} ← {{ current.base }}</dd>
        <dt>{{ 'sc.tg.worktree' | t }}</dt>
        <dd class="mono">{{ current.worktree }}</dd>
      </dl>
      @if (current.dirty) {
        <div class="sc-target-warn text-xs"><pc-icon name="triangle-alert" [size]="14" />{{ 'sc.tg.dirty' | t }}</div>
      }
    } @else if (!locked()) {
      <div class="sc-target-pick">
        <input type="text" class="mono" data-testid="sc-target-path" [placeholder]="'sc.tg.path.ph' | t" [value]="path()" (input)="path.set(text($event))" />
        <button pcButton size="sm" type="button" data-testid="sc-target-link" [disabled]="!path().trim() || busy()" (click)="link.emit(path().trim())">
          <pc-icon name="link" />{{ 'sc.tg.link' | t }}
        </button>
        <span class="text-xs text-subtle">{{ 'sc.tg.or' | t }}</span>
        <button pcButton variant="primary" size="sm" type="button" data-testid="sc-target-create" [disabled]="busy()" (click)="create.emit()">
          <pc-icon name="plus" />{{ 'sc.tg.create' | t }}
        </button>
      </div>
    }
  `,
})
export class TargetSetupComponent {
  readonly target = input<ScaffoldingTarget | null>(null);
  readonly busy = input(false);
  readonly locked = input(false);

  readonly link = output<string>();
  readonly create = output<void>();

  protected readonly path = signal('');

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
