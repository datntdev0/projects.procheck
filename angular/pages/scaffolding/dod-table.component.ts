import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconComponent } from '@components/icon/icon.component';
import type { DodItem } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The Definition of Done as a table (`dodTableHTML` in _proto/scaffolding/screens/scaffolding.js), with the result of each row once checked. */
@Component({
  selector: 'pc-dod-table',
  imports: [IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'table-wrap', 'data-testid': 'scaffolding-dod' },
  template: `
    <table class="table">
      <thead>
        <tr>
          <th style="width: 36px">#</th>
          <th>{{ 'sc.dod.criterion' | t }}</th>
          <th>{{ 'sc.dod.how' | t }}</th>
          <th style="width: 90px">{{ 'sc.dod.result' | t }}</th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track $index) {
          <tr data-testid="verify-row" [attr.data-result]="row.result ?? 'pending'">
            <td class="text-subtle">{{ $index + 1 }}</td>
            <td>{{ row.criterion }}</td>
            <td>
              <code>{{ row.how }}</code>
              @if (row.evidence) {
                <small class="dod-ev" data-testid="verify-row-evidence" [title]="row.evidence">{{ row.evidence }}</small>
              }
            </td>
            <td>
              @switch (row.result) {
                @case ('pass') {
                  <span class="res-pass" data-testid="verify-row-result"><pc-icon name="circle-check" [size]="14" />{{ 'sc.vf.result.pass' | t }}</span>
                }
                @case ('fail') {
                  <span class="res-fail" data-testid="verify-row-result"><pc-icon name="circle-x" [size]="14" />{{ 'sc.vf.result.fail' | t }}</span>
                }
                @default {
                  <span class="text-faint" data-testid="verify-row-result">—</span>
                }
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class DodTableComponent {
  readonly rows = input.required<DodItem[]>();
}
