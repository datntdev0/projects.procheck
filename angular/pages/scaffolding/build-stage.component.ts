import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal, untracked } from '@angular/core';

import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import { ToastService } from '@components/toast/toast.service';
import type { AskAnswer } from '@features/asks/asks.model';
import { MASTER, RunAgent, isLiveState } from '@features/projects/build.model';
import { BuildService } from '@features/projects/build.service';
import type { PlanView, ScaffoldingView, StageView } from '@features/projects/scaffolding.model';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { RunAgentComponent } from './run-agent.component';
import { reportStageError } from './stage-errors';

const PLAN_EVENTS = new Set(['commit', 'tick', 'dod', 'run']);

function keptSelection(names: string, previous: string | null | undefined): string | null {
  return previous && names.split('|').includes(previous) ? previous : null;
}

interface StageWords {
  ready: TranslationKey;
  start: TranslationKey;
  finish: TranslationKey;
}

const BUILD_WORDS: StageWords = { ready: 'sc.bd.ready', start: 'sc.bd.start', finish: 'sc.bd.finish' };
const VERIFY_WORDS: StageWords = { ready: 'sc.vf.ready', start: 'sc.vf.start', finish: 'sc.vf.finish' };

/**
 * A stage run by the orchestrator (Build, Verify): starts the run on the approved plan, then shows its
 * tasks or definition of done, its agents and the requests that wait for the user. The user steers
 * any agent or the whole run from here, resumes an interrupted run and finishes the stage.
 */
@Component({
  selector: 'pc-build-stage',
  imports: [ButtonComponent, IconComponent, RunAgentComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-stage bd-stage' },
  template: `
    @if (!stage().session) {
      <div class="panel bd-ready" data-testid="build-ready">
        <p class="text-sm">{{ words().ready | t: { tasks: tasks().length, rows: dod().length } }}</p>
        <button pcButton variant="primary" type="button" data-testid="build-start" [disabled]="busy() || !plan()" (click)="start()">
          <pc-icon name="play" />{{ words().start | t }}
        </button>
      </div>
    } @else if (snapshot(); as run) {
      <div class="bd-head">
        <span class="bd-status" [attr.data-status]="run.record.status" data-testid="build-status">{{ 'sc.bd.status.' + run.record.status | t }}</span>
        @if (run.asks.length) {
          <span class="bd-needs" data-testid="build-needs">{{ 'sc.bd.needs.count' | t: { count: run.asks.length } }}</span>
        }
        <span class="grow"></span>
        @if (resumable()) {
          <button pcButton size="sm" type="button" data-testid="build-resume" [disabled]="busy()" (click)="resume()">
            <pc-icon name="rotate-ccw" />{{ 'sc.bd.resumeRun' | t }}
          </button>
        }
        @if (finishable()) {
          <button pcButton variant="primary" size="sm" type="button" data-testid="build-finish" [disabled]="busy()" (click)="finish()">
            <pc-icon name="check" />{{ words().finish | t }}
          </button>
        }
        @if (run.live) {
          <button pcButton size="sm" type="button" data-testid="build-pause" (click)="togglePause(run.record.id, !run.record.pauseAfterTask)">
            <pc-icon [name]="run.record.pauseAfterTask ? 'play' : 'pause'" />{{ (run.record.pauseAfterTask ? 'sc.bd.resume' : 'sc.bd.pause') | t }}
          </button>
          <button pcButton variant="ghost" size="sm" type="button" data-testid="build-stop" (click)="stop(run.record.id)">
            <pc-icon name="square" />{{ 'sc.bd.stop' | t }}
          </button>
        }
      </div>
      <div class="bd-cols">
        <div class="panel bd-tasks">
          @if (stage().id === 'verify') {
            <div class="panel-head"><h4>{{ 'sc.vf.dod' | t }}</h4></div>
            <ol class="bd-task-list">
              @for (row of dod(); track $index) {
                <li class="bd-task" [attr.data-state]="row.result ?? 'pending'" data-testid="verify-row">
                  <span class="bd-task-id">{{ $index + 1 }}</span>
                  <div class="grow">
                    <div class="text-sm">{{ row.criterion }}</div>
                    <code class="text-xs">{{ row.how }}</code>
                    @if (row.evidence) {
                      <pre class="bd-ev-text" data-testid="verify-row-evidence">{{ row.evidence }}</pre>
                    }
                  </div>
                  <span class="text-xs" data-testid="verify-row-result">{{ 'sc.vf.result.' + (row.result ?? 'pending') | t }}</span>
                </li>
              }
            </ol>
          } @else {
            <div class="panel-head"><h4>{{ 'sc.bd.tasks' | t }}</h4></div>
            <ol class="bd-task-list">
              @for (task of tasks(); track task.id) {
                <li class="bd-task" [attr.data-state]="task.state" data-testid="build-task">
                  <span class="bd-task-id">{{ task.id }}</span>
                  <div class="grow">
                    <div class="text-sm">{{ task.summary || task.commit }}</div>
                    <code class="text-xs">{{ task.commit }}</code>
                  </div>
                  <span class="text-xs" data-testid="build-task-state">{{ 'sc.bd.task.' + task.state | t }}</span>
                  @if (task.sha) {
                    <code class="text-xs" data-testid="build-task-sha">{{ task.sha }}</code>
                  }
                </li>
              }
            </ol>
          }
        </div>
        <div class="bd-agents">
          <div class="bd-grid" role="listbox" [attr.aria-label]="'sc.bd.agents' | t">
            @for (agent of run.record.agents; track agent.name) {
              <button
                type="button"
                role="option"
                class="bd-card"
                data-testid="build-agent"
                [attr.data-name]="agent.name"
                [attr.data-state]="agent.state"
                [attr.aria-selected]="agent.name === selected()"
                (click)="selected.set(agent.name)"
              >
                <span class="bd-card-name">
                  <pc-icon [name]="agent.name === master ? 'workflow' : 'bot'" [size]="14" />{{ agent.name }}
                </span>
                <span class="bd-state" [attr.data-state]="agent.state">{{ 'sc.bd.state.' + agent.state | t }}</span>
                @if (asking(agent)) {
                  <span class="bd-needs" data-testid="build-agent-needs">{{ 'sc.bd.needs' | t }}</span>
                }
                <span class="bd-card-owns text-xs text-subtle">{{ agent.owns.join(', ') || agent.role }}</span>
              </button>
            }
          </div>
          @if (selectedAgent(); as agent) {
            <pc-run-agent
              [agent]="agent"
              [events]="run.events"
              [ask]="askOf(agent.name)"
              [live]="run.live"
              (answered)="answer(run.record.id, agent.name, $event)"
              (send)="prompt(run.record.id, agent.name, $event)"
              (interrupt)="interrupt(run.record.id, agent.name)"
            />
          }
        </div>
      </div>
    }
  `,
})
export class BuildStageComponent {
  private readonly service = inject(BuildService);
  private readonly toast = inject(ToastService);
  private readonly i18n = inject(I18nService);

  readonly projectId = input.required<string>();
  readonly stage = input.required<StageView>();
  readonly plan = input<PlanView | null>(null);
  readonly changed = output<void>();
  readonly viewChange = output<ScaffoldingView>();

  protected readonly master = MASTER;
  protected readonly busy = signal(false);
  protected readonly snapshot = computed(() => {
    const run = this.stage().session;
    return run ? (this.service.snapshots()[run] ?? null) : null;
  });
  protected readonly tasks = computed(() => this.plan()?.plan.tasks ?? []);
  protected readonly dod = computed(() => this.plan()?.plan.dod ?? []);
  protected readonly words = computed(() => (this.stage().id === 'verify' ? VERIFY_WORDS : BUILD_WORDS));
  protected readonly complete = computed(() =>
    this.stage().id === 'verify' ? this.dod().length > 0 && this.dod().every((row) => row.result === 'pass') : this.tasks().length > 0 && this.tasks().every((task) => task.state === 'done'),
  );
  protected readonly finishable = computed(() => this.complete() && this.stage().status !== 'approved');
  protected readonly resumable = computed(() => {
    const run = this.snapshot();
    return !!run && !run.live && (run.record.status === 'interrupted' || run.record.status === 'stopped') && this.stage().status !== 'approved';
  });
  private readonly agentNames = computed(() => (this.snapshot()?.record.agents ?? []).map((a) => a.name).join('|'));
  private readonly fallbackAgent = computed(() => this.snapshot()?.asks[0]?.agent ?? this.snapshot()?.record.agents.at(-1)?.name ?? null);
  protected readonly selected = linkedSignal<{ names: string; fallback: string | null }, string | null>({
    source: () => ({ names: this.agentNames(), fallback: this.fallbackAgent() }),
    computation: (source, previous) => keptSelection(source.names, previous?.value) ?? source.fallback,
    equal: (a, b) => a === b,
  });
  protected readonly selectedAgent = computed(() => this.snapshot()?.record.agents.find((a) => a.name === this.selected()) ?? null);
  private readonly planEvents = computed(() => this.snapshot()?.events.filter((e) => PLAN_EVENTS.has(e.type)).length ?? 0);
  private seenPlanEvents = -1;

  constructor() {
    effect(() => {
      const id = this.projectId();
      const run = this.stage().session;
      if (run) untracked(() => void this.load(id, run));
    });
    effect(() => {
      const count = this.planEvents();
      if (this.seenPlanEvents >= 0 && count > this.seenPlanEvents) untracked(() => this.changed.emit());
      this.seenPlanEvents = count;
    });
  }

  protected asking(agent: RunAgent): boolean {
    return isLiveState(agent.state) && !!this.askOf(agent.name);
  }

  protected askOf(agent: string) {
    return this.snapshot()?.asks.find((a) => a.agent === agent)?.ask ?? null;
  }

  protected async start(): Promise<void> {
    await this.run(this.service.start(this.projectId(), this.stage().id), 'sc.toast.build');
  }

  protected async resume(): Promise<void> {
    await this.run(this.service.resume(this.projectId(), this.stage().id), 'sc.toast.resumed');
  }

  protected async finish(): Promise<void> {
    this.busy.set(true);
    try {
      this.viewChange.emit(await this.service.finish(this.projectId(), this.stage().id));
    } catch (error) {
      this.report('sc.err.finish', error);
    } finally {
      this.busy.set(false);
    }
  }

  private async run(action: Promise<string>, done: TranslationKey): Promise<void> {
    this.busy.set(true);
    try {
      const run = await action;
      this.toast.show(this.i18n.t(done), { icon: 'play' });
      await this.load(this.projectId(), run);
      this.changed.emit();
    } catch (error) {
      this.report('sc.err.build', error);
    } finally {
      this.busy.set(false);
    }
  }

  protected answer(run: string, agent: string, answered: { askId: string; answer: AskAnswer }): void {
    void this.act(this.service.answer(run, agent, answered.askId, answered.answer));
  }

  protected prompt(run: string, agent: string, text: string): void {
    void this.act(this.service.prompt(run, agent, text));
  }

  protected interrupt(run: string, agent: string): void {
    void this.act(this.service.interrupt(run, agent));
  }

  protected togglePause(run: string, pause: boolean): void {
    void this.act(this.service.pause(run, pause));
  }

  protected stop(run: string): void {
    void this.act(this.service.stop(run));
  }

  private async load(id: string, run: string): Promise<void> {
    try {
      await this.service.load(id, run);
    } catch (error) {
      this.report('sc.err.run', error);
    }
  }

  private async act(action: Promise<unknown>): Promise<void> {
    try {
      await action;
    } catch (error) {
      this.report('sc.err.action', error);
    }
  }

  private report(key: TranslationKey, error: unknown): void {
    reportStageError(this.toast, this.i18n, key, error);
  }
}
