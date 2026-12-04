import { Injectable, inject, signal } from '@angular/core';
import { Channel } from '@tauri-apps/api/core';

import type { AskAnswer } from '@features/asks/asks.model';
import type { ChatEvent, ChatMessage, LiveTurn, TurnResult } from '@features/chats/chats.model';
import { withDelta, withItem, withoutKey } from '@features/chats/chats.model';
import { DesktopIpcService } from '@shared/desktop/desktop-ipc.service';

import { ScaffoldingStageId, ScaffoldingView, StageDocument } from './scaffolding.model';

/**
 * The Scaffolding phase of a project: its stage, the gate the Initial phase opens, and the agent
 * sessions of its stages (keyed by session id). Lives at the app root, so a turn keeps streaming
 * while the user is on another page.
 */
@Injectable({ providedIn: 'root' })
export class ScaffoldingService {
  private readonly ipc = inject(DesktopIpcService);

  private readonly transcriptMap = signal<Record<string, ChatMessage[]>>({});
  private readonly liveMap = signal<Record<string, LiveTurn>>({});

  readonly transcripts = this.transcriptMap.asReadonly();
  readonly liveTurns = this.liveMap.asReadonly();

  view(id: string): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_get', { id });
  }

  start(id: string, stage: ScaffoldingStageId, inputs: string[], notes: string | null = null): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_start', { id, stage, inputs, notes });
  }

  approve(id: string, stage: ScaffoldingStageId): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_approve', { id, stage });
  }

  /** Links the work tree at `path` as the target repository, or creates one when `path` is `null`. */
  target(id: string, path: string | null): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_target', { id, path });
  }

  recheck(id: string): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_recheck', { id });
  }

  confirmTool(id: string, tool: string, confirmed: boolean): Promise<ScaffoldingView> {
    return this.ipc.invoke<ScaffoldingView>('projects_scaffolding_confirm_tool', { id, tool, confirmed });
  }

  openTerminal(id: string): Promise<void> {
    return this.ipc.invoke<void>('projects_scaffolding_open_terminal', { id });
  }

  openInVsCode(id: string): Promise<void> {
    return this.ipc.invoke<void>('projects_scaffolding_open_in_vscode', { id });
  }

  document(id: string, stage: ScaffoldingStageId): Promise<StageDocument> {
    return this.ipc.invoke<StageDocument>('projects_scaffolding_document', { id, stage });
  }

  async loadMessages(id: string, stage: ScaffoldingStageId, session: string): Promise<void> {
    if (this.liveMap()[session]) return;
    const messages = await this.ipc.invoke<ChatMessage[]>('projects_scaffolding_messages', { id, stage });
    this.transcriptMap.update((all) => ({ ...all, [session]: messages }));
  }

  /** One turn of the stage's session: the kickoff when `text` is `null`. */
  async send(id: string, stage: ScaffoldingStageId, session: string, text: string | null): Promise<TurnResult> {
    this.liveMap.update((all) => ({ ...all, [session]: { items: [], model: null } }));
    const channel = new Channel<ChatEvent>();
    channel.onmessage = (event) => this.onEvent(session, event);
    try {
      const result = await this.ipc.invoke<TurnResult>('projects_scaffolding_send', { id, stage, text, onEvent: channel });
      this.appendMessage(session, result.message);
      return result;
    } finally {
      this.liveMap.update((all) => withoutKey(all, session));
    }
  }

  stop(session: string): Promise<boolean> {
    return this.ipc.invoke<boolean>('chats_stop', { id: session });
  }

  answer(session: string, askId: string, answer: AskAnswer): Promise<boolean> {
    return this.ipc.invoke<boolean>('chats_answer', { id: session, askId, answer });
  }

  private onEvent(session: string, event: ChatEvent): void {
    if (event.type === 'userMessage') this.appendMessage(session, event.message);
    else if (event.type === 'started') this.updateLive(session, (live) => ({ ...live, model: event.model }));
    else if (event.type === 'delta') this.updateLive(session, (live) => ({ ...live, items: withDelta(live.items, event.index, event.text) }));
    else this.updateLive(session, (live) => ({ ...live, items: withItem(live.items, event.index, event.item) }));
  }

  private updateLive(session: string, change: (live: LiveTurn) => LiveTurn): void {
    this.liveMap.update((all) => ({ ...all, [session]: change(all[session] ?? { items: [], model: null }) }));
  }

  private appendMessage(session: string, message: ChatMessage): void {
    this.transcriptMap.update((all) => ({ ...all, [session]: [...(all[session] ?? []), message] }));
  }
}
