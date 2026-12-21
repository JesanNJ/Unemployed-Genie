import { AlertTriangle, CheckCircle2, Circle, Loader2, RotateCcw } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";

export function ExecutionDashboard() {
  const { agentState } = useLayzStore();

  return (
    <div className="p-3 space-y-3 overflow-y-auto h-full text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Agent State</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
            {agentState.phase}
          </span>
        </div>
        <p className="font-medium text-slate-800 dark:text-slate-100">
          {agentState.objective || "No active objective"}
        </p>
        <p className="text-slate-500 dark:text-slate-400">{agentState.reasoning_summary}</p>
        {agentState.active_tab && (
          <p className="text-[11px] text-sky-400 truncate">Tab: {agentState.active_tab}</p>
        )}
        {agentState.current_action && (
          <p className="text-[11px] text-indigo-400 font-mono truncate">
            Action: {agentState.current_action}
          </p>
        )}
      </div>

      {agentState.plan.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
          <h3 className="text-[10px] uppercase tracking-wider text-slate-400 mb-2">Dynamic Plan</h3>
          <div className="space-y-1.5">
            {agentState.plan.map((step) => (
              <div key={step.id} className="flex items-start gap-2">
                {step.status === "completed" ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                ) : step.status === "in_progress" ? (
                  <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin mt-0.5 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                )}
                <span className="text-slate-700 dark:text-slate-300">{step.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {agentState.completed_actions.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
          <h3 className="text-[10px] uppercase tracking-wider text-slate-400 mb-2">
            Completed Actions ({agentState.completed_actions.length})
          </h3>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {agentState.completed_actions.map((act, idx) => (
              <div key={idx} className="text-[11px] border-b border-slate-200/50 dark:border-slate-800 pb-1">
                <span className="font-mono text-sky-400">#{act.step} {act.tool}</span>
                <p className="text-slate-500 dark:text-slate-400 truncate">{act.result_summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {(agentState.errors.length > 0 || agentState.recovery_attempts > 0) && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-rose-400 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            Errors & Recovery ({agentState.recovery_attempts} attempts)
          </div>
          {agentState.errors.map((err, i) => (
            <p key={i} className="text-[11px] text-rose-300 flex items-center gap-1">
              <RotateCcw className="w-3 h-3 shrink-0" /> {err}
            </p>
          ))}
        </div>
      )}

      {agentState.final_result && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
          <h3 className="text-[10px] uppercase tracking-wider text-emerald-400 mb-1">Final Result</h3>
          <p className="text-slate-700 dark:text-slate-200">{agentState.final_result}</p>
        </div>
      )}
    </div>
  );
}
