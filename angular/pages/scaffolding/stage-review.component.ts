import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal, untracked } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { MarkdownComponent } from '@components/chats/markdown.component';
import { IconComponent } from '@components/icon/icon.component';
import { StageDocument, StageView } from '@features/projects/scaffolding.model';
import { ScaffoldingService } from '@features/projects/scaffolding.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The document of a stage: its latest version, Approve, and a change request sent to the stage's agent. */
@Component({
  selector: 'pc-stage-review',
  imports: [ButtonComponent, IconComponent, MarkdownComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel sc-review', 'data-testid': 'sc-review' },
  template: `
    <div class="panel-head">
      <h4 class="grow">{{ 'sc.rv.title' | t }}</h4>
      @if (document(); as doc) {
        <span class="tag mono" data-testid="sc-review-version">v{{ doc.version }}</span>
      }
      @if (stage().approved) {
        <span class="tag is-success" data-testid="sc-review-approved"><pc-icon name="check" [size]="12" />{{ 'sc.rv.approved' | t }}</span>
      }
    </div>
    @if (document(); as doc) {
      <div class="sc-doc" data-testid="sc-review-doc">
        <div class="sc-doc-path mono text-xs text-subtle">{{ doc.path }}</div>
        <pc-markdown [source]="doc.content" />
      </div>
      @if (changesOpen()) {
        <div class="sc-changes">
          <textarea rows="3" data-testid="sc-review-changes-text" [placeholder]="'sc.rv.changes.ph' | t" [value]="changes()" (input)="changes.set(text($event))"></textarea>
          <div class="sc-changes-acts">
            <button pcButton variant="ghost" size="sm" type="button" (click)="changesOpen.set(false)">{{ 'common.cancel' | t }}</button>
            <button pcButton variant="primary" size="sm" type="button" data-testid="sc-review-changes-send" [disabled]="!changes().trim() || busy()" (click)="sendChanges()">
              <pc-icon name="send" />{{ 'sc.rv.changes.send' | t }}
            </button>
          </div>
        </div>
      } @else {
        <div class="sc-review-acts">
          <button pcButton size="sm" type="button" data-testid="sc-review-changes" [disabled]="busy()" (click)="changesOpen.set(true)">
            <pc-icon name="message-square" />{{ 'sc.rv.changes' | t }}
          </button>
          @if (!stage().approved) {
            <button pcButton variant="primary" size="sm" type="button" data-testid="sc-review-approve" [disabled]="busy()" (click)="approve.emit()">
              <pc-icon name="check" />{{ 'sc.rv.approve' | t }}
            </button>
          }
        </div>
      }
    } @else {
      <div class="sc-doc-none text-sm text-subtle">{{ 'sc.rv.none' | t }}</div>
    }
  `,
})
export class StageReviewComponent {
  private readonly service = inject(ScaffoldingService);

  readonly projectId = input.required<string>();
  readonly stage = input.required<StageView>();
  readonly busy = input(false);

  readonly approve = output<void>();
  readonly requestChanges = output<string>();

  protected readonly document = signal<StageDocument | null>(null);
  protected readonly changesOpen = signal(false);
  protected readonly changes = signal('');

  constructor() {
    effect(() => {
      const id = this.projectId();
      const stage = this.stage();
      untracked(() => void this.load(id, stage));
    });
  }

  protected text(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  protected sendChanges(): void {
    const text = this.changes().trim();
    if (!text) return;
    this.requestChanges.emit(text);
    this.changes.set('');
    this.changesOpen.set(false);
  }

  private async load(id: string, stage: StageView): Promise<void> {
    if (!stage.document) {
      this.document.set(null);
      return;
    }
    try {
      this.document.set(await this.service.document(id, stage.id));
    } catch (error) {
      console.error(`Could not read the ${stage.id} document`, error);
      this.document.set(null);
    }
  }
}
