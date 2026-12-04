import type { RunEvent } from '@features/projects/build.model';
import type { TranslationKey } from '@shared/i18n/locales/en';

/** One line of an agent's terminal pane (`termHTML` in _proto/common/js/agents.js), with its colour class. */
export interface TerminalLine {
  tone: 't-info' | 't-ok' | 't-err' | 't-warn' | 't-cmd' | 't-dim' | '';
  mark: string;
  key: TranslationKey | null;
  params: Record<string, string | number>;
  text: string | null;
}

const DETAIL_LINES = 8;

function line(tone: TerminalLine['tone'], mark: string, key: TranslationKey, params: Record<string, string | number> = {}): TerminalLine {
  return { tone, mark, key, params, text: null };
}

function detail(tone: TerminalLine['tone'], text: string | null): TerminalLine[] {
  if (!text?.trim()) return [];
  const lines = text.trim().split('\n');
  const shown = lines.length > DETAIL_LINES ? [...lines.slice(0, DETAIL_LINES), '…'] : lines;
  return [{ tone, mark: '', key: null, params: {}, text: shown.join('\n') }];
}

export function terminalLines(event: RunEvent): TerminalLine[] {
  switch (event.type) {
    case 'spawned':
      return [line('t-dim', '●', 'sc.bd.ev.spawned', { role: event.role, owns: event.owns.join(', ') })];
    case 'prompt':
      return [line('t-cmd', '>', 'sc.bd.ev.prompt', { by: event.by }), ...detail('t-dim', event.text)];
    case 'tool':
      return [line('t-info', '●', 'sc.bd.ev.tool', { name: event.name, path: event.path ?? '' })];
    case 'toolResult':
      return event.isError ? [line('t-err', '⎿', 'sc.bd.ev.toolError')] : [];
    case 'ask':
      return event.allowed
        ? [line('t-dim', '✓', 'sc.bd.ev.allowed', { tool: event.tool, by: event.by }), ...detail('t-dim', event.reason)]
        : [line('t-warn', '!', 'sc.bd.ev.denied', { tool: event.tool, by: event.by }), ...detail('t-dim', event.reason)];
    case 'turnEnded':
      return event.error ? detail('t-err', event.error) : detail('', event.text);
    case 'verify':
      return [line(event.passed ? 't-ok' : 't-err', event.passed ? '✓' : '✗', event.passed ? 'sc.bd.ev.verify.pass' : 'sc.bd.ev.verify.fail', { task: event.task }), ...detail('t-dim', event.log)];
    case 'commit':
      return [event.task === null ? line('t-ok', '●', 'sc.bd.ev.fix', { sha: event.sha }) : line('t-ok', '●', 'sc.bd.ev.commit', { task: event.task, sha: event.sha })];
    case 'tick':
      return [line('t-ok', '✓', 'sc.bd.ev.tick', { task: event.task })];
    case 'dod':
      return [line(event.result === 'pass' ? 't-ok' : 't-err', event.result === 'pass' ? '✓' : '✗', 'sc.bd.ev.dod', { row: event.row + 1, result: event.result })];
    case 'run':
      return [line('t-dim', '●', `sc.bd.status.${event.status}` as TranslationKey)];
    case 'state':
      return [];
  }
}
