import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';

import { ToastService } from '@components/toast/toast.service';
import type { AnsweredAsk } from '@features/asks/asks.model';
import { InputCandidate, PlanView, ScaffoldingTarget, ScaffoldingView, StageView, ToolCheck } from '@features/projects/scaffolding.model';
import { ScaffoldingService } from '@features/projects/scaffolding.service';
import type { AgentId } from '@features/settings/app-settings.model';
import { DesktopIpcError } from '@shared/desktop/desktop-ipc-error';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';
import { TranslatePipe } from '@shared/i18n/translate.pipe';

import { AgentSessionComponent } from './agent-session.component';
import { EnvironmentTableComponent } from './environment-table.component';
import { PlanViewComponent } from './plan-view.component';
import { StageInputsComponent } from './stage-inputs.component';
import { StageReviewComponent } from './stage-review.component';
import { TargetSetupComponent } from './target-setup.component';

const KNOWN_ERRORS = ['noTarget', 'planInvalid', 'environmentNotReady', 'notRepository', 'repositoryNotFound', 'noCommits', 'gitMissing'];

/**
 * A stage whose agent writes one document (Design, Plan): the user picks the inputs, the agent asks and
 * writes, the user requests changes or approves. Every change of the phase comes back as a new view.
 */
@Component({
  selector: 'pc-document-stage',
  imports: [AgentSessionComponent, EnvironmentTableComponent, PlanViewComponent, StageInputsComponent, StageReviewComponent, TargetSetupComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-stage' },
  template: `
    @if (stage().id === 'plan') {
      <pc-target-setup [target]="target()" [busy]="preparing()" [locked]="!!stage().session" (link)="setTarget($event)" (create)="setTarget(null)" />
    }
    @if (stage().status === 'setup') {
      <pc-stage-inputs
        [projectId]="projectId()"
        [candidates]="candidates()"
        [optional]="stage().id !== 'design'"
        [busy]="starting() || (stage().id === 'plan' && !target())"
        (start)="start($event)"
      />
    } @else if (stage().session; as session) {
      <div class="sc-cols">
        <pc-agent-session
          [messages]="messages()"
          [live]="live()"
          [agent]="agent()"
          (send)="send($event)"
          (stop)="stop(session)"
          (answered)="answer(session, $event)"
        />
        <pc-stage-review [projectId]="projectId()" [stage]="stage()" [busy]="!!live() || approving()" (approve)="approve()" (requestChanges)="requestChanges($event)" />
      </div>
      @if (stage().id === 'plan') {
        <div class="panel sc-plan-panel">
          <div class="panel-head"><h4>{{ 'sc.pl.title' | t }}</h4></div>
          @if (plan(); as current) {
            <pc-plan-view [plan]="current.plan" [issues]="current.issues" />
          } @else {
            <div class="sc-doc-none text-sm text-subtle" data-testid="sc-plan-none">{{ 'sc.pl.none' | t }}</div>
          }
          <pc-environment-table [checks]="environment()" [busy]="preparing()" (recheck)="recheck()" />
        </div>
      }
    }
  `,
})
export class DocumentStageComponent {
  private readonly service = inject(ScaffoldingService);
  private readonly toast = inject(ToastService);
  private readonly i18n = inject(I18nService);

  readonly projectId = input.required<string>();
  readonly stage = input.required<StageView>();
  readonly candidates = input.required<InputCandidate[]>();
  readonly agent = input.required<AgentId>();
  readonly target = input<ScaffoldingTarget | null>(null);
  readonly plan = input<PlanView | null>(null);
  readonly environment = input<ToolCheck[]>([]);

  readonly viewChange = output<ScaffoldingView>();
  readonly turnEnded = output<void>();

  protected readonly starting = signal(false);
  protected readonly approving = signal(false);
  protected readonly preparing = signal(false);
  protected readonly messages = computed(() => {
    const session = this.stage().session;
    return session ? (this.service.transcripts()[session] ?? []) : [];
  });
  protected readonly live = computed(() => {
    const session = this.stage().session;
    return session ? (this.service.liveTurns()[session] ?? null) : null;
  });

  constructor() {
    effect(() => {
      const id = this.projectId();
      const { id: stage, session } = this.stage();
      if (session) untracked(() => void this.service.loadMessages(id, stage, session).catch((error: unknown) => console.error(error)));
    });
  }

  protected async start(inputs: string[]): Promise<void> {
    this.starting.set(true);
    try {
      const view = await this.service.start(this.projectId(), this.stage().id, inputs);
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

  protected answer(session: string, answered: AnsweredAsk): void {
    this.service.answer(session, answered.askId, answered.answer).catch((error: unknown) => this.report('sc.err.send', error));
  }

  protected async approve(): Promise<void> {
    this.approving.set(true);
    try {
      this.viewChange.emit(await this.service.approve(this.projectId(), this.stage().id));
      this.toast.show(this.i18n.t('sc.toast.approved', { stage: this.i18n.t(`sc.stage.${this.stage().id}`) }), { icon: 'check' });
    } catch (error) {
      this.report('sc.err.approve', error);
    } finally {
      this.approving.set(false);
    }
  }

  protected async setTarget(path: string | null): Promise<void> {
    await this.prepare(() => this.service.target(this.projectId(), path), 'sc.err.target');
  }

  protected async recheck(): Promise<void> {
    await this.prepare(() => this.service.recheck(this.projectId()), 'sc.err.recheck');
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

  private report(key: TranslationKey, error: unknown): void {
    const code = error instanceof DesktopIpcError ? error.code : null;
    const known = code && KNOWN_ERRORS.includes(code) ? this.i18n.t(`sc.err.code.${code}` as TranslationKey) : null;
    const reason = known ?? (error instanceof DesktopIpcError ? error.reason : String(error));
    this.toast.show(this.i18n.t(key, { reason }), { icon: 'circle-alert', tone: 'danger', duration: 6000 });
  }
}
