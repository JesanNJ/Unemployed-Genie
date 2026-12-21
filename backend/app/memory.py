import json
import sqlite3
from pathlib import Path
from typing import Any, Dict, List
from .models import MemorySnapshot

DB_PATH = Path(__file__).resolve().parent.parent / "layz_memory.db"


class MemoryManager:
    """Contextual memory manager with SQLite persistence for preferences and session context."""

    def __init__(self, db_path: Path = DB_PATH) -> None:
        self.db_path = db_path
        self._init_db()
        self.current_objective: str = ""
        self.observations: List[str] = []
        self.selected_items: List[Dict[str, Any]] = []
        self.completed_actions: List[str] = []
        self.pending_actions: List[str] = []
        self.conversation_history: List[Dict[str, str]] = []

    def _init_db(self) -> None:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS preferences (
                    key TEXT PRIMARY KEY,
                    value TEXT NOT NULL
                )
                """
            )
            conn.commit()

    def set_preference(self, key: str, value: str) -> None:
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "INSERT INTO preferences (key, value) VALUES (?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (key, value),
            )
            conn.commit()

    def get_preferences(self) -> Dict[str, str]:
        with sqlite3.connect(self.db_path) as conn:
            rows = conn.execute("SELECT key, value FROM preferences").fetchall()
        return {k: v for k, v in rows}

    def add_observation(self, obs: str) -> None:
        self.observations.append(obs)
        if len(self.observations) > 30:
            self.observations = self.observations[-30:]

    def add_selected_item(self, item: Dict[str, Any]) -> None:
        self.selected_items.append(item)

    def add_completed_action(self, action_desc: str) -> None:
        self.completed_actions.append(action_desc)

    def add_message(self, role: str, content: str) -> None:
        self.conversation_history.append({"role": role, "content": content})
        if len(self.conversation_history) > 40:
            self.conversation_history = self.conversation_history[-40:]

    def snapshot(self) -> MemorySnapshot:
        return MemorySnapshot(
            preferences=self.get_preferences(),
            current_objective=self.current_objective,
            observations=self.observations[-10:],
            selected_items=self.selected_items,
            completed_actions=self.completed_actions[-15:],
            pending_actions=self.pending_actions,
            conversation_turns=len(self.conversation_history),
        )

    def clear(self, clear_preferences: bool = False) -> None:
        self.current_objective = ""
        self.observations.clear()
        self.selected_items.clear()
        self.completed_actions.clear()
        self.pending_actions.clear()
        self.conversation_history.clear()
        if clear_preferences:
            with sqlite3.connect(self.db_path) as conn:
                conn.execute("DELETE FROM preferences")
                conn.commit()
