import { useState } from "react";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";
import { wsClient } from "../services/websocket";
import { startVoiceRecognition, stopSpeaking, stopVoiceRecognition } from "../services/voice";

export function ChatPanel() {
  const [input, setInput] = useState("");
  const { messages, isListening, ttsEnabled, setTtsEnabled, agentState } = useLayzStore();

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    wsClient.sendUserMessage(trimmed);
    setInput("");
  };

  const toggleMic = () => {
    if (isListening) {
      stopVoiceRecognition();
    } else {
      startVoiceRecognition((transcript) => {
        wsClient.sendUserMessage(transcript);
      });
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                m.role === "user"
                  ? "bg-sky-500 text-white rounded-br-none"
                  : m.role === "system"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700/60"
              }`}
            >
              {m.content}
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5 px-1">{m.timestamp}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 p-2.5 bg-white/70 dark:bg-layz-surface/80">
        <div className="flex items-center justify-between mb-1.5 px-1">
          <span className="text-[10px] font-medium uppercase tracking-wider text-sky-400">
            Phase: {agentState.phase}
          </span>
          <button
            onClick={() => {
              if (ttsEnabled) stopSpeaking();
              setTtsEnabled(!ttsEnabled);
            }}
            className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-200"
            title="Toggle Voice Output"
          >
            {ttsEnabled ? <Volume2 className="w-3.5 h-3.5 text-sky-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            {ttsEnabled ? "Voice On" : "Voice Muted"}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleMic}
            className={`p-2 rounded-lg transition ${
              isListening
                ? "bg-rose-500 text-white animate-pulse"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
            title={isListening ? "Stop Listening" : "Speak Command"}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Tell LAYZ AI what to do..."
            className="flex-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
          />

          <button
            onClick={handleSend}
            className="p-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white transition"
            title="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
