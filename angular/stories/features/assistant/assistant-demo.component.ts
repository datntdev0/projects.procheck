import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, ViewEncapsulation, afterRenderEffect, computed, input, signal, viewChild } from '@angular/core';

import { AvatarComponent } from '@components/avatar/avatar.component';
import { StatusDotComponent } from '@components/badge/status-dot.component';
import { ButtonComponent } from '@components/button/button.component';
import { ChatItemsComponent } from '@components/chats/chat-items.component';
import { ChatMessageComponent } from '@components/chats/chat-message.component';
import { IconComponent } from '@components/icon/icon.component';
import { AGENT_NAMES } from '@features/agents/agents.service';
import type { AnsweredAsk, AskAnswer } from '@features/asks/asks.model';
import type { ChatItem, ChatMessage, MessageStatus, ToolItem } from '@features/chats/chats.model';
import { withDelta, withItem } from '@features/chats/chats.model';

import {
  type AgentState,
  type AssistantTurn,
  DECISION_STATUS,
  type DemoScenario,
  type DemoStep,
  type DemoTurn,
  STATE_LABELS,
  STATE_TONES,
  chunksOf,
  closed,
  isPending,
  questionOf,
  textOf,
} from './assistant-demo.model';

type StepOutcome = 'next' | 'stop' | 'cancelled';

const STREAM_DELAY = 35;
const TOOL_DELAY = 900;
const THINK_DELAY = 600;
const GRANT_NOTE = 'Allowed for this chat';

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function message(id: number, role: ChatMessage['role'], text: string, status: MessageStatus = 'complete', items?: ChatItem[]): ChatMessage {
  return { id: `${role[0]}${id}`, role, at: new Date().toISOString(), text, status, items };
}

function liveOf(turns: DemoTurn[]): AssistantTurn | null {
  return turns.find((t): t is AssistantTurn => t.role === 'assistant' && t.live) ?? null;
}

function stateOf(turn: AssistantTurn | null): AgentState {
  if (!turn) return 'idle';
  return turn.items.some(isPending) ? 'asking' : 'working';
}

/**
 * Story-only driver of the Assistant panel running an agent in host mode. A {@link DemoScenario}
 * produces the same chat items the desktop streams, rendered by the real chat and ask components.
 */
@Component({
  selector: 'pc-assistant-demo',
  imports: [AvatarComponent, StatusDotComponent, ButtonComponent, IconComponent, ChatItemsComponent, ChatMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './assistant-demo.component.html',
  styleUrl: './assistant-demo.component.scss',
})
export class AssistantDemoComponent implements OnInit, OnDestroy {
  readonly scenario = input.required<DemoScenario>();
  readonly animate = input(true);
  readonly interruptAfterMs = input<number | null>(null);

  private readonly list = viewChild<ElementRef<HTMLElement>>('messageList');
  private readonly waiters = new Map<string, (answer: AskAnswer) => void>();
  private readonly allowedTools = new Set<string>();
  private nextId = 0;
  private token = 0;
  private followUpUsed = false;

  protected readonly turns = signal<DemoTurn[]>([]);
  protected readonly draft = signal('');

  protected readonly agentName = computed(() => AGENT_NAMES[this.scenario().agent]);
  protected readonly liveTurn = computed(() => liveOf(this.turns()));
  protected readonly state = computed<AgentState>(() => stateOf(liveOf(this.turns())));
  protected readonly stateLabel = computed(() => STATE_LABELS[this.state()]);
  protected readonly stateTone = computed(() => STATE_TONES[this.state()]);
  protected readonly canSend = computed(() => !this.liveTurn() && this.draft().trim().length > 0);

  constructor() {
    afterRenderEffect(() => {
      this.turns();
      const element = this.list()?.nativeElement;
      if (element) element.scrollTop = element.scrollHeight;
    });
  }

  ngOnInit(): void {
    void this.start();
  }

  ngOnDestroy(): void {
    this.token++;
    this.waiters.clear();
  }

  protected restart(): void {
    this.token++;
    this.waiters.clear();
    this.allowedTools.clear();
    this.followUpUsed = false;
    this.turns.set([]);
    void this.start();
  }

  protected send(): void {
    const text = this.draft().trim();
    if (!this.canSend()) return;
    this.draft.set('');
    this.addUser(text);
    void this.play(this.replyTo(text));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    this.send();
  }

  protected interrupt(): void {
    const turn = this.liveTurn();
    if (!turn) return;
    this.token++;
    this.waiters.clear();
    this.finish(turn, 'stopped');
  }

  protected answer(answered: AnsweredAsk): void {
    const resolve = this.waiters.get(answered.askId);
    this.waiters.delete(answered.askId);
    resolve?.(answered.answer);
  }

  private async start(): Promise<void> {
    const scenario = this.scenario();
    this.addUser(scenario.prompt);
    const interruptAt = this.interruptAfterMs();
    if (interruptAt !== null) setTimeout(() => this.interrupt(), interruptAt);
    await this.play(scenario.steps);
  }

  private replyTo(text: string): DemoStep[] {
    const followUp = this.scenario().followUp;
    if (followUp && !this.followUpUsed) {
      this.followUpUsed = true;
      return followUp;
    }
    return [{ kind: 'text', text: `(Demo) "${text}" goes to the same ${this.agentName()} session as a new turn: no new process, no resume.` }];
  }

  private async play(steps: DemoStep[]): Promise<void> {
    const token = ++this.token;
    const turn: AssistantTurn = { role: 'assistant', id: this.id(), items: [], live: true, message: null };
    this.turns.update((all) => [...all, turn]);
    await this.wait(THINK_DELAY);
    const outcome = await this.runAll(token, turn, steps);
    if (outcome !== 'cancelled') this.finish(turn, 'complete');
  }

  private async runAll(token: number, turn: AssistantTurn, steps: DemoStep[]): Promise<StepOutcome> {
    for (const step of steps) {
      if (token !== this.token) return 'cancelled';
      const outcome = await this.runStep(token, turn, step);
      if (outcome !== 'next') return outcome;
    }
    return token === this.token ? 'next' : 'cancelled';
  }

  private runStep(token: number, turn: AssistantTurn, step: DemoStep): Promise<StepOutcome> {
    switch (step.kind) {
      case 'text':
        return this.stream(token, turn, step.text);
      case 'tool':
        return this.useTool(token, turn, this.push(turn, this.toolItem(step.tool, step.target, step.output, step.note)));
      case 'permission':
        return this.askPermission(token, turn, step);
      case 'question':
        return this.askQuestion(token, turn, step);
    }
  }

  private async stream(token: number, turn: AssistantTurn, text: string): Promise<StepOutcome> {
    const index = turn.items.length;
    for (const chunk of this.animate() ? chunksOf(text) : [text]) {
      if (token !== this.token) return 'cancelled';
      this.update(turn, withDelta(turn.items, index, chunk));
      await this.wait(STREAM_DELAY);
    }
    return 'next';
  }

  private async useTool(token: number, turn: AssistantTurn, index: number): Promise<StepOutcome> {
    await this.wait(TOOL_DELAY);
    if (token !== this.token) return 'cancelled';
    this.change(turn, index, { status: 'done' });
    return 'next';
  }

  private async askPermission(token: number, turn: AssistantTurn, step: Extract<DemoStep, { kind: 'permission' }>): Promise<StepOutcome> {
    if (this.allowedTools.has(step.tool)) return this.useTool(token, turn, this.push(turn, this.toolItem(step.tool, step.target, step.output, GRANT_NOTE)));
    const askId = `ask-${this.id()}`;
    const index = this.push(turn, { ...this.toolItem(step.tool, step.target, step.output), ask: { id: askId, status: 'pending' } });
    const answer = await this.waitFor(askId);
    if (token !== this.token || answer.type === 'answers') return 'cancelled';
    const denied = answer.type === 'deny';
    this.change(turn, index, { ask: { id: askId, status: DECISION_STATUS[answer.type] }, ...(denied ? { status: 'denied' } : {}) });
    if (answer.type === 'allowForChat') this.allowedTools.add(step.tool);
    if (!denied) return this.useTool(token, turn, index);
    const outcome = await this.runAll(token, turn, step.denied ?? []);
    return outcome === 'cancelled' ? outcome : 'stop';
  }

  private async askQuestion(token: number, turn: AssistantTurn, step: Extract<DemoStep, { kind: 'question' }>): Promise<StepOutcome> {
    const askId = `ask-${this.id()}`;
    const index = this.push(turn, { type: 'question', askId, questions: [questionOf(step)], status: 'pending' });
    const answer = await this.waitFor(askId);
    if (token !== this.token || answer.type !== 'answers') return 'cancelled';
    this.update(turn, withItem(turn.items, index, { type: 'question', askId, questions: [questionOf(step)], status: 'answered', answers: answer.answers }));
    return 'next';
  }

  private toolItem(name: string, target: string, output?: string, note?: string): ToolItem {
    return { type: 'tool', id: null, name, target, status: 'running', output, note };
  }

  private finish(turn: AssistantTurn, status: MessageStatus): void {
    const items = turn.items.map(closed);
    const hasTools = items.some((item) => item.type !== 'text');
    turn.items = items;
    turn.live = false;
    turn.message = message(turn.id, 'assistant', textOf(items), status, hasTools ? items : undefined);
    this.touch();
  }

  private change(turn: AssistantTurn, index: number, patch: Partial<ToolItem>): void {
    const item = turn.items[index];
    if (item?.type === 'tool') this.update(turn, withItem(turn.items, index, { ...item, ...patch }));
  }

  private waitFor(askId: string): Promise<AskAnswer> {
    return new Promise((resolve) => this.waiters.set(askId, resolve));
  }

  private wait(ms: number): Promise<void> {
    return pause(this.animate() ? ms : 0);
  }

  private addUser(text: string): void {
    const id = this.id();
    this.turns.update((all) => [...all, { role: 'user', id, message: message(id, 'user', text) }]);
  }

  private push(turn: AssistantTurn, item: ChatItem): number {
    const index = turn.items.length;
    this.update(turn, withItem(turn.items, index, item));
    return index;
  }

  private update(turn: AssistantTurn, items: ChatItem[]): void {
    turn.items = items;
    this.touch();
  }

  private touch(): void {
    this.turns.update((all) => [...all]);
  }

  private id(): number {
    return ++this.nextId;
  }
}
