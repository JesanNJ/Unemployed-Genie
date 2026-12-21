from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class AgentPhase(str, Enum):
    IDLE = "IDLE"
    UNDERSTAND = "UNDERSTAND"
    REASON = "REASON"
    PLAN = "PLAN"
    ACT = "ACT"
    OBSERVE = "OBSERVE"
    VERIFY = "VERIFY"
    REPLAN = "REPLAN"
    PAUSED = "PAUSED"
    AWAITING_CONFIRMATION = "AWAITING_CONFIRMATION"
    COMPLETED = "COMPLETED"
    ERROR = "ERROR"


class PlanStep(BaseModel):
    id: str
    description: str
    status: str = "pending"  # pending | in_progress | completed | failed | skipped


class ActionRecord(BaseModel):
    step: int
    tool: str
    arguments: Dict[str, Any] = Field(default_factory=dict)
    result_summary: str = ""
    success: bool = True
    timestamp: str


class AgentState(BaseModel):
    phase: AgentPhase = AgentPhase.IDLE
    objective: str = ""
    reasoning_summary: str = ""
    plan: List[PlanStep] = Field(default_factory=list)
    active_tab: Optional[str] = None
    current_action: Optional[str] = None
    completed_actions: List[ActionRecord] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)
    recovery_attempts: int = 0
    final_result: Optional[str] = None


class MemorySnapshot(BaseModel):
    preferences: Dict[str, str] = Field(default_factory=dict)
    current_objective: str = ""
    observations: List[str] = Field(default_factory=list)
    selected_items: List[Dict[str, Any]] = Field(default_factory=list)
    completed_actions: List[str] = Field(default_factory=list)
    pending_actions: List[str] = Field(default_factory=list)
    conversation_turns: int = 0


class ConfirmationRequest(BaseModel):
    request_id: str
    tool: str
    arguments: Dict[str, Any]
    reason: str
    risk_level: str = "high"
