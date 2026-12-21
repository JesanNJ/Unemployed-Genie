import { Trash2 } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";
import { wsClient } from "../services/websocket";

export function MemoryInspector() {
  const { memory } = useLayzStore();

  return (
    <div className="p-3 space-y-3 overflow-y-auto h-full text-xs">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Contextual Memory</h2>
        <button
          onClick={() => wsClient.clearMemory(false)}
          className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 text-[11px]"
        >
          <Trash2 className="w-3 h-3" /> Clear Session
        </button>
      </div>

      {!memory ? (
        <p className="text-slate-400">Connecting to memory store...</p>
      ) : (
        <div className="space-y-2.5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Current Objective</span>
            <p className="mt-0.5 text-slate-700 dark:text-slate-200">
              {memory.current_objective || "None"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">User Preferences</span>
            <pre className="mt-1 text-[11px] text-sky-400 overflow-x-auto">
              {JSON.stringify(memory.preferences, null, 2)}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Recent Observations ({memory.observations.length})
            </span>
            <ul className="mt-1 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              {memory.observations.map((obs, i) => (
                <li key={i} className="truncate">• {obs}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
