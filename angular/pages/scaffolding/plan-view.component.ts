import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconComponent } from '@components/icon/icon.component';
import type { PlanIssue, ScaffoldingPlan } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The structured plan: tasks with their subtasks, owned paths and verify command, the definition of done and what is left out. */
@Component({
  selector: 'pc-plan-view',
  imports: [IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-plan', 'data-testid': 'sc-plan' },
  template: `
    @if (issues().length) {
      <ul class="sc-plan-issues" data-testid="sc-plan-issues">
        @for (issue of issues(); track $index) {
          <li><pc-icon name="circle-alert" [size]="14" />{{ 'sc.pl.issue.' + issue.code | t: issueArgs(issue) }}</li>
        }
      </ul>
    }
    <ol class="sc-plan-tasks">
      @for (task of plan().tasks; track task.id) {
        <li [attr.data-testid]="'sc-plan-task-' + task.id" [class]="'is-' + task.state">
          <div class="sc-task-head">
            <span class="n">{{ task.id }}</span>
            <b class="grow">{{ task.summary || task.commit }}</b>
            @if (task.sha) {
              <code class="text-xs">{{ task.sha }}</code>
            }
            <span class="tag">{{ 'sc.pl.state.' + task.state | t }}</span>
          </div>
          <div class="sc-task-meta mono text-xs">{{ task.commit }} · <span class="text-subtle">verify:</span> {{ task.verify }}</div>
          <ul class="sc-subtasks">
            @for (sub of task.subtasks; track sub.id) {
              <li>
                <span class="mono text-xs text-subtle">{{ sub.id }}</span>
                <span class="grow">{{ sub.summary }}</span>
                <span class="mono text-xs owns">{{ sub.owns.join(', ') }}</span>
              </li>
            }
          </ul>
        </li>
      }
    </ol>
    @if (plan().dod.length) {
      <div class="sc-plan-h">{{ 'sc.pl.dod' | t }}</div>
      <ul class="sc-plan-dod">
        @for (item of plan().dod; track $index) {
          <li>
            <span class="grow">{{ item.criterion }}</span>
            <span class="mono text-xs text-subtle">{{ item.how }}</span>
          </li>
        }
      </ul>
    }
    @if (plan().outOfScope.length) {
      <div class="sc-plan-h">{{ 'sc.pl.out' | t }}</div>
      <ul class="sc-plan-out">
        @for (item of plan().outOfScope; track $index) {
          <li>{{ item }}</li>
        }
      </ul>
    }
  `,
})
export class PlanViewComponent {
  readonly plan = input.required<ScaffoldingPlan>();
  readonly issues = input<PlanIssue[]>([]);

  protected issueArgs(issue: PlanIssue): Record<string, string | number> {
    const { code: _code, ...args } = issue;
    return args;
  }
}
