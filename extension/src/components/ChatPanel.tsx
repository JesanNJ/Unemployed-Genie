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

        {!["IDLE", "COMPLETED", "ERROR", "PAUSED"].includes(agentState.phase) && (
          <div className="flex items-start">
            <div className="bg-slate-800/80 border border-white/15 rounded-2xl rounded-bl-none px-3.5 py-2.5 flex items-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7CE8FF] animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#7CE8FF] animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#7CE8FF] animate-bounce" />
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/15 p-2.5 bg-[#003d8f]/60 backdrop-blur-md">
        {isListening && (
          <div className="mb-2 flex items-center justify-center gap-2 rounded-lg bg-[#7CE8FF]/15 border border-[#7CE8FF]/40 py-1.5 px-3 text-xs text-[#7CE8FF]">
            <div className="flex items-center gap-0.5 h-3.5">
              <span className="w-0.5 h-2 bg-[#7CE8FF] rounded-full animate-pulse" />
              <span className="w-0.5 h-3.5 bg-[#7CE8FF] rounded-full animate-bounce [animation-delay:-0.2s]" />
              <span className="w-0.5 h-2.5 bg-[#7CE8FF] rounded-full animate-bounce [animation-delay:-0.1s]" />
              <span className="w-0.5 h-3.5 bg-[#7CE8FF] rounded-full animate-bounce" />
              <span className="w-0.5 h-2 bg-[#7CE8FF] rounded-full animate-pulse" />
            </div>
            <span className="font-medium">Listening... speak now</span>
          </div>
        )}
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
            placeholder="Ask Unemployed Genie anything..."
            className="flex-1 bg-[#002f6c]/70 border border-white/20 text-white placeholder-sky-200/60 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#7CE8FF]"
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
