/** Mirrors `desktop/src/agents/asks.rs`. */
export interface QuestionOption {
  label: string;
  description: string;
}

export interface Question {
  question: string;
  header: string;
  options: QuestionOption[];
  multiSelect: boolean;
}

export type Answers = Record<string, string[]>;

export type AskStatus = 'pending' | 'allowed' | 'allowedForChat' | 'denied' | 'answered' | 'cancelled';

export interface AskState {
  id: string;
  status: AskStatus;
}

export type PermissionDecision = 'allow' | 'allowForChat' | 'deny';

export type AskAnswer = { type: PermissionDecision } | { type: 'answers'; answers: Answers };

export interface AnsweredAsk {
  askId: string;
  answer: AskAnswer;
}

export type AskKind = { type: 'permission'; tool: string; target: string | null } | { type: 'question'; questions: Question[] };
