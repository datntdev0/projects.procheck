import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';

import { ToastService } from '@components/toast/toast.service';
import type { AnsweredAsk } from '@features/asks/asks.model';
import { InputCandidate, ScaffoldingView, StageView } from '@features/projects/scaffolding.model';
import { ScaffoldingService } from '@features/projects/scaffolding.service';
import type { AgentId } from '@features/settings/app-settings.model';
import { DesktopIpcError } from '@shared/desktop/desktop-ipc-error';
import { I18nService } from '@shared/i18n/i18n.service';
import type { TranslationKey } from '@shared/i18n/locales/en';

import { AgentSessionComponent } from './agent-session.component';
import { StageInputsComponent } from './stage-inputs.component';
import { StageReviewComponent } from './stage-review.component';

/**
 * A stage whose agent writes one document (Design, Plan): the user picks the inputs, the agent asks and
 * writes, the user requests changes or approves. Every change of the phase comes back as a new view.
 */
@Component({
  selector: 'pc-document-stage',
  imports: [AgentSessionComponent, StageInputsComponent, StageReviewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sc-stage' },
  template: `
    @if (stage().status === 'setup') {
      <pc-stage-inputs [projectId]="projectId()" [candidates]="candidates()" [busy]="starting()" (start)="start($event)" />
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

  readonly viewChange = output<ScaffoldingView>();
  readonly turnEnded = output<void>();

  protected readonly starting = signal(false);
  protected readonly approving = signal(false);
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
    const reason = error instanceof DesktopIpcError ? error.reason : String(error);
    this.toast.show(this.i18n.t(key, { reason }), { icon: 'circle-alert', tone: 'danger', duration: 6000 });
  }
}
