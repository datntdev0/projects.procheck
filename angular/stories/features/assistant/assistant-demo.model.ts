import type { DotTone } from '@components/badge/status-dot.component';
import type { AskStatus, PermissionDecision, Question, QuestionOption } from '@features/asks/asks.model';
import type { ChatItem, ChatMessage } from '@features/chats/chats.model';
import type { AgentId } from '@features/settings/app-settings.model';

export type ToolName = 'Read' | 'Grep' | 'Glob' | 'Edit' | 'Write' | 'Bash';
export type AgentState = 'idle' | 'working' | 'asking';

export type DemoStep =
  | { kind: 'text'; text: string }
  | { kind: 'tool'; tool: ToolName; target: string; output?: string; note?: string }
  | { kind: 'permission'; tool: ToolName; target: string; output?: string; denied?: DemoStep[] }
  | { kind: 'question'; header: string; question: string; options: QuestionOption[] };

export interface DemoScenario {
  agent: AgentId;
  model: string;
  scope: string | null;
  title: string;
  prompt: string;
  steps: DemoStep[];
  followUp?: DemoStep[];
}

export interface UserTurn {
  role: 'user';
  id: number;
  message: ChatMessage;
}

export interface AssistantTurn {
  role: 'assistant';
  id: number;
  items: ChatItem[];
  live: boolean;
  message: ChatMessage | null;
}

export type DemoTurn = UserTurn | AssistantTurn;

export const STATE_LABELS: Record<AgentState, string> = {
  idle: 'Ready',
  working: 'Working…',
  asking: 'Needs you',
};

export const STATE_TONES: Record<AgentState, DotTone> = {
  idle: 'success',
  working: 'brand',
  asking: 'warning',
};

export const DECISION_STATUS: Record<PermissionDecision, AskStatus> = {
  allow: 'allowed',
  allowForChat: 'allowedForChat',
  deny: 'denied',
};

export function chunksOf(text: string): string[] {
  return text.match(/\S+\s*|\s+/g) ?? [];
}

export function questionOf(step: Extract<DemoStep, { kind: 'question' }>): Question {
  return { question: step.question, header: step.header, options: step.options, multiSelect: false };
}

export function isPending(item: ChatItem): boolean {
  if (item.type === 'question') return item.status === 'pending';
  return item.type === 'tool' && item.ask?.status === 'pending';
}

export function closed(item: ChatItem): ChatItem {
  if (item.type === 'text') return { ...item, text: item.text.trim() };
  if (item.type === 'question') return item.status === 'pending' ? { ...item, status: 'cancelled' } : item;
  const status = item.status === 'running' ? 'failed' : item.status;
  const ask = item.ask?.status === 'pending' ? { ...item.ask, status: 'cancelled' as const } : item.ask;
  return { ...item, status, ask };
}

export function textOf(items: ChatItem[]): string {
  return items
    .flatMap((item) => (item.type === 'text' ? [item.text.trim()] : []))
    .filter(Boolean)
    .join('\n\n');
}
