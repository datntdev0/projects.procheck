import type { ChatItem, ChatMessage, LiveTurn, ToolItem } from '@features/chats/chats.model';
import type { TranslationKey } from '@shared/i18n/locales/en';

import type { TerminalLine } from './build-events';

/** A line of the session pane; the brief is marked so the page can point at it. */
export interface SessionLine extends TerminalLine {
  brief: boolean;
}

const TOOL_TONE: Record<ToolItem['status'], TerminalLine['tone']> = {
  running: 't-info',
  done: 't-info',
  failed: 't-err',
  denied: 't-warn',
};

function keyed(tone: TerminalLine['tone'], mark: string, key: TranslationKey, params: Record<string, string | number> = {}, brief = false): SessionLine {
  return { tone, mark, key, params, text: null, brief };
}

function plain(tone: TerminalLine['tone'], mark: string, text: string): SessionLine {
  return { tone, mark, key: null, params: {}, text, brief: false };
}

function itemLines(item: ChatItem): SessionLine[] {
  switch (item.type) {
    case 'text':
      return item.text.trim() ? [plain('', '', item.text.trim())] : [];
    case 'tool':
      return [plain(TOOL_TONE[item.status], '●', item.target ? `${item.name}  ${item.target}` : item.name)];
    case 'question':
      return [
        keyed('t-info', '●', 'sc.ses.asked', { count: item.questions.length }),
        ...(item.status === 'answered' ? [keyed('t-dim', '', 'sc.ses.answered')] : []),
      ];
  }
}

function messageLines(message: ChatMessage, index: number): SessionLine[] {
  if (message.role === 'user') return index === 0 ? [keyed('t-dim', '>', 'sc.ses.brief', {}, true)] : [plain('t-cmd', '>', message.text)];
  const body = message.items?.length ? message.items.flatMap(itemLines) : message.text.trim() ? [plain('', '', message.text.trim())] : [];
  const error = message.error ? [plain('t-err', '!', message.error.message)] : message.status === 'stopped' ? [keyed('t-warn', '⎿', 'sc.ses.stopped')] : [];
  return [...body, ...error];
}

export function sessionLines(messages: ChatMessage[], live: LiveTurn | null): SessionLine[] {
  return [...messages.flatMap(messageLines), ...(live?.items.flatMap(itemLines) ?? [])];
}

/** The permission the live turn waits on, shown inside the pane. */
export function pendingPermission(live: LiveTurn | null): ToolItem | null {
  return (live?.items.find((item) => item.type === 'tool' && item.ask?.status === 'pending') as ToolItem | undefined) ?? null;
}
