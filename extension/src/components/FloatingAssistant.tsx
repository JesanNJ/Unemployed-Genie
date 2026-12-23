import { Sparkles, X } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";

export function FloatingAssistant() {
  const { floatingOpen, setFloatingOpen, agentState } = useLayzStore();

  return (
    <div className="fixed bottom-16 right-3 z-40">
      {floatingOpen ? (
        <div className="w-60 rounded-2xl border border-sky-500/30 bg-white/95 dark:bg-layz-surface/95 backdrop-blur p-3 shadow-xl text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#7CE8FF] flex items-center gap-1.5">
              <img src="/unemployed_genie_logo.jpg" alt="Genie" className="w-4 h-4 rounded-full object-cover" />
              <span className="font-genie-serif">Unemployed</span> <span className="font-genie-sans">Genie</span>
            </span>
            <button onClick={() => setFloatingOpen(false)} className="text-slate-300 hover:text-white">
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
          className="h-10 w-10 rounded-full border border-white/30 shadow-lg shadow-sky-400/40 overflow-hidden hover:scale-105 transition"
          title="Unemployed Genie"
        >
          <img src="/unemployed_genie_logo.jpg" alt="Unemployed Genie" className="h-full w-full object-cover" />
        </button>
      )}
    </div>
  );
}
