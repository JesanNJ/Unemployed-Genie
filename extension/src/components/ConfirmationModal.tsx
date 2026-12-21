import { ShieldAlert } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";
import { wsClient } from "../services/websocket";

export function ConfirmationModal() {
  const { pendingConfirmation } = useLayzStore();
  if (!pendingConfirmation) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-layz-surface border border-amber-500/40 p-4 shadow-2xl space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
          <ShieldAlert className="w-5 h-5" />
          Confirmation Required
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">{pendingConfirmation.reason}</p>
        <div className="rounded-lg bg-slate-100 dark:bg-slate-900 p-2 text-[11px] font-mono text-sky-400 overflow-x-auto">
          {pendingConfirmation.tool}({JSON.stringify(pendingConfirmation.arguments)})
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={() => wsClient.sendConfirmation(false)}
            className="px-3 py-1.5 rounded-lg text-xs bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700"
          >
            Deny
          </button>
          <button
            onClick={() => wsClient.sendConfirmation(true)}
            className="px-3 py-1.5 rounded-lg text-xs bg-amber-500 hover:bg-amber-400 text-white font-medium"
          >
            Approve Action
          </button>
        </div>
      </div>
    </div>
  );
}
