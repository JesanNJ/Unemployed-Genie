import { create } from "zustand";
import { AgentState, ChatMessage, ConfirmationRequest, MemorySnapshot } from "../types";

export interface LlmConfig {
  backendWsUrl: string;
  provider: string;
  baseUrl: string;
  model: string;
  apiKey: string;
}

interface LayzStore {
  connected: boolean;
  theme: "dark" | "light";
  activeTab: "chat" | "dashboard" | "memory" | "settings";
  floatingOpen: boolean;
  voiceEnabled: boolean;
  ttsEnabled: boolean;
  isListening: boolean;
  messages: ChatMessage[];
  agentState: AgentState;
  memory: MemorySnapshot | null;
  pendingConfirmation: ConfirmationRequest | null;
  llmConfig: LlmConfig;

  setConnected: (connected: boolean) => void;
  toggleTheme: () => void;
  setActiveTab: (tab: "chat" | "dashboard" | "memory" | "settings") => void;
  setLlmConfig: (config: Partial<LlmConfig>) => void;
  setFloatingOpen: (open: boolean) => void;
  setVoiceEnabled: (enabled: boolean) => void;
  setTtsEnabled: (enabled: boolean) => void;
  setIsListening: (listening: boolean) => void;
  addMessage: (role: "user" | "assistant" | "system", content: string) => void;
  setAgentState: (state: AgentState) => void;
  setMemory: (memory: MemorySnapshot) => void;
  setPendingConfirmation: (req: ConfirmationRequest | null) => void;
  clearMessages: () => void;
}

const initialAgentState: AgentState = {
  phase: "IDLE",
  objective: "",
  reasoning_summary: "Ready for your command.",
  plan: [],
  completed_actions: [],
  errors: [],
  recovery_attempts: 0,
};

export const useLayzStore = create<LayzStore>((set) => ({
  connected: false,
  theme: "dark",
  activeTab: "chat",
  floatingOpen: false,
  voiceEnabled: true,
  ttsEnabled: true,
  isListening: false,
  messages: [
    {
      id: "welcome",
      role: "assistant",
      content: "LAYZ AI online. You Think It. LAYZ Does It. What would you like me to accomplish?",
      timestamp: new Date().toLocaleTimeString(),
    },
  ],
  agentState: initialAgentState,
  memory: null,
  pendingConfirmation: null,
  llmConfig: {
    backendWsUrl: "ws://127.0.0.1:8765/ws",
    provider: "openai",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o",
    apiKey: "",
  },

  setConnected: (connected) => set({ connected }),
  toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
  setActiveTab: (activeTab) => set({ activeTab }),
  setLlmConfig: (config) => set((s) => ({ llmConfig: { ...s.llmConfig, ...config } })),
  setFloatingOpen: (floatingOpen) => set({ floatingOpen }),
  setVoiceEnabled: (voiceEnabled) => set({ voiceEnabled }),
  setTtsEnabled: (ttsEnabled) => set({ ttsEnabled }),
  setIsListening: (isListening) => set({ isListening }),
  addMessage: (role, content) =>
    set((s) => ({
      messages: [
        ...s.messages,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          content,
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    })),
  setAgentState: (agentState) => set({ agentState }),
  setMemory: (memory) => set({ memory }),
  setPendingConfirmation: (pendingConfirmation) => set({ pendingConfirmation }),
  clearMessages: () => set({ messages: [] }),
}));
