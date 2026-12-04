import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import type { PlanIssue, ScaffoldingPlan } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { ChangeRequestComponent } from './change-request.component';
import { DodTableComponent } from './dod-table.component';

function issueArgs(issue: PlanIssue): Record<string, string | number> {
  const { code: _code, ...args } = issue;
  return args;
}

/**
 * The scaffolding plan under review (`planDocHTML` in _proto/scaffolding/screens/scaffolding.js): its
 * tasks with their parallel subtasks and owned paths, the definition of done and what is left out.
 */
@Component({
  selector: 'pc-plan-view',
  imports: [BadgeComponent, ButtonComponent, ChangeRequestComponent, DodTableComponent, IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-plan', 'data-testid': 'sc-plan' },
  template: `
    <section class="section">
      <div class="card" data-testid="sc-review">
        <div class="ph">
          <pc-icon name="list-tree" [size]="16" class="text-subtle" />
          <h4>scaffolding-plan.md</h4>
          <pc-badge [tone]="approved() ? 'success' : 'warning'">{{ (approved() ? 'sc.ver.approved' : 'sc.ver.draft') | t }}</pc-badge>
          <span class="text-xs text-subtle">{{ 'sc.pl.sub' | t }}</span>
          <div class="acts">
            <button pcButton variant="ghost" size="sm" type="button" data-testid="sc-review-open" (click)="open.emit()"><pc-icon name="arrow-up-right" />{{ 'sc.rv.open' | t }}</button>
            @if (!approved()) {
              <button pcButton size="sm" type="button" data-testid="sc-review-changes" [disabled]="busy()" (click)="changesOpen.set(!changesOpen())">
                <pc-icon name="message-square-diff" />{{ 'sc.rv.changes' | t }}
              </button>
              <button pcButton variant="primary" size="sm" type="button" data-testid="sc-review-approve" [disabled]="busy()" (click)="approve.emit()">
                <pc-icon name="check" />{{ 'sc.pl.approve' | t }}
              </button>
            }
          </div>
        </div>
        @if (changesOpen()) {
          <pc-change-request [busy]="busy()" (sent)="sendChanges($event)" (cancel)="changesOpen.set(false)" />
        }
        @if (issues().length) {
          <ul class="sc-plan-issues" data-testid="sc-plan-issues">
            @for (issue of issues(); track $index) {
              <li><pc-icon name="circle-alert" [size]="14" />{{ 'sc.pl.issue.' + issue.code | t: args(issue) }}</li>
            }
          </ul>
        }
        @for (task of plan().tasks; track task.id) {
          <div class="task" [class]="'is-' + task.state" [attr.data-testid]="'sc-plan-task-' + task.id">
            <div class="task-h">
              @switch (task.state) {
                @case ('done') { <pc-icon name="circle-check" [size]="16" /> }
                @case ('running') { <span class="spinner"></span> }
                @default { <pc-icon name="circle-dashed" [size]="16" /> }
              }
              <span class="tn">{{ 'sc.bd.task' | t: { n: task.id } }}</span>
              <code>{{ task.commit }}</code>
              @if (task.sha) {
                <span class="sha">{{ task.sha }}</span>
              }
            </div>
            @if (task.summary) {
              <p>{{ task.summary }}</p>
            }
            <div class="table-wrap">
              <table class="table">
                <thead>
                  <tr>
                    <th style="width: 64px">{{ 'sc.pl.subtask' | t }}</th>
                    <th>{{ 'sc.dod.description' | t }}</th>
                    <th>{{ 'sc.bd.owns' | t }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (sub of task.subtasks; track sub.id) {
                    <tr>
                      <td class="mono">{{ sub.id }}</td>
                      <td>{{ sub.summary }}</td>
                      <td>
                        <span class="chips">
                          @for (path of sub.owns; track path) {
                            <span class="own">{{ path }}</span>
                          }
                        </span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <div class="vfy"><b>{{ 'sc.pl.verify' | t }}</b><code>{{ task.verify }}</code></div>
          </div>
        }
      </div>
    </section>
    @if (plan().dod.length) {
      <section class="section">
        <div class="section-title">
          <div>
            <h3>{{ 'sc.pl.dod' | t }}</h3>
            <div class="sub">{{ 'sc.pl.dod.d' | t }}</div>
          </div>
        </div>
        <pc-dod-table [rows]="plan().dod" />
      </section>
    }
    @if (plan().outOfScope.length) {
      <section class="section">
        <div class="section-title"><h3>{{ 'sc.pl.out' | t }}</h3></div>
        <div class="card">
          <div class="ps">
            <ul class="bul">
              @for (item of plan().outOfScope; track $index) {
                <li>{{ item }}</li>
              }
            </ul>
          </div>
        </div>
      </section>
    }
  `,
})
export class PlanViewComponent {
  readonly plan = input.required<ScaffoldingPlan>();
  readonly issues = input<PlanIssue[]>([]);
  readonly approved = input(false);
  readonly busy = input(false);

  readonly approve = output<void>();
  readonly requestChanges = output<string>();
  readonly open = output<void>();

  protected readonly changesOpen = signal(false);

  protected args(issue: PlanIssue): Record<string, string | number> {
    return issueArgs(issue);
  }

  protected sendChanges(text: string): void {
    this.requestChanges.emit(text);
    this.changesOpen.set(false);
  }
}
