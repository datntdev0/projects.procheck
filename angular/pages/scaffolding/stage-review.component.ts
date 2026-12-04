import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';

import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { MarkdownComponent } from '@components/chats/markdown.component';
import { IconComponent } from '@components/icon/icon.component';
import { DesignDirectory, ScaffoldingDesign, StageDocument, StageView } from '@features/projects/scaffolding.model';
import { ScaffoldingService } from '@features/projects/scaffolding.service';
import { formatDate } from '@shared/format/date';
import { I18nService } from '@shared/i18n/i18n.service';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { codebaseTree } from './codebase-tree';

function svgUrl(svg: string | null): string | null {
  return svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : null;
}

/**
 * The document of a stage under review (`docHTML` in _proto/scaffolding/screens/scaffolding.js). The
 * Design stage's structured `design.json` is shown as context, services, the component diagram the agent
 * drew (as an image, so nothing in it runs), codebase tree and constraints;
 * without it the document is shown as written.
 */
@Component({
  selector: 'pc-stage-review',
  imports: [BadgeComponent, ButtonComponent, IconComponent, MarkdownComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card sc-review', 'data-testid': 'sc-review' },
  template: `
    <div class="ph">
      <pc-icon name="network" [size]="16" class="text-subtle" />
      <h4>{{ fileName() }}</h4>
      @if (stage().approved) {
        <pc-badge tone="success" data-testid="sc-review-approved">{{ 'sc.ver.approved' | t }}</pc-badge>
      } @else {
        <pc-badge tone="warning">{{ 'sc.ver.draft' | t }}</pc-badge>
      }
      @if (document(); as doc) {
        <span class="text-xs text-subtle" data-testid="sc-review-version">v{{ shownVersion() }}@if (language(); as lang) { · {{ 'sc.rv.lang' | t }}: {{ lang.toUpperCase() }}}</span>
      }
      @if (document()) {
        <div class="acts">
          <button pcButton variant="ghost" size="sm" type="button" data-testid="sc-review-open" (click)="open.emit()"><pc-icon name="arrow-up-right" />{{ 'sc.rv.open' | t }}</button>
          @if (!stage().approved) {
            <button pcButton variant="primary" size="sm" type="button" data-testid="sc-review-approve" [disabled]="busy()" (click)="approve.emit()">
              <pc-icon name="check" />{{ 'sc.rv.approve' | t }}
            </button>
          }
        </div>
      }
    </div>
    @if (document(); as doc) {
      @if (design(); as structured) {
        <div data-testid="sc-review-doc">
          @if (structured.context) {
            <div class="ps">
              <h5>{{ 'sc.ds.context' | t }}</h5>
              <p class="text-sm sc-context">{{ structured.context }}</p>
            </div>
          }
          @if (structured.services.length) {
            <div class="ps">
              <h5>{{ 'sc.ds.services' | t }}</h5>
              <div class="table-wrap">
                <table class="table svc-table" data-testid="sc-design-services">
                  <thead>
                    <tr>
                      <th style="width: 44px">#</th>
                      <th style="width: 200px">Catalog</th>
                      <th>{{ 'sc.dod.description' | t }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (service of structured.services; track $index) {
                      <tr>
                        <td class="n">{{ $index + 1 }}</td>
                        <td class="cat">{{ service.catalog }}</td>
                        <td>
                          {{ service.description }}
                          <span class="meta"><code>{{ service.service }}</code>{{ service.tech ? ' · ' + service.tech : '' }}</span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }
          @if (diagramUrl(); as url) {
            <div class="ps" data-testid="sc-design-diagram">
              <h5>{{ 'sc.ds.diagram' | t }}</h5>
              <div class="diagram"><img [src]="url" [alt]="'sc.ds.diagram' | t" /></div>
            </div>
          }
          @if (tree().length > 1) {
            <div class="ps">
              <h5>{{ 'sc.ds.codebase' | t }}</h5>
              <pre class="code cb-tree" data-testid="sc-design-codebase">@for (line of tree(); track $index) {<span class="ln">{{ line.label }}@if (line.directory; as directory) {<span>{{ line.padding }}</span><span class="cm"># {{ comment(directory) }}</span>}</span>}</pre>
            </div>
          }
          @if (structured.constraints.length) {
            <div class="ps">
              <h5>{{ 'sc.ds.constraints' | t }}</h5>
              <ul class="bul">
                @for (constraint of structured.constraints; track $index) {
                  <li>{{ constraint }}</li>
                }
              </ul>
            </div>
          }
        </div>
      } @else {
        <div class="ps sc-doc" data-testid="sc-review-doc">
          <pc-markdown [source]="doc.content" />
        </div>
      }
      <div class="ps" data-testid="sc-review-history">
        <h5>{{ 'sc.rv.history' | t }}</h5>
        <div class="hist">
          <span class="v">v{{ shownVersion() }}</span>
          <div class="grow">{{ (stage().approved ? 'sc.rv.st.approved' : 'sc.rv.st.draft') | t }} · {{ historyDate() }}</div>
        </div>
      </div>
    } @else {
      <div class="empty sc-doc-none"><span class="spinner"></span>{{ 'sc.rv.none' | t }}</div>
    }
  `,
})
export class StageReviewComponent {
  private readonly service = inject(ScaffoldingService);
  private readonly i18n = inject(I18nService);

  readonly projectId = input.required<string>();
  readonly stage = input.required<StageView>();
  readonly design = input<ScaffoldingDesign | null>(null);
  readonly diagram = input<string | null>(null);
  readonly busy = input(false);

  readonly language = input<string | null>(null);

  readonly approve = output<void>();
  readonly open = output<void>();

  protected readonly document = signal<StageDocument | null>(null);
  protected readonly fileName = computed(() => (this.document()?.path ?? this.stage().document ?? '').split(/[\\/]/).pop() ?? '');
  protected readonly shownVersion = computed(() => Math.max(1, this.document()?.version ?? 0));
  protected readonly historyDate = computed(() => formatDate(this.stage().approved?.at ?? this.document()?.modifiedAt, this.i18n.lang()));
  protected readonly diagramUrl = computed(() => svgUrl(this.diagram()));
  protected readonly tree = computed(() => codebaseTree(this.design()?.codebase ?? []));

  constructor() {
    effect(() => {
      const id = this.projectId();
      const stage = this.stage();
      untracked(() => void this.load(id, stage));
    });
  }

  protected comment(directory: DesignDirectory): string {
    const state = directory.state ? this.i18n.t(`sc.ds.state.${directory.state}`) : '';
    return [directory.description, directory.stack, state].filter(Boolean).join(' · ');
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
