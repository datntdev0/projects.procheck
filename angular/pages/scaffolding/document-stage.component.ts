import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';

import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonComponent } from '@components/button/button.component';
import { IconComponent } from '@components/icon/icon.component';
import { InputDirective } from '@components/form/input.directive';
import { ToastService } from '@components/toast/toast.service';
import { AGENT_NAMES } from '@features/agents/agents.service';
import type { Answers, PermissionDecision } from '@features/asks/asks.model';
import type { QuestionItem } from '@features/chats/chats.model';
import { ArtifactsService } from '@features/projects/artifacts.service';
import { BuildService } from '@features/projects/build.service';
import { InputCandidate, PlanView, ScaffoldingDesign, ScaffoldingTarget, ScaffoldingView, StageView, ToolCheck } from '@features/projects/scaffolding.model';
import { ScaffoldingService } from '@features/projects/scaffolding.service';
import type { AgentId } from '@features/settings/app-settings.model';
import type { SourceRecord } from '@features/sources/sources.model';
import { SourcesService } from '@features/sources/sources.service';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { AgentPaneComponent } from './agent-pane.component';
import { PaneStatus, formatElapsed, roleLabel } from './agent-panes';
import { DecisionsCardComponent } from './decisions-card.component';
import { DecisionsMadeComponent } from './decisions-made.component';
import { EnvironmentTableComponent, ToolConfirmation } from './environment-table.component';
import { defaultInputs } from './input-rows';
import { InputsUsedComponent } from './inputs-used.component';
import { PlanViewComponent } from './plan-view.component';
import { pendingPermission, sessionLines } from './session-lines';
import { reportStageError } from './stage-errors';
import { StageInputsComponent } from './stage-inputs.component';
import { StageReviewComponent } from './stage-review.component';
import { TargetSetupComponent } from './target-setup.component';

const CLOCK_MS = 1000;
const STAGE_AGENT: Record<string, string> = { design: 'architect', plan: 'master' };

/**
 * A stage whose agent writes one document (Design, Plan), as `renderDesign` and `renderPlan` in
 * _proto/scaffolding/screens/scaffolding.js: the agent works in a terminal pane, asks its decisions in
 * a card, and the user requests changes or approves. Every change of the phase comes back as a new view.
 */
@Component({
  selector: 'pc-document-stage',
  imports: [
    AgentPaneComponent,
    BadgeComponent,
    ButtonComponent,
    DecisionsCardComponent,
    DecisionsMadeComponent,
    EnvironmentTableComponent,
    InputDirective,
    IconComponent,
    InputsUsedComponent,
    PlanViewComponent,
    StageInputsComponent,
    StageReviewComponent,
    TargetSetupComponent,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-stage' },
  template: `
    @if (stage().status === 'setup') {
      @if (planning()) {
        <section class="card stage-note" data-testid="sc-plan-start">
          <div class="ph">
            <pc-icon name="list-tree" [size]="16" class="text-subtle" />
            <h4>{{ 'sc.pl.title' | t }}</h4>
            <pc-badge tone="outline">{{ 'sc.as.not_started' | t }}</pc-badge>
            <div class="acts">
              <button pcButton variant="ai-primary" size="sm" type="button" data-testid="sc-inputs-start" [disabled]="starting() || !target()" (click)="start([])">
                <pc-icon name="sparkles" />{{ 'sc.pl.start' | t }}
              </button>
            </div>
          </div>
          <div class="ps">
            <ol class="bul">
              <li>{{ 'sc.pl.step1' | t }}</li>
              <li>{{ 'sc.pl.step2' | t }}</li>
              <li>{{ 'sc.pl.step3' | t }}</li>
            </ol>
          </div>
        </section>
      } @else {
        <section class="card" data-testid="sc-design-start">
          <div class="ph">
            <pc-icon name="network" [size]="16" class="text-subtle" />
            <h4>{{ 'sc.ds.title' | t }}</h4>
            <pc-badge tone="outline">{{ 'sc.as.not_started' | t }}</pc-badge>
            <div class="acts">
              <button pcButton variant="ai-primary" type="button" data-testid="sc-inputs-start" [disabled]="starting() || !chosen().length" (click)="start(chosen(), notes())">
                <pc-icon name="sparkles" />{{ 'sc.ds.start' | t }}
              </button>
            </div>
          </div>
          <div class="cols2">
            <div class="ps">
              <h5>{{ 'sc.ds.how' | t }}</h5>
              <ol class="bul">
                <li>{{ 'sc.ds.step1' | t }}</li>
                <li>{{ 'sc.ds.step2' | t }}</li>
                <li>{{ 'sc.ds.step3' | t }}</li>
              </ol>
            </div>
            <div class="ps">
              <pc-stage-inputs [projectId]="projectId()" [candidates]="candidates()" [sources]="sources()" [busy]="starting()" [(selected)]="chosen" (uploaded)="refresh()" />
            </div>
          </div>
          <div class="ps sc-notes">
            <label for="sc-notes"><h5>{{ 'sc.ds.notes' | t }}</h5></label>
            <textarea
              pcInput
              id="sc-notes"
              rows="3"
              data-testid="sc-design-notes"
              [placeholder]="'sc.ds.notes.ph' | t"
              [disabled]="starting()"
              [value]="notes()"
              (input)="notes.set(textOf($event))"
            ></textarea>
          </div>
        </section>
      }
    } @else if (stage().session; as session) {
      @if (stage().status !== 'approved') {
        <pc-agent-pane
          class="stage-note"
          testid="sc-session"
          [class.is-tall]="expanded()"
          [name]="agentName()"
          [role]="role()"
          [detail]="'scaffolding-' + stage().id"
          [kind]="kind()"
          [model]="live()?.model ?? null"
          [status]="paneStatus()"
          [elapsed]="elapsed()"
          [lines]="lines()"
          [permission]="permission()"
          [live]="true"
          [canSend]="!live()"
          [stoppable]="!!live()"
          [wide]="true"
          [focused]="expanded()"
          (focus)="expanded.set(!expanded())"
          (decide)="decide(session, $event)"
          (send)="send($event)"
          (interrupt)="stop(session)"
          (stop)="stop(session)"
        />
      }
      @if (question(); as asked) {
        <pc-decisions-card class="stage-note" [questions]="asked.questions" [round]="stage().rounds || 1" (answered)="reply(session, asked.askId, $event)" />
      }
      @if (!planning() && stage().status !== 'working') {
        <div class="col-stack">
          <pc-stage-review
            [projectId]="projectId()"
            [stage]="stage()"
            [design]="design()"
            [diagram]="diagram()"
            [language]="language()"
            [busy]="!!live() || approving()"
            (approve)="approve()"
            (open)="openDocument()"
          />
          @if (design(); as structured) {
            @if (structured.decisions.length) {
              <pc-decisions-made [decisions]="structured.decisions" />
            }
          }
          @if (stage().inputs.length) {
            <pc-inputs-used [inputs]="stage().inputs" [candidates]="candidates()" [sources]="sources()" [version]="documentVersion()" />
          }
        </div>
      }
    }
    @if (planning()) {
      <section class="section">
        <div class="card">
          <div class="cols2">
            <pc-target-setup [target]="target()" [busy]="preparing()" [locked]="!!stage().session" (link)="setTarget($event)" (create)="setTarget(null)" />
            <pc-environment-table [checks]="environment()" [busy]="preparing()" [checking]="checking()" (recheck)="recheck()" (confirm)="confirmTool($event)" />
          </div>
        </div>
      </section>
      @if (stage().session) {
        @if (plan(); as current) {
          <pc-plan-view
            [plan]="current.plan"
            [issues]="current.issues"
            [approved]="stage().status === 'approved'"
            [busy]="!!live() || approving()"
            (approve)="approve()"
            (requestChanges)="requestChanges($event)"
            (open)="openDocument()"
          />
        } @else {
          <div class="card">
            <div class="empty" data-testid="sc-plan-none"><span class="spinner"></span>{{ 'sc.pl.none' | t }}</div>
          </div>
        }
      }
    }
  `,
})
export class DocumentStageComponent {
  private readonly service = inject(ScaffoldingService);
  private readonly builds = inject(BuildService);
  private readonly artifacts = inject(ArtifactsService);
  private readonly sourcesService = inject(SourcesService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly i18n = inject(I18nService);

  readonly projectId = input.required<string>();
  readonly stage = input.required<StageView>();
  readonly candidates = input.required<InputCandidate[]>();
  readonly agent = input.required<AgentId>();
  readonly target = input<ScaffoldingTarget | null>(null);
  readonly plan = input<PlanView | null>(null);
  readonly design = input<ScaffoldingDesign | null>(null);
  readonly diagram = input<string | null>(null);
  readonly language = input<string | null>(null);
  readonly environment = input<ToolCheck[]>([]);

  readonly viewChange = output<ScaffoldingView>();
  readonly turnEnded = output<void>();

  protected readonly starting = signal(false);
  protected readonly approving = signal(false);
  protected readonly preparing = signal(false);
  protected readonly checking = signal(false);
  protected readonly notes = signal('');
  protected readonly expanded = signal(false);
  protected readonly sources = signal<SourceRecord[]>([]);
  protected readonly documentVersion = signal(0);
  protected readonly chosen = linkedSignal<InputCandidate[], string[]>({
    source: this.candidates,
    computation: (candidates, previous) => (previous ? previous.value.filter((path) => candidates.some((c) => c.path === path)) : defaultInputs(candidates)),
  });
  private readonly now = signal(Date.now());

  protected readonly planning = computed(() => this.stage().id === 'plan');
  protected readonly agentName = computed(() => STAGE_AGENT[this.stage().id] ?? this.stage().id);
  protected readonly role = computed(() => roleLabel({ name: this.agentName(), role: this.agentName() }));
  protected readonly kind = computed(() => AGENT_NAMES[this.agent()]);
  protected readonly messages = computed(() => {
    const session = this.stage().session;
    return session ? (this.service.transcripts()[session] ?? []) : [];
  });
  protected readonly live = computed(() => {
    const session = this.stage().session;
    return session ? (this.service.liveTurns()[session] ?? null) : null;
  });
  protected readonly lines = computed(() => sessionLines(this.messages(), this.live()));
  private readonly pendingTool = computed(() => pendingPermission(this.live()));
  protected readonly permission = computed(() => {
    const tool = this.pendingTool();
    return tool ? { tool: tool.name, target: tool.target } : null;
  });
  protected readonly question = computed(
    () => (this.live()?.items.find((item) => item.type === 'question' && item.status === 'pending') as QuestionItem | undefined) ?? null,
  );
  protected readonly paneStatus = computed<PaneStatus>(() => {
    if (!this.live()) return 'idle';
    return this.permission() || this.question() ? 'blocked' : 'working';
  });
  protected readonly elapsed = computed(() => {
    const messages = this.messages();
    const start = Date.parse(messages[0]?.at ?? new Date(this.now()).toISOString());
    const end = this.live() ? this.now() : Date.parse(messages.at(-1)?.at ?? new Date(start).toISOString());
    return formatElapsed(Math.max(0, end - start));
  });

  constructor() {
    effect(() => {
      const id = this.projectId();
      untracked(() => void this.loadSources(id));
    });
    effect(() => {
      const id = this.projectId();
      const { id: stage, document } = this.stage();
      untracked(() => void this.loadVersion(id, stage, document));
    });
    effect(() => {
      const id = this.projectId();
      const { id: stage, session } = this.stage();
      if (session) untracked(() => void this.service.loadMessages(id, stage, session).catch((error: unknown) => console.error(error)));
    });
    effect((onCleanup) => {
      if (!this.live()) return;
      const timer = setInterval(() => this.now.set(Date.now()), CLOCK_MS);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected textOf(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  protected async start(inputs: string[], notes: string | null = null): Promise<void> {
    this.starting.set(true);
    try {
      const view = await this.service.start(this.projectId(), this.stage().id, inputs, notes?.trim() || null);
      this.viewChange.emit(view);
      const session = view.stages.find((s) => s.id === this.stage().id)?.session;
      if (session) await this.run(session, null);
    } catch (error) {
      this.report('sc.err.start', error);
    } finally {
      this.starting.set(false);
    }
  }

  protected send(text: string): void {
    const session = this.stage().session;
    if (session) void this.run(session, text);
  }

  protected requestChanges(text: string): void {
    this.send(`${this.i18n.t('sc.rv.changes.prefix')}\n\n${text}`);
  }

  protected stop(session: string): void {
    void this.service.stop(session);
  }

  protected decide(session: string, decision: PermissionDecision): void {
    const askId = this.pendingTool()?.ask?.id;
    if (askId) this.service.answer(session, askId, { type: decision }).catch((error: unknown) => this.report('sc.err.send', error));
  }

  protected reply(session: string, askId: string, answers: Answers): void {
    this.service.answer(session, askId, { type: 'answers', answers }).catch((error: unknown) => this.report('sc.err.send', error));
  }

  protected openDocument(): void {
    const path = this.stage().document;
    if (path) this.artifacts.openInVsCode(this.projectId(), path).catch(() => this.toast.show(this.i18n.t('ws.vscode.failed'), { icon: 'circle-alert', tone: 'danger', duration: 6000 }));
  }

  protected async approve(): Promise<void> {
    this.approving.set(true);
    try {
      const view = await this.service.approve(this.projectId(), this.stage().id);
      this.viewChange.emit(view);
      this.toast.show(this.i18n.t('sc.toast.approved', { stage: this.i18n.t(`sc.stage.${this.stage().id}`) }), { icon: 'check' });
      if (this.planning()) await this.startBuild();
    } catch (error) {
      this.report('sc.err.approve', error);
    } finally {
      this.approving.set(false);
    }
  }

  private async startBuild(): Promise<void> {
    const id = this.projectId();
    await this.router.navigate(['/projects', id, 'scaffolding', 'build']);
    try {
      await this.builds.start(id, 'build');
      this.viewChange.emit(await this.service.view(id));
    } catch (error) {
      this.report('sc.err.build', error);
    }
  }

  protected async setTarget(path: string | null): Promise<void> {
    await this.prepare(() => this.service.target(this.projectId(), path), 'sc.err.target');
  }

  protected async recheck(): Promise<void> {
    this.checking.set(true);
    try {
      await this.prepare(() => this.service.recheck(this.projectId()), 'sc.err.recheck');
    } finally {
      this.checking.set(false);
    }
  }

  protected async confirmTool(change: ToolConfirmation): Promise<void> {
    await this.prepare(() => this.service.confirmTool(this.projectId(), change.tool, change.confirmed), 'sc.err.confirm');
  }

  private async prepare(job: () => Promise<ScaffoldingView>, key: TranslationKey): Promise<void> {
    this.preparing.set(true);
    try {
      this.viewChange.emit(await job());
    } catch (error) {
      this.report(key, error);
    } finally {
      this.preparing.set(false);
    }
  }

  private async run(session: string, text: string | null): Promise<void> {
    try {
      await this.service.send(this.projectId(), this.stage().id, session, text);
    } catch (error) {
      this.report('sc.err.send', error);
    } finally {
      this.turnEnded.emit();
    }
  }

  protected async refresh(): Promise<void> {
    const id = this.projectId();
    await this.loadSources(id);
    try {
      this.viewChange.emit(await this.service.view(id));
    } catch (error) {
      console.error('Could not reload the scaffolding view', error);
    }
  }

  private async loadSources(id: string): Promise<void> {
    try {
      this.sources.set((await this.sourcesService.list(id)).sources);
    } catch (error) {
      console.error('Could not list the sources', error);
    }
  }

  private async loadVersion(id: string, stage: StageView['id'], document: string | null): Promise<void> {
    if (!document) return this.documentVersion.set(0);
    try {
      this.documentVersion.set(Math.max(1, (await this.service.document(id, stage)).version));
    } catch {
      this.documentVersion.set(0);
    }
  }

  private report(key: TranslationKey, error: unknown): void {
    reportStageError(this.toast, this.i18n, key, error);
  }
}
