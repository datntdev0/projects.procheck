import type { AskKind } from '@features/asks/asks.model';

/** Mirrors `RunStatus` in desktop/src/features/orchestrator/store.rs. */
export type RunStatus = 'running' | 'paused' | 'interrupted' | 'stopped' | 'done';

/** Mirrors `AgentState` in desktop/src/features/orchestrator/store.rs. */
export type RunAgentState = 'starting' | 'working' | 'asking' | 'idle' | 'done' | 'exited';

/** Mirrors `AgentRecord` in desktop/src/features/orchestrator/store.rs. */
export interface RunAgent {
  name: string;
  role: string;
  model: string | null;
  owns: string[];
  task: number | null;
  state: RunAgentState;
  sessionId: string | null;
}

/** Mirrors `RunRecord` in desktop/src/features/orchestrator/store.rs. */
export interface RunRecord {
  id: string;
  stage: string;
  worktree: string;
  status: RunStatus;
  pauseAfterTask: boolean;
  agents: RunAgent[];
  startedAt: string;
  endedAt: string | null;
}

/** Mirrors `EventKind` in desktop/src/features/orchestrator/store.rs. */
export type RunEventKind =
  | { type: 'spawned'; role: string; owns: string[] }
  | { type: 'state'; state: RunAgentState }
  | { type: 'prompt'; text: string; by: string }
  | { type: 'tool'; name: string; path: string | null }
  | { type: 'toolResult'; isError: boolean }
  | { type: 'ask'; askId: string | null; tool: string; allowed: boolean; by: string; reason: string | null }
  | { type: 'turnEnded'; text: string; error: string | null }
  | { type: 'verify'; task: number; passed: boolean; log: string }
  | { type: 'commit'; task: number | null; sha: string }
  | { type: 'tick'; task: number }
  | { type: 'dod'; row: number; result: string }
  | { type: 'run'; status: RunStatus };

export type RunEvent = { at: string; agent: string } & RunEventKind;

/** Mirrors `PendingAsk` in desktop/src/agents/asks.rs. */
export interface PendingAsk {
  id: string;
  kind: AskKind;
}

/** Mirrors `AgentAsk` in desktop/src/features/orchestrator/run.rs. */
export interface AgentAsk {
  agent: string;
  ask: PendingAsk;
}

/** Mirrors `RunSnapshot` in desktop/src/commands/orchestrator.rs. */
export interface RunSnapshot {
  record: RunRecord;
  events: RunEvent[];
  asks: AgentAsk[];
  live: boolean;
}

/** Mirrors `RunNotice` in desktop/src/features/orchestrator/run.rs. */
export type RunNotice = { type: 'event'; run: string; event: RunEvent } | { type: 'ask'; run: string; agent: string; ask: PendingAsk };

export const MASTER = 'master';

export function isLiveState(state: RunAgentState): boolean {
  return state !== 'done' && state !== 'exited';
}
