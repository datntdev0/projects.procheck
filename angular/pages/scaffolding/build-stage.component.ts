import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';

import { QuestionCardComponent } from '@components/asks/question-card.component';
import { BadgeComponent, BadgeTone } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import { ToastService } from '@components/toast/toast.service';
import { AGENT_NAMES } from '@features/agents/agents.service';
import type { Answers, PermissionDecision, Question } from '@features/asks/asks.model';
import { MASTER, PendingAsk, RunAgent, RunSnapshot, RunStatus } from '@features/projects/build.model';
import { BuildService } from '@features/projects/build.service';
import type { ScaffoldingView, StageView } from '@features/projects/scaffolding.model';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { AgentPaneComponent, PanePermission } from './agent-pane.component';
import { PaneStatus, RoleLabel, agentElapsed, agentEvents, isLead, paneStatus, roleLabel } from './agent-panes';
import { TerminalLine, terminalLines } from './build-events';
import { DodTableComponent } from './dod-table.component';
import { HandoffComponent } from './handoff.component';
import { STAGE_ICON } from './scaffolding-stages';
import { reportStageError } from './stage-errors';
import { TaskListComponent } from './task-list.component';

const PLAN_EVENTS = new Set(['commit', 'tick', 'dod', 'run']);
const CLOCK_MS = 1000;
const WORKTREE_MARK = '.procheck';
const BUSY_STATUSES = new Set<PaneStatus>(['working', 'blocked']);

const STATUS_TONE: Record<RunStatus, BadgeTone> = {
  running: 'brand',
  paused: 'warning',
  interrupted: 'warning',
  stopped: 'danger',
  done: 'success',
};

interface StageWords {
  ready: TranslationKey;
  start: TranslationKey;
}

const BUILD_WORDS: StageWords = { ready: 'sc.bd.ready', start: 'sc.bd.start' };
const VERIFY_WORDS: StageWords = { ready: 'sc.vf.ready', start: 'sc.vf.start' };

interface Headline {
  key: TranslationKey;
  params: Record<string, string | number>;
}

function headline(key: TranslationKey, params: Record<string, string | number> = {}): Headline {
  return { key, params };
}

interface Pane {
  agent: RunAgent;
  status: PaneStatus;
  role: RoleLabel;
  wide: boolean;
  lines: TerminalLine[];
  permission: PanePermission | null;
  question: { id: string; questions: Question[] } | null;
}

function paneOf(run: RunSnapshot, agent: RunAgent, ask: PendingAsk | null): Pane {
  const kind = ask?.kind ?? null;
  return {
    agent,
    status: paneStatus(agent, run.live, !!ask),
    role: roleLabel(agent),
    wide: isLead(agent),
    lines: agentEvents(run, agent.name).flatMap(terminalLines),
    permission: kind?.type === 'permission' ? { tool: kind.tool, target: kind.target } : null,
    question: ask && kind?.type === 'question' ? { id: ask.id, questions: kind.questions } : null,
  };
}

function relativeWorktree(path: string): string {
  const at = path.indexOf(WORKTREE_MARK);
  return at < 0 ? path : path.slice(at);
}

/**
 * A stage run by the orchestrator (Build, Verify), as `renderBuild` and `renderVerify` in
 * _proto/scaffolding/screens/scaffolding.js: the plan's tasks or its definition of done, the run bar,
 * and one terminal pane per agent where the user answers requests and steers the agent.
 */
@Component({
  selector: 'pc-build-stage',
  imports: [AgentPaneComponent, BadgeComponent, QuestionCardComponent, ButtonComponent, DodTableComponent, HandoffComponent, IconComponent, NgTemplateOutlet, TaskListComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-stage bd-stage' },
  template: `
    @if (!stage().session) {
      <section class="card stage-note" data-testid="build-ready">
        <div class="ph">
          <pc-icon [name]="stageIcon[stage().id]" [size]="16" class="text-subtle" />
          <h4>{{ 'sc.stage.' + stage().id | t }}</h4>
          <pc-badge tone="outline">{{ 'sc.as.not_started' | t }}</pc-badge>
          <div class="acts">
            <button pcButton variant="ai-primary" size="sm" type="button" data-testid="build-start" [disabled]="busy() || !plan()" (click)="start()">
              <pc-icon name="sparkles" />{{ words().start | t }}
            </button>
          </div>
        </div>
        <div class="ps"><p class="text-sm" style="margin: 0">{{ words().ready | t: { tasks: tasks().length, rows: dod().length } }}</p></div>
      </section>
      @if (verifying()) {
        <section class="section"><pc-dod-table [rows]="dod()" /></section>
        <pc-handoff [projectId]="projectId()" [view]="view()" [busy]="busy()" (finish)="finish()" />
      } @else {
        <pc-task-list [tasks]="tasks()" />
      }
    } @else if (snapshot(); as run) {
      @if (verifying()) {
        @if (stage().status !== 'approved') {
          <ng-container [ngTemplateOutlet]="runbar" />
        }
        <ng-container [ngTemplateOutlet]="paneGrid" />
        <section class="section"><pc-dod-table [rows]="dod()" /></section>
        <pc-handoff [projectId]="projectId()" [view]="view()" [busy]="busy()" (finish)="finish()" />
      } @else {
        <div class="build">
          <pc-task-list [tasks]="tasks()" />
          <div class="build-main">
            <ng-container [ngTemplateOutlet]="runbar" />
            <ng-container [ngTemplateOutlet]="paneGrid" />
          </div>
        </div>
      }
    }

    <ng-template #runbar>
      @if (snapshot(); as run) {
      <div class="runbar" data-testid="build-runbar">
        <pc-badge [tone]="statusTone[run.record.status]" data-testid="build-status">{{ 'sc.bd.status.' + run.record.status | t }}</pc-badge>
        <div class="grow">
          <b>{{ headline().key | t: headline().params }}</b>
          <div class="sub">{{ 'sc.bd.worktree' | t }} <span class="mono">{{ worktree() }}</span>@if (view().target; as target) { · <span class="mono">{{ target.branch }}</span>}</div>
        </div>
        <div class="progress"><span [style.width.%]="progress().percent"></span></div>
        <span class="text-xs text-subtle">{{ progress().done }}/{{ progress().total }}</span>
        @if (resumable()) {
          <button pcButton variant="primary" size="sm" type="button" data-testid="build-resume" [disabled]="busy()" (click)="resume()">
            <pc-icon name="rotate-ccw" />{{ 'sc.bd.resumeRun' | t }}
          </button>
        }
        @if (run.live && !verifying()) {
          <button pcButton [variant]="run.record.pauseAfterTask ? 'soft' : 'secondary'" size="sm" type="button" data-testid="build-pause" (click)="togglePause(run.record.id, !run.record.pauseAfterTask)">
            <pc-icon name="pause" />{{ (run.record.pauseAfterTask ? 'sc.bd.pausing' : 'sc.bd.pause') | t }}
          </button>
        }
        @if (finishable()) {
          <button pcButton variant="primary" size="sm" type="button" data-testid="build-finish" [disabled]="busy()" (click)="finish()">
            <pc-icon name="check" />{{ 'sc.bd.finish' | t }}
          </button>
        }
        @if (run.live) {
          <div class="msg-master">
            <input class="input" data-testid="build-master-input" [placeholder]="'sc.bd.master.ph' | t" [value]="masterDraft()" (input)="masterDraft.set(text($event))" (keydown.enter)="messageMaster(run.record.id)" />
            <button pcButton size="sm" [iconOnly]="true" type="button" [attr.aria-label]="'sc.ses.send' | t" [disabled]="!masterDraft().trim()" (click)="messageMaster(run.record.id)">
              <pc-icon name="send" [size]="14" />
            </button>
          </div>
        }
      </div>
      }
    </ng-template>

    <ng-template #paneGrid>
      @if (snapshot(); as run) {
      <div class="panes" [class.is-focus]="!!focused()" [attr.aria-label]="'sc.bd.agents' | t">
        @for (pane of shownPanes(); track pane.agent.name) {
          <pc-agent-pane
            testid="build-agent"
            [name]="pane.agent.name"
            [role]="pane.role"
            [kind]="kind()"
            [model]="pane.agent.model"
            [status]="pane.status"
            [elapsed]="elapsedOf(run, pane.agent)"
            [lines]="pane.lines"
            [owns]="pane.agent.owns"
            [permission]="pane.permission"
            [live]="run.live && pane.status !== 'done' && pane.status !== 'stopped'"
            [stoppable]="pane.agent.name === master"
            [wide]="pane.wide"
            [focused]="focused() === pane.agent.name"
            (focus)="toggleFocus(pane.agent.name)"
            (decide)="decide(run.record.id, pane.agent.name, $event)"
            (send)="prompt(run.record.id, pane.agent.name, $event)"
            (interrupt)="interrupt(run.record.id, pane.agent.name)"
            (stop)="stop(run.record.id)"
          >
            @if (pane.question; as asked) {
              <div class="ask" data-testid="build-agent-ask">
                <pc-question-card [questions]="asked.questions" status="pending" (answered)="reply(run.record.id, pane.agent.name, asked.id, $event)" />
              </div>
            }
          </pc-agent-pane>
        }
      </div>
      }
    </ng-template>
  `,
})
export class BuildStageComponent {
  private readonly service = inject(BuildService);
  private readonly toast = inject(ToastService);
  private readonly i18n = inject(I18nService);

  readonly projectId = input.required<string>();
  readonly stage = input.required<StageView>();
  readonly view = input.required<ScaffoldingView>();
  readonly changed = output<void>();
  readonly viewChange = output<ScaffoldingView>();

  protected readonly master = MASTER;
  protected readonly stageIcon = STAGE_ICON;
  protected readonly statusTone = STATUS_TONE;
  protected readonly busy = signal(false);
  protected readonly focused = signal<string | null>(null);
  protected readonly masterDraft = signal('');
  private readonly now = signal(Date.now());

  protected readonly plan = computed(() => this.view().plan);
  protected readonly tasks = computed(() => this.plan()?.plan.tasks ?? []);
  protected readonly dod = computed(() => this.plan()?.plan.dod ?? []);
  protected readonly verifying = computed(() => this.stage().id === 'verify');
  protected readonly words = computed(() => (this.verifying() ? VERIFY_WORDS : BUILD_WORDS));
  protected readonly kind = computed(() => AGENT_NAMES[this.view().agent ?? 'claude']);
  protected readonly snapshot = computed(() => {
    const run = this.stage().session;
    return run ? (this.service.snapshots()[run] ?? null) : null;
  });
  protected readonly worktree = computed(() => relativeWorktree(this.snapshot()?.record.worktree ?? ''));

  protected readonly panes = computed<Pane[]>(() => {
    const run = this.snapshot();
    if (!run) return [];
    return run.record.agents.map((agent) => paneOf(run, agent, this.askOf(agent.name)));
  });
  protected readonly shownPanes = computed(() => {
    const focus = this.focused();
    const shown = this.panes().filter((pane) => !focus || pane.agent.name === focus);
    return shown.length ? shown : this.panes();
  });
  private readonly workingSubagents = computed(() => this.panes().filter((pane) => pane.agent.name !== MASTER && BUSY_STATUSES.has(pane.status)).length);

  protected readonly progress = computed(() => {
    const done = this.verifying() ? this.dod().filter((row) => row.result === 'pass').length : this.tasks().filter((task) => task.state === 'done').length;
    const total = this.verifying() ? this.dod().length : this.tasks().length;
    return { done, total, percent: total ? (done / total) * 100 : 0 };
  });

  protected readonly headline = computed<Headline>(() => {
    const run = this.snapshot();
    const { done, total } = this.progress();
    const count = this.workingSubagents();
    if (this.verifying()) return run?.live ? headline('sc.vf.run.live', { count }) : headline('sc.vf.run.rows', { done, total });
    if (!run?.live) return headline('sc.bd.run.committed', { done, total });
    if (run.record.status === 'paused') return headline('sc.bd.run.paused', { done, total });
    const current = this.tasks().findIndex((task) => task.state === 'running');
    return current < 0 ? headline('sc.bd.run.starting') : headline('sc.bd.run.task', { n: current + 1, total, count });
  });

  protected readonly complete = computed(() =>
    this.verifying() ? this.dod().length > 0 && this.dod().every((row) => row.result === 'pass') : this.tasks().length > 0 && this.tasks().every((task) => task.state === 'done'),
  );
  protected readonly finishable = computed(() => !this.verifying() && this.complete() && this.stage().status !== 'approved');
  protected readonly resumable = computed(() => {
    const run = this.snapshot();
    return !!run && !run.live && (run.record.status === 'interrupted' || run.record.status === 'stopped') && this.stage().status !== 'approved';
  });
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
    effect((onCleanup) => {
      if (!this.snapshot()?.live) return;
      const timer = setInterval(() => this.now.set(Date.now()), CLOCK_MS);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected elapsedOf(run: RunSnapshot, agent: RunAgent): string {
    return agentElapsed(run, agent, this.now());
  }

  protected askOf(agent: string) {
    return this.snapshot()?.asks.find((a) => a.agent === agent)?.ask ?? null;
  }

  protected toggleFocus(agent: string): void {
    this.focused.update((current) => (current === agent ? null : agent));
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected messageMaster(run: string): void {
    const text = this.masterDraft().trim();
    if (!text) return;
    this.prompt(run, MASTER, text);
    this.masterDraft.set('');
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

  protected decide(run: string, agent: string, decision: PermissionDecision): void {
    const ask = this.askOf(agent);
    if (ask) void this.act(this.service.answer(run, agent, ask.id, { type: decision }));
  }

  protected reply(run: string, agent: string, askId: string, answers: Answers): void {
    void this.act(this.service.answer(run, agent, askId, { type: 'answers', answers }));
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
