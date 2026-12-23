import { Activity, Brain, MessageSquare, Moon, Pause, Play, Settings, Square, Sun } from "lucide-react";
import { useLayzStore } from "../store/useLayzStore";
import { wsClient } from "../services/websocket";

export function Header() {
  const { connected, theme, toggleTheme, activeTab, setActiveTab, agentState } = useLayzStore();
  const isRunning = !["IDLE", "COMPLETED", "ERROR", "PAUSED"].includes(agentState.phase);
  const isPaused = agentState.phase === "PAUSED";

  return (
    <header className="border-b border-white/15 bg-[#003d8f]/60 backdrop-blur-md px-3 py-2.5 text-[#D6F2FF]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/unemployed_genie_logo.jpg"
            alt="Unemployed Genie"
            className="h-8 w-8 rounded-lg object-cover shadow-md shadow-sky-400/30 border border-white/25"
          />
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-genie-serif text-xs text-[#D6F2FF]">Unemployed ✦</span>
              <span className="font-genie-sans text-sm tracking-tight text-white">Genie</span>
              <span
                className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-400" : "bg-rose-400"}`}
                title={connected ? "Backend Connected" : "Backend Disconnected"}
              />
            </div>
            <p className="text-[10px] text-sky-200/80 leading-none mt-0.5">
              Autonomous Web Intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {isRunning && (
            <button
              onClick={() => wsClient.sendControl("pause")}
              className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-amber-400"
              title="Pause Agent"
            >
              <Pause className="w-4 h-4" />
            </button>
          )}
          {isPaused && (
            <button
              onClick={() => wsClient.sendControl("resume")}
              className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-emerald-400"
              title="Resume Agent"
            >
              <Play className="w-4 h-4" />
            </button>
          )}
          {(isRunning || isPaused) && (
            <button
              onClick={() => wsClient.sendControl("stop")}
              className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-rose-500"
              title="Stop Agent"
            >
              <Square className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <nav className="flex gap-1 mt-2.5 bg-slate-100 dark:bg-slate-900/80 p-1 rounded-lg">
        {[
          { id: "chat", label: "Assistant", icon: MessageSquare },
          { id: "dashboard", label: "Execution", icon: Activity },
          { id: "memory", label: "Memory", icon: Brain },
          { id: "settings", label: "Settings", icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as "chat" | "dashboard" | "memory" | "settings")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === id
                ? "bg-white dark:bg-slate-800 text-sky-500 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
