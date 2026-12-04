import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconComponent } from '@components/icon/icon.component';
import type { DesignDecision } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The decisions the user made for the design (`decisionsHTML` in _proto/scaffolding/screens/scaffolding.js), from `design.json`. */
@Component({
  selector: 'pc-decisions-made',
  imports: [IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', 'data-testid': 'sc-decisions-made' },
  template: `
    <div class="ph">
      <pc-icon name="list-checks" [size]="16" class="text-subtle" />
      <h4>{{ 'sc.ds.decisions' | t }}</h4>
      <span class="text-xs text-subtle">{{ decisions().length }}</span>
    </div>
    <ul class="dec-list">
      @for (decision of decisions(); track $index) {
        <li class="dec-item">
          <div class="dec-top">
            <span class="q">{{ decision.question }}</span>
            <span class="r">{{ 'sc.ds.round' | t: { n: decision.round } }}</span>
          </div>
          <div class="dec-pick">
            {{ decision.chosen }}
            @if (decision.recommended) {
              <small>{{ 'sc.ds.recommended' | t }}</small>
            }
          </div>
          @if (decision.notChosen.length) {
            <div class="dec-alt">{{ 'sc.ds.notChosen' | t }}: {{ decision.notChosen.join(' · ') }}</div>
          }
        </li>
      }
    </ul>
  `,
})
export class DecisionsMadeComponent {
  readonly decisions = input.required<DesignDecision[]>();
}
