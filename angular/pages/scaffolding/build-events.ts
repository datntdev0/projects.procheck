import type { RunEvent } from '@features/projects/build.model';
import type { TranslationKey } from '@shared/i18n/locales/en';

export interface EventLine {
  icon: string;
  key: TranslationKey;
  params: Record<string, string | number>;
  text: string | null;
  tone: 'ok' | 'bad' | null;
}

function line(icon: string, key: TranslationKey, params: Record<string, string | number> = {}, tone: EventLine['tone'] = null, text: string | null = null): EventLine {
  return { icon, key, params, text, tone };
}

export function eventLine(event: RunEvent): EventLine | null {
  switch (event.type) {
    case 'spawned':
      return line('play', 'sc.bd.ev.spawned', { role: event.role, owns: event.owns.join(', ') });
    case 'prompt':
      return line('send', 'sc.bd.ev.prompt', { by: event.by }, null, event.text);
    case 'tool':
      return line('square-terminal', 'sc.bd.ev.tool', { name: event.name, path: event.path ?? '' });
    case 'toolResult':
      return event.isError ? line('circle-alert', 'sc.bd.ev.toolError', {}, 'bad') : null;
    case 'ask':
      return line('lock-keyhole', event.allowed ? 'sc.bd.ev.allowed' : 'sc.bd.ev.denied', { tool: event.tool, by: event.by }, event.allowed ? 'ok' : 'bad', event.reason);
    case 'turnEnded':
      return line('message-square', 'sc.bd.ev.turn', {}, event.error ? 'bad' : null, event.error ?? event.text);
    case 'verify':
      return line('flask-conical', event.passed ? 'sc.bd.ev.verify.pass' : 'sc.bd.ev.verify.fail', { task: event.task }, event.passed ? 'ok' : 'bad', event.log);
    case 'commit':
      return event.task === null ? line('git-branch', 'sc.bd.ev.fix', { sha: event.sha }, 'ok') : line('git-branch', 'sc.bd.ev.commit', { task: event.task, sha: event.sha }, 'ok');
    case 'tick':
      return line('check', 'sc.bd.ev.tick', { task: event.task }, 'ok');
    case 'dod':
      return line('list-checks', 'sc.bd.ev.dod', { row: event.row + 1, result: event.result }, event.result === 'pass' ? 'ok' : 'bad');
    case 'run':
      return line('milestone', `sc.bd.status.${event.status}` as TranslationKey);
    case 'state':
      return null;
  }
}
