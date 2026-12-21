import asyncio
import json
import uuid
from typing import Any, Dict

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from .agent import AutonomousAgent
from .config import settings
from .memory import MemoryManager

app = FastAPI(title="LAYZ AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

memory_manager = MemoryManager()


@app.get("/health")
async def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "model": settings.openai_model,
        "openai_configured": bool(settings.openai_api_key),
    }


@app.get("/memory")
async def get_memory() -> Dict[str, Any]:
    return memory_manager.snapshot().model_dump()


@app.delete("/memory")
async def clear_memory(clear_preferences: bool = False) -> Dict[str, str]:
    memory_manager.clear(clear_preferences=clear_preferences)
    return {"status": "cleared"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    await websocket.accept()
    pending_tool_futures: Dict[str, asyncio.Future] = {}
    current_task: asyncio.Task | None = None

    async def send_event(event: Dict[str, Any]) -> None:
        await websocket.send_text(json.dumps(event))

    async def execute_browser_tool(tool_name: str, args: Dict[str, Any]) -> Dict[str, Any]:
        call_id = str(uuid.uuid4())
        loop = asyncio.get_running_loop()
        fut = loop.create_future()
        pending_tool_futures[call_id] = fut
        await send_event(
            {
                "type": "tool_call",
                "payload": {"call_id": call_id, "tool": tool_name, "arguments": args},
            }
        )
        try:
            return await asyncio.wait_for(fut, timeout=25.0)
        except asyncio.TimeoutError:
            pending_tool_futures.pop(call_id, None)
            return {"error": f"Browser tool '{tool_name}' timed out after 25s."}

    agent = AutonomousAgent(
        memory=memory_manager,
        send_event=send_event,
        execute_browser_tool=execute_browser_tool,
    )

    await send_event({"type": "memory_update", "payload": memory_manager.snapshot().model_dump()})

    try:
        while True:
            raw = await websocket.receive_text()
            msg = json.loads(raw)
            msg_type = msg.get("type")
            payload = msg.get("payload", {})

            if msg_type == "user_message":
                instruction = str(payload.get("content", "")).strip()
                if instruction:
                    if current_task and not current_task.done():
                        agent.request_stop()
                    current_task = asyncio.create_task(agent.run_task(instruction))

            elif msg_type == "tool_result":
                call_id = payload.get("call_id")
                fut = pending_tool_futures.pop(call_id, None)
                if fut and not fut.done():
                    fut.set_result(payload.get("result", {}))

            elif msg_type == "control":
                action = payload.get("action")
                if action == "stop":
                    agent.request_stop()
                elif action == "pause":
                    agent.pause()
                elif action == "resume":
                    agent.resume()

            elif msg_type == "confirmation_response":
                agent.resolve_confirmation(bool(payload.get("approved", False)))

            elif msg_type == "set_preference":
                key = str(payload.get("key", "")).strip()
                val = str(payload.get("value", "")).strip()
                if key:
                    memory_manager.set_preference(key, val)
                    await send_event({"type": "memory_update", "payload": memory_manager.snapshot().model_dump()})

            elif msg_type == "clear_memory":
                memory_manager.clear(clear_preferences=bool(payload.get("clear_preferences", False)))
                await send_event({"type": "memory_update", "payload": memory_manager.snapshot().model_dump()})

            elif msg_type == "configure_llm":
                agent.configure_llm(
                    api_key=str(payload.get("api_key", "")).strip(),
                    base_url=str(payload.get("base_url", "")).strip(),
                    model=str(payload.get("model", "")).strip(),
                )
                await send_event({"type": "llm_configured", "payload": {"model": agent.model_name}})

    except WebSocketDisconnect:
        agent.request_stop()
