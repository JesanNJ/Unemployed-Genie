import { useLayzStore } from "../store/useLayzStore";
import { speakText } from "./voice";

class LayzWebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;

  connect(customUrl?: string) {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const url = customUrl || useLayzStore.getState().llmConfig.backendWsUrl || "ws://127.0.0.1:8765/ws";
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      useLayzStore.getState().setConnected(true);
      this.sendLlmConfig();
    };

    this.ws.onclose = () => {
      useLayzStore.getState().setConnected(false);
      if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = window.setTimeout(() => this.connect(), 3000);
    };

    this.ws.onerror = () => {
      useLayzStore.getState().setConnected(false);
    };

    this.ws.onmessage = async (event) => {
      const msg = JSON.parse(event.data);
      const store = useLayzStore.getState();

      if (msg.type === "agent_state") {
        store.setAgentState(msg.payload);
      } else if (msg.type === "assistant_message") {
        const content = msg.payload?.content || "";
        store.addMessage("assistant", content);
        if (msg.payload?.speak && store.ttsEnabled) {
          speakText(content);
        }
      } else if (msg.type === "memory_update") {
        store.setMemory(msg.payload);
      } else if (msg.type === "confirmation_request") {
        store.setPendingConfirmation(msg.payload);
      } else if (msg.type === "tool_call") {
        const { call_id, tool, arguments: args } = msg.payload;
        chrome.runtime.sendMessage(
          { type: "LAYZ_TOOL_CALL", tool, args },
          (response) => {
            const result = response?.result || { error: chrome.runtime.lastError?.message || "Tool execution failed" };
            this.send("tool_result", { call_id, result });
          }
        );
      }
    };
  }

  send(type: string, payload: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }

  sendUserMessage(content: string) {
    useLayzStore.getState().addMessage("user", content);
    this.send("user_message", { content });
  }

  sendControl(action: "stop" | "pause" | "resume") {
    this.send("control", { action });
  }

  sendConfirmation(approved: boolean) {
    useLayzStore.getState().setPendingConfirmation(null);
    this.send("confirmation_response", { approved });
  }

  clearMemory(clearPreferences = false) {
    this.send("clear_memory", { clear_preferences: clearPreferences });
  }

  sendLlmConfig() {
    const { apiKey, baseUrl, model } = useLayzStore.getState().llmConfig;
    if (apiKey || baseUrl || model) {
      this.send("configure_llm", { api_key: apiKey, base_url: baseUrl, model });
    }
  }

  reconnect(newUrl?: string) {
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.connect(newUrl);
  }
}

export const wsClient = new LayzWebSocketClient();
