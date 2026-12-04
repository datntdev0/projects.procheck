import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { IconComponent } from '@components/icon/icon.component';
import type { PlanTask } from '@features/projects/scaffolding.model';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

/** The plan's tasks beside the run (`taskListHTML` in _proto/scaffolding/screens/scaffolding.js): done, running or still to do. */
@Component({
  selector: 'pc-task-list',
  imports: [IconComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
  template: `
    <div class="ph">
      <h4>{{ 'sc.bd.tasks' | t }}</h4>
      <span class="text-xs text-subtle">{{ done() }}/{{ tasks().length }}</span>
    </div>
    @for (task of tasks(); track task.id) {
      <div class="tl-row" [class]="'is-' + task.state" data-testid="build-task" [attr.data-state]="task.state">
        @switch (task.state) {
          @case ('done') { <pc-icon name="circle-check" [size]="16" /> }
          @case ('running') { <span class="spinner"></span> }
          @default { <pc-icon name="circle-dashed" [size]="16" /> }
        }
        <div class="grow">
          <b>{{ 'sc.bd.task' | t: { n: task.id } }}</b>
          <code>{{ task.commit }}</code>
          <small>
            {{ 'sc.bd.subagents' | t: { count: task.subtasks.length } }}
            @if (task.sha) {
              · <span class="sha" data-testid="build-task-sha">{{ task.sha }}</span>
            }
          </small>
        </div>
      </div>
    }
  `,
})
export class TaskListComponent {
  readonly tasks = input.required<PlanTask[]>();

  protected readonly done = computed(() => this.tasks().filter((task) => task.state === 'done').length);
}
