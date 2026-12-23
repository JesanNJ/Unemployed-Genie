import { useState } from "react";
import { Check, KeyRound, Server } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";
import { wsClient } from "../services/websocket";

const PROVIDER_PRESETS: Record<string, { label: string; baseUrl: string; model: string }> = {
  openai: { label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o" },
  gemini: {
    label: "Google Gemini (OpenAI Compat)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    model: "gemini-2.0-flash",
  },
  groq: { label: "Groq", baseUrl: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" },
  openrouter: { label: "OpenRouter (Claude, GPT, etc.)", baseUrl: "https://openrouter.ai/api/v1", model: "anthropic/claude-3.5-sonnet" },
  together: { label: "Together AI", baseUrl: "https://api.together.xyz/v1", model: "meta-llama/Llama-3.3-70B-Instruct-Turbo" },
  custom: { label: "Custom OpenAI-Compatible", baseUrl: "", model: "" },
};

export function SettingsPanel() {
  const { llmConfig, setLlmConfig } = useLayzStore();
  const [saved, setSaved] = useState(false);

  const handleProviderChange = (provider: string) => {
    const preset = PROVIDER_PRESETS[provider];
    if (preset && provider !== "custom") {
      setLlmConfig({ provider, baseUrl: preset.baseUrl, model: preset.model });
    } else {
      setLlmConfig({ provider });
    }
  };

  const handleSave = () => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.set({ layz_llm_config: llmConfig });
    } else {
      localStorage.setItem("layz_llm_config", JSON.stringify(llmConfig));
    }
    wsClient.reconnect(llmConfig.backendWsUrl);
    wsClient.sendLlmConfig();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-3 space-y-3 overflow-y-auto h-full text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-2">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
          <Server className="w-3.5 h-3.5 text-sky-400" />
          Backend WebSocket (Local or Render)
        </div>
        <input
          type="text"
          value={llmConfig.backendWsUrl}
          onChange={(e) => setLlmConfig({ backendWsUrl: e.target.value })}
          placeholder="wss://layz-ai-backend.onrender.com/ws"
          className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
        <p className="text-[10px] text-slate-400">
          Use <code className="text-sky-400">ws://127.0.0.1:8765/ws</code> locally or{" "}
          <code className="text-sky-400">wss://your-app.onrender.com/ws</code> on Render.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
          <KeyRound className="w-3.5 h-3.5 text-sky-400" />
          AI Provider & API Endpoint
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Provider</label>
          <select
            value={llmConfig.provider}
            onChange={(e) => handleProviderChange(e.target.value)}
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
          >
            {Object.entries(PROVIDER_PRESETS).map(([key, p]) => (
              <option key={key} value={key}>{p.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">API Base URL</label>
          <input
            type="text"
            value={llmConfig.baseUrl}
            readOnly={llmConfig.provider !== "custom"}
            onChange={(e) => setLlmConfig({ baseUrl: e.target.value })}
            placeholder="https://api.openai.com/v1"
            className={`w-full border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs ${
              llmConfig.provider !== "custom"
                ? "bg-slate-200/60 dark:bg-slate-900/50 text-slate-400 cursor-not-allowed"
                : "bg-white dark:bg-slate-950"
            }`}
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Model</label>
          <input
            type="text"
            value={llmConfig.model}
            onChange={(e) => setLlmConfig({ model: e.target.value })}
            placeholder="gpt-4o"
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">API Key</label>
          <input
            type="password"
            value={llmConfig.apiKey}
            onChange={(e) => setLlmConfig({ apiKey: e.target.value })}
            placeholder="sk-... (stored locally in browser)"
            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-medium flex items-center justify-center gap-1.5 transition"
      >
        {saved ? <Check className="w-4 h-4" /> : null}
        {saved ? "Saved & Reconnected!" : "Save & Connect"}
      </button>
    </div>
  );
}
