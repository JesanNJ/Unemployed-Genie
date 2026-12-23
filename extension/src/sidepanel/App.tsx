import { useEffect } from "react";
import { Header } from "../components/Header";
import { ChatPanel } from "../components/ChatPanel";
import { ExecutionDashboard } from "../components/ExecutionDashboard";
import { MemoryInspector } from "../components/MemoryInspector";
import { SettingsPanel } from "../components/SettingsPanel";
import { ConfirmationModal } from "../components/ConfirmationModal";
import { FloatingAssistant } from "../components/FloatingAssistant";
import { BackgroundCanvas } from "../components/BackgroundCanvas";
import { useLayzStore } from "../store/useLayzStore";
import { wsClient } from "../services/websocket";

export default function App() {
  const { theme, activeTab } = useLayzStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.get(["layz_llm_config"], (res) => {
        if (res?.layz_llm_config) {
          useLayzStore.getState().setLlmConfig(res.layz_llm_config);
        }
        wsClient.connect();
      });
    } else {
      wsClient.connect();
    }
  }, []);

  return (
    <div className="relative flex flex-col h-screen w-full bg-genie-gradient text-[#E6F7FF] overflow-hidden">
      <BackgroundCanvas />
      <div className="relative z-10 flex flex-col h-full w-full">
        <Header />
        <main className="flex-1 overflow-hidden relative">
          {activeTab === "chat" && <ChatPanel />}
          {activeTab === "dashboard" && <ExecutionDashboard />}
          {activeTab === "memory" && <MemoryInspector />}
          {activeTab === "settings" && <SettingsPanel />}
          <FloatingAssistant />
        </main>
        <ConfirmationModal />
      </div>
    </div>
  );
}
