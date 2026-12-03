import { Injectable, inject, signal } from '@angular/core';

import type { AskAnswer } from '@features/asks/asks.model';
import { DesktopIpcService } from '@shared/desktop/desktop-ipc.service';

import { AgentAsk, PendingAsk, RunAgent, RunEvent, RunNotice, RunSnapshot } from './build.model';
import type { ScaffoldingStageId, ScaffoldingView } from './scaffolding.model';

export const NOTICE_EVENT = 'orchestrator:notice';

function withAgentEvent(agents: RunAgent[], event: RunEvent): RunAgent[] {
  if (event.type === 'spawned' && !agents.some((a) => a.name === event.agent)) {
    return [...agents, { name: event.agent, role: event.role, model: null, owns: event.owns, task: null, state: 'starting', sessionId: null }];
  }
  if (event.type === 'state') return agents.map((a) => (a.name === event.agent ? { ...a, state: event.state } : a));
  return agents;
}

function applyEvent(snapshot: RunSnapshot, event: RunEvent): RunSnapshot {
  const asks = event.type === 'ask' ? snapshot.asks.filter((a) => a.agent !== event.agent) : snapshot.asks;
  const status = event.type === 'run' ? event.status : snapshot.record.status;
  const record = { ...snapshot.record, status, agents: withAgentEvent(snapshot.record.agents, event) };
  return { ...snapshot, record, asks, events: [...snapshot.events, event] };
}

function withAsk(snapshot: RunSnapshot, agent: string, ask: PendingAsk): RunSnapshot {
  const asks: AgentAsk[] = [...snapshot.asks.filter((a) => a.agent !== agent), { agent, ask }];
  return { ...snapshot, asks };
}

/**
 * Orchestrator runs of the Build stage, keyed by run id. Notices of a running run (events, requests
 * waiting for the user) arrive as Tauri events and keep the snapshot current.
 */
@Injectable({ providedIn: 'root' })
export class BuildService {
  private readonly ipc = inject(DesktopIpcService);
  private readonly snapshotMap = signal<Record<string, RunSnapshot>>({});
  private listening: Promise<unknown> | null = null;

  readonly snapshots = this.snapshotMap.asReadonly();

  start(id: string, stage: ScaffoldingStageId): Promise<string> {
    return this.ipc.invoke<string>('projects_scaffolding_build', { id, stage });
  }

  resume(id: string, stage: ScaffoldingStageId): Promise<string> {
    return this.ipc.invoke<string>('projects_scaffolding_resume', { id, stage });
  }

  finish(id: string, stage: ScaffoldingStageId): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_finish', { id, stage });
  }

  async load(id: string, run: string): Promise<void> {
    this.listen();
    const snapshot = await this.ipc.invoke<RunSnapshot | null>('orchestrator_run', { id, run });
    if (snapshot) this.snapshotMap.update((all) => ({ ...all, [run]: snapshot }));
  }

  answer(run: string, agent: string, askId: string, answer: AskAnswer): Promise<boolean> {
    return this.ipc.invoke<boolean>('orchestrator_answer', { run, agent, askId, answer });
  }

  prompt(run: string, agent: string, text: string): Promise<void> {
    return this.ipc.invoke<void>('orchestrator_prompt', { run, agent, text });
  }

  interrupt(run: string, agent: string): Promise<void> {
    return this.ipc.invoke<void>('orchestrator_interrupt', { run, agent });
  }

  async pause(run: string, pause: boolean): Promise<void> {
    await this.ipc.invoke<void>('orchestrator_pause', { run, pause });
    this.update(run, (snapshot) => ({ ...snapshot, record: { ...snapshot.record, pauseAfterTask: pause } }));
  }

  stop(run: string): Promise<void> {
    return this.ipc.invoke<void>('orchestrator_stop', { run });
  }

  private listen(): void {
    this.listening ??= this.ipc.listen<RunNotice>(NOTICE_EVENT, (notice) => this.onNotice(notice)).catch((error) => {
      console.error('Could not listen to the orchestrator', error);
      this.listening = null;
    });
  }

  private onNotice(notice: RunNotice): void {
    if (notice.type === 'event') this.update(notice.run, (snapshot) => applyEvent(snapshot, notice.event));
    else this.update(notice.run, (snapshot) => withAsk(snapshot, notice.agent, notice.ask));
  }

  private update(run: string, change: (snapshot: RunSnapshot) => RunSnapshot): void {
    this.snapshotMap.update((all) => (all[run] ? { ...all, [run]: change(all[run]) } : all));
  }
}
