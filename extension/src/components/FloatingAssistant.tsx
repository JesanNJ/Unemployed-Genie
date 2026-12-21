import { Sparkles, X } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";

export function FloatingAssistant() {
  const { floatingOpen, setFloatingOpen, agentState } = useLayzStore();

  return (
    <div className="fixed bottom-16 right-3 z-40">
      {floatingOpen ? (
        <div className="w-60 rounded-2xl border border-sky-500/30 bg-white/95 dark:bg-layz-surface/95 backdrop-blur p-3 shadow-xl text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sky-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> LAYZ Pulse
            </span>
            <button onClick={() => setFloatingOpen(false)} className="text-slate-400 hover:text-slate-200">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-300">
            Status: <span className="font-semibold text-sky-400">{agentState.phase}</span>
          </p>
          <p className="text-[11px] text-slate-400 truncate">{agentState.reasoning_summary}</p>
        </div>
      ) : (
        <button
          onClick={() => setFloatingOpen(true)}
          className="h-9 w-9 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-sky-500/30 flex items-center justify-center hover:scale-105 transition"
          title="LAYZ Floating Assistant"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
