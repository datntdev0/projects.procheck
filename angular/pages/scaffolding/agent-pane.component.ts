import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, input, output, signal, viewChild } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { PermissionDecision } from '@features/asks/asks.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { PANE_LABEL, PaneStatus, RoleLabel } from './agent-panes';
import type { TerminalLine } from './build-events';

const STICK_DISTANCE = 30;
const PERMISSION_OPTIONS: { decision: PermissionDecision; key: 'sc.bd.ask.yes' | 'sc.bd.ask.always' | 'sc.bd.ask.no' }[] = [
  { decision: 'allow', key: 'sc.bd.ask.yes' },
  { decision: 'allowForChat', key: 'sc.bd.ask.always' },
  { decision: 'deny', key: 'sc.bd.ask.no' },
];

export interface PanePermission {
  tool: string;
  target: string | null;
}

export type PaneLine = TerminalLine & { brief?: boolean };

/**
 * One agent as a terminal pane (`paneHTML` in _proto/common/js/agents.js): what it did, the permission
 * it waits on, and the user's ways to steer it. Other requests are projected below the terminal.
 */
@Component({
  selector: 'pc-agent-pane',
  imports: [ButtonComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "'pane is-' + status()",
    '[class.is-wide]': 'wide()',
    '[attr.data-testid]': 'testid()',
    '[attr.data-name]': 'name()',
  },
  template: `
    <div class="pane-h">
      <span class="st"></span>
      <b>{{ name() }}</b>
      <span class="role">{{ role().key | t: role().params }}{{ detail() ? ' · ' + detail() : '' }} · {{ kind() }}{{ model() ? ' · ' + model() : '' }}</span>
      <span class="lbl" [attr.data-testid]="testid() + '-state'">{{ label() | t }} · {{ elapsed() }}</span>
      @if (focusable()) {
        <button pcButton variant="ghost" size="sm" [iconOnly]="true" type="button" [attr.aria-label]="(focused() ? 'sc.bd.unfocus' : 'sc.bd.focus') | t" (click)="focus.emit()">
          <pc-icon [name]="focused() ? 'minimize-2' : 'maximize-2'" [size]="14" />
        </button>
      }
    </div>
    @if (owns().length) {
      <div class="pane-own">
        {{ 'sc.bd.owns' | t }}
        <span class="chips">
          @for (path of owns(); track path) {
            <span class="own">{{ path }}</span>
          }
        </span>
      </div>
    }
    <div #terminal class="terminal" role="log" [attr.data-testid]="testid() + '-log'" (scroll)="onScroll()">
      @for (entry of lines(); track $index) {
        <span class="t-line" [class]="entry.tone" [attr.data-testid]="entry.brief ? testid() + '-brief' : null">{{ entry.mark ? entry.mark + ' ' : '' }}{{ entry.key ? (entry.key | t: entry.params) : entry.text }}</span>
      }
      @if (status() === 'working') {
        <span class="caret"></span>
      }
    </div>
    @if (permission(); as asked) {
      <div class="ask" [attr.data-testid]="testid() + '-ask'">
        <div class="q">
          <pc-icon name="shield-question-mark" [size]="14" />
          <div>
            {{ 'sc.bd.ask.run' | t }} <b>{{ asked.tool }}</b>
            @if (asked.target; as target) {
              <code>{{ target }}</code>
            }
          </div>
        </div>
        <div class="opts">
          @for (option of permissionOptions; track option.decision; let i = $index) {
            <button pcButton [variant]="i === 0 ? 'primary' : 'secondary'" size="sm" type="button" [attr.data-testid]="'permission-' + option.decision" (click)="decide.emit(option.decision)">
              <span class="kbd">{{ i + 1 }}</span>{{ option.key | t }}
            </button>
          }
        </div>
      </div>
    }
    <ng-content />
    @if (live()) {
      <div class="pane-f">
        <input
          class="input"
          [attr.data-testid]="testid() + '-input'"
          [placeholder]="'sc.bd.ph' | t: { name: name() }"
          [value]="draft()"
          (input)="draft.set(text($event))"
          (keydown.enter)="submit()"
        />
        <button pcButton size="sm" [iconOnly]="true" type="button" [attr.data-testid]="testid() + '-send'" [attr.aria-label]="'sc.ses.send' | t" [disabled]="!draft().trim() || !canSend()" (click)="submit()">
          <pc-icon name="send" [size]="14" />
        </button>
        <button pcButton variant="ghost" size="sm" type="button" [attr.data-testid]="testid() + '-interrupt'" [attr.aria-label]="'sc.bd.interrupt' | t" [disabled]="status() !== 'working'" (click)="interrupt.emit()">
          <span class="kbd">Esc</span>
        </button>
        @if (stoppable()) {
          <button pcButton variant="ghost" size="sm" type="button" [attr.data-testid]="testid() + '-stop'" (click)="stop.emit()">
            <pc-icon name="square" [size]="14" />{{ 'sc.bd.stop' | t }}
          </button>
        }
      </div>
    }
  `,
})
export class AgentPaneComponent {
  readonly testid = input.required<string>();
  readonly name = input.required<string>();
  readonly role = input.required<RoleLabel>();
  readonly kind = input.required<string>();
  readonly detail = input<string | null>(null);
  readonly model = input<string | null>(null);
  readonly status = input.required<PaneStatus>();
  readonly elapsed = input.required<string>();
  readonly lines = input.required<PaneLine[]>();
  readonly owns = input<string[]>([]);
  readonly permission = input<PanePermission | null>(null);
  readonly live = input(false);
  readonly canSend = input(true);
  readonly stoppable = input(false);
  readonly wide = input(false);
  readonly focusable = input(true);
  readonly focused = input(false);

  readonly decide = output<PermissionDecision>();
  readonly send = output<string>();
  readonly interrupt = output<void>();
  readonly stop = output<void>();
  readonly focus = output<void>();

  protected readonly permissionOptions = PERMISSION_OPTIONS;
  protected readonly draft = signal('');
  protected readonly label = computed(() => PANE_LABEL[this.status()]);
  private readonly terminal = viewChild.required<ElementRef<HTMLElement>>('terminal');
  private stuck = true;

  constructor() {
    afterRenderEffect(() => {
      this.lines();
      const element = this.terminal().nativeElement;
      if (this.stuck) element.scrollTop = element.scrollHeight;
    });
  }

  protected onScroll(): void {
    const element = this.terminal().nativeElement;
    this.stuck = element.scrollTop + element.clientHeight >= element.scrollHeight - STICK_DISTANCE;
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected submit(): void {
    const text = this.draft().trim();
    if (!text || !this.canSend()) return;
    this.send.emit(text);
    this.draft.set('');
  }
}
