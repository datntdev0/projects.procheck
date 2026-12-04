import { MASTER, RunAgent, RunEvent, RunSnapshot, isLiveState } from '@features/projects/build.model';
import type { TranslationKey } from '@shared/i18n/locales/en';

/** The look of an agent pane (`.pane.is-*` in _proto/common/css/agents.css). */
export type PaneStatus = 'working' | 'blocked' | 'idle' | 'done' | 'stopped';

export const PANE_LABEL: Record<PaneStatus, TranslationKey> = {
  working: 'sc.bd.state.working',
  blocked: 'sc.bd.needs',
  idle: 'sc.bd.state.idle',
  done: 'sc.bd.state.done',
  stopped: 'sc.bd.state.stopped',
};

const LEAD_ROLES = new Set([MASTER, 'architect']);

const ROLE_LABEL: Record<string, TranslationKey> = {
  master: 'sc.role.master',
  architect: 'sc.role.architect',
  tester: 'sc.role.tester',
  fixer: 'sc.role.fixer',
};

export interface RoleLabel {
  key: TranslationKey;
  params: Record<string, string>;
}

export function roleLabel(agent: Pick<RunAgent, 'name' | 'role'>): RoleLabel {
  const key = ROLE_LABEL[agent.role] ?? (agent.name === MASTER ? ROLE_LABEL[MASTER] : 'sc.role.subtask');
  return { key, params: { name: agent.name } };
}

export function paneStatus(agent: RunAgent, live: boolean, asking: boolean): PaneStatus {
  if (agent.state === 'done') return 'done';
  if (agent.state === 'exited' || !live) return 'stopped';
  if (asking || agent.state === 'asking') return 'blocked';
  return agent.state === 'idle' ? 'idle' : 'working';
}

export function isLead(agent: RunAgent): boolean {
  return LEAD_ROLES.has(agent.role) || agent.name === MASTER;
}

export function agentEvents(run: RunSnapshot, agent: string): RunEvent[] {
  return run.events.filter((event) => event.agent === agent);
}

export function agentElapsed(run: RunSnapshot, agent: RunAgent, now: number): string {
  const events = agentEvents(run, agent.name);
  const start = Date.parse(events[0]?.at ?? run.record.startedAt);
  const running = run.live && isLiveState(agent.state);
  const end = running ? now : Date.parse(events.at(-1)?.at ?? run.record.endedAt ?? run.record.startedAt);
  return formatElapsed(Math.max(0, end - start));
}

export function formatElapsed(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds >= 3600) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
