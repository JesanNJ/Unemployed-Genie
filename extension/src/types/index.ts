export type AgentPhase =
  | "IDLE"
  | "UNDERSTAND"
  | "REASON"
  | "PLAN"
  | "ACT"
  | "OBSERVE"
  | "VERIFY"
  | "REPLAN"
  | "PAUSED"
  | "AWAITING_CONFIRMATION"
  | "COMPLETED"
  | "ERROR";

export interface PlanStep {
  id: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "failed" | "skipped";
}

export interface ActionRecord {
  step: number;
  tool: string;
  arguments: Record<string, unknown>;
  result_summary: string;
  success: boolean;
  timestamp: string;
}

export interface AgentState {
  phase: AgentPhase;
  objective: string;
  reasoning_summary: string;
  plan: PlanStep[];
  active_tab?: string | null;
  current_action?: string | null;
  completed_actions: ActionRecord[];
  errors: string[];
  recovery_attempts: number;
  final_result?: string | null;
}

export interface MemorySnapshot {
  preferences: Record<string, string>;
  current_objective: string;
  observations: string[];
  selected_items: Array<Record<string, unknown>>;
  completed_actions: string[];
  pending_actions: string[];
  conversation_turns: number;
}

export interface ConfirmationRequest {
  request_id: string;
  tool: string;
  arguments: Record<string, unknown>;
  reason: string;
  risk_level: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}
