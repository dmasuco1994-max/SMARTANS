import React, { useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { LoginView } from "./components/auth/LoginView";
import { Header } from "./components/common/Header";
import { Sidebar } from "./components/common/Sidebar";
import { MobileNavigation } from "./components/common/MobileNavigation";
import { GlobalSearchModal } from "./components/common/GlobalSearchModal";

import { LeadershipDashboard } from "./components/dashboard/LeadershipDashboard";
import { TicketsABMView } from "./components/tickets/TicketsABMView";
import { ProjectsABMView } from "./components/projects/ProjectsABMView";
import { DataBankABMView } from "./components/databank/DataBankABMView";
import { AIAssistantABMView } from "./components/ai/AIAssistantABMView";
import { StockABMView } from "./components/stock/StockABMView";
import { ServerMonitorView } from "./components/servers/ServerMonitorView";
import { UsersRolesABMView } from "./components/users/UsersRolesABMView";
import { PlatformLogsView } from "./components/logs/PlatformLogsView";
import { TelegramSettingsView } from "./components/telegram/TelegramSettingsView";

export const MainContent: React.FC = () => {
  const { isAuthenticated, activeTab, setActiveTab, currentUser } = useApp();

  // Role Governance & Visibility Guard
  useEffect(() => {
    if (!isAuthenticated) return;

    // 1. Role USUARIO: Only allowed in 'tickets'
    if (currentUser.role === "USUARIO" && activeTab !== "tickets") {
      setActiveTab("tickets");
    }

    // 2. Role DIRECTOR: Not allowed in super-admin governance modules (users_roles, logs, telegram_settings)
    if (
      currentUser.role === "DIRECTOR" &&
      ["users_roles", "logs", "telegram_settings"].includes(activeTab)
    ) {
      setActiveTab("dashboard");
    }
  }, [isAuthenticated, currentUser.role, activeTab, setActiveTab]);

  // If user is not authenticated, show the login page
  if (!isAuthenticated) {
    return <LoginView />;
  }

  const renderActiveView = () => {
    // 1. USUARIO Role
    if (currentUser.role === "USUARIO") {
      return <TicketsABMView />;
    }

    // 2. DIRECTOR & SUPER_ADMIN View Router
    switch (activeTab) {
      case "dashboard":
        return <LeadershipDashboard />;
      case "tickets":
        return <TicketsABMView />;
      case "projects":
        return <ProjectsABMView />;
      case "databank":
        return <DataBankABMView />;
      case "ai_assistant":
        return <AIAssistantABMView />;
      case "stock":
        return <StockABMView />;
      case "servers":
        return <ServerMonitorView />;
      case "users_roles":
        return currentUser.role === "SUPER_ADMIN" ? <UsersRolesABMView /> : <LeadershipDashboard />;
      case "logs":
        return currentUser.role === "SUPER_ADMIN" ? <PlatformLogsView /> : <LeadershipDashboard />;
      case "telegram_settings":
        return currentUser.role === "SUPER_ADMIN" ? <TelegramSettingsView /> : <LeadershipDashboard />;
      default:
        return <LeadershipDashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans antialiased">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <Header />

        {/* Viewport Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50/70 dark:bg-slate-900/60 p-2 sm:p-4 md:p-6 space-y-4 max-w-7xl w-full mx-auto">
          {renderActiveView()}
        </main>

        {/* Desktop Status Footer */}
        <footer className="hidden sm:flex h-9 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0 font-medium select-none">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-700 dark:text-slate-200">Cluster AWS us-east-1 (Prod)</span>
            </div>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <div className="flex items-center gap-1">
              <span>Latencia:</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">18ms</span>
            </div>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <div className="flex items-center gap-1">
              <span>IA Engine:</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">Gemini 3.7 Flash</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span>Uptime:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">99.98%</span>
            </div>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <div className="flex items-center gap-1 font-mono text-slate-600 dark:text-slate-400">
              <span>SMARTANS IT v3.0</span>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Drawer Navigation */}
      <MobileNavigation />

      {/* Global Search Omnibar Modal (Ctrl+K) */}
      <GlobalSearchModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
