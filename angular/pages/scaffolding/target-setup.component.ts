import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { ScaffoldingTarget } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** Where the scaffold is built (`repoHTML` in _proto/scaffolding/screens/scaffolding.js): create or link a repository, then its branch, worktree and checks. */
@Component({
  selector: 'pc-target-setup',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ps', 'data-testid': 'sc-target' },
  template: `
    <h5>{{ 'sc.tg.title' | t }}</h5>
    @if (target(); as current) {
      <dl class="kv2" data-testid="sc-target-info">
        <dt>{{ 'sc.tg.repo' | t }}</dt>
        <dd><code>{{ current.path }}</code></dd>
        <dt>{{ 'sc.tg.branch' | t }}</dt>
        <dd><code>{{ current.branch }}</code> ← <code>{{ current.base }}</code></dd>
        <dt>{{ 'sc.tg.worktree' | t }}</dt>
        <dd><code>{{ current.worktree }}</code></dd>
      </dl>
      <div class="sc-checks">
        <div class="chk ok">
          <pc-icon name="circle-check" [size]="16" />
          <div class="grow">{{ 'sc.tg.git' | t }}@if (current.kind === 'new') {<small>{{ 'sc.tg.git.new' | t }}</small>}</div>
        </div>
        <div class="chk" [class]="current.kind === 'existing' ? 'warn' : 'ok'">
          <pc-icon [name]="current.kind === 'existing' ? 'triangle-alert' : 'circle-check'" [size]="16" />
          <div class="grow">
            {{ (current.kind === 'existing' ? 'sc.tg.existing' : 'sc.tg.empty') | t }}
            @if (current.kind === 'existing') {<small>{{ 'sc.tg.existing.d' | t }}</small>}
          </div>
        </div>
        @if (current.dirty) {
          <div class="chk warn">
            <pc-icon name="triangle-alert" [size]="16" />
            <div class="grow">{{ 'sc.tg.dirty' | t }}</div>
          </div>
        }
      </div>
    } @else {
      <p class="text-sm sc-target-d">{{ 'sc.tg.d' | t }}</p>
      @if (!locked()) {
        <div class="sc-target-pick">
          <button pcButton variant="primary" size="sm" type="button" data-testid="sc-target-create" [disabled]="busy()" (click)="create.emit()">
            <pc-icon name="folder-plus" />{{ 'sc.tg.create' | t }}
          </button>
          <span class="text-xs text-subtle">{{ 'sc.tg.or' | t }}</span>
          <input type="text" class="input mono" data-testid="sc-target-path" [placeholder]="'sc.tg.path.ph' | t" [value]="path()" (input)="path.set(text($event))" />
          <button pcButton size="sm" type="button" data-testid="sc-target-link" [disabled]="!path().trim() || busy()" (click)="link.emit(path().trim())">
            <pc-icon name="folder-symlink" />{{ 'sc.tg.link' | t }}
          </button>
        </div>
      }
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
