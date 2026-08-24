import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { NavTab } from "../../types";
import { NotificationsPopover } from "./NotificationsPopover";
import {
  LayoutDashboard,
  Ticket,
  FolderGit2,
  BookOpen,
  Sparkles,
  Boxes,
  Activity,
  Users,
  ScrollText,
  Send,
  LogOut,
  X,
  Shield,
  Bell,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";

export const MobileNavigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    logout,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    servers,
    tickets,
    notifications,
    theme,
    effectiveTheme,
    setTheme,
    toggleTheme,
  } = useApp();

  const [showNotifMenu, setShowNotifMenu] = useState(false);

  if (!isMobileMenuOpen) return null;

  const userRole = currentUser?.role || "USUARIO";
  const criticalServersCount = (servers || []).filter((s) => s.status !== "OPERATIVO").length;
  const pendingTicketsCount = (tickets || []).filter((t) => t.status !== "RESUELTO" && t.status !== "CANCELADO").length;
  const unreadNotifCount = (notifications || []).filter((n) => !n.read).length;

  const navItems = [
    {
      id: "dashboard" as NavTab,
      label: "Panel de Dirección",
      icon: LayoutDashboard,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "tickets" as NavTab,
      label: "Solicitudes & Tickets",
      icon: Ticket,
      badge: pendingTicketsCount > 0 ? pendingTicketsCount : undefined,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR", "USUARIO"],
    },
    {
      id: "projects" as NavTab,
      label: "Proyectos & Desarrollos",
      icon: FolderGit2,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "databank" as NavTab,
      label: "DataBank (Doc IT)",
      icon: BookOpen,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "stock" as NavTab,
      label: "Stock de la Compañía",
      icon: Boxes,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "servers" as NavTab,
      label: "Monitor de Servidores",
      icon: Activity,
      badge: criticalServersCount > 0 ? `${criticalServersCount} alerta` : undefined,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "ai_assistant" as NavTab,
      label: "Asistente de IA (Gemini)",
      icon: Sparkles,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "users_roles" as NavTab,
      label: "Usuarios & Roles (RBAC)",
      icon: Users,
      allowedRoles: ["SUPER_ADMIN"],
    },
    {
      id: "logs" as NavTab,
      label: "Logs de la Plataforma",
      icon: ScrollText,
      allowedRoles: ["SUPER_ADMIN"],
    },
    {
      id: "telegram_settings" as NavTab,
      label: "Telegram & Alertas",
      icon: Send,
      allowedRoles: ["SUPER_ADMIN"],
    },
  ];

  const visibleItems = navItems.filter((item) => (item.allowedRoles || []).includes(userRole));

  const handleSelect = (tab: NavTab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Drawer Content */}
      <div className="relative w-4/5 max-w-xs bg-slate-900 text-slate-300 flex flex-col justify-between h-full p-4 z-10 shadow-2xl border-r border-slate-800">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-base shadow-md">
                S
              </div>
              <div>
                <div className="text-xs font-bold text-white">SMARTANS IT</div>
                <div className="text-[10px] text-slate-400">Portal Operativo</div>
              </div>
            </div>

            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav List */}
          <div className="py-4 space-y-1.5 overflow-y-auto max-h-[60vh]">
            {/* Quick Notifications Button */}
            <button
              onClick={() => setShowNotifMenu(true)}
              className="w-full p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/60 mb-2"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Bell className="w-4 h-4 text-blue-400" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full" />
                  )}
                </div>
                <span>Notificaciones</span>
              </div>
              {unreadNotifCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500 text-white">
                  {unreadNotifCount} nuevas
                </span>
              )}
            </button>

            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-slate-800 text-slate-200">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer User Info & Theme Switcher */}
        <div className="pt-3 border-t border-slate-800 space-y-2.5">
          {/* Theme selector pills */}
          <div className="flex items-center justify-between bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 pl-2">Tema</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setTheme("light")}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  theme === "light"
                    ? "bg-amber-500 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Modo Claro"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  theme === "dark"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Modo Oscuro"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTheme("system")}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  theme === "system"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Automático"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-700"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400 truncate">{currentUser.department}</div>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              setIsMobileMenuOpen(false);
            }}
            className="w-full py-2 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer border border-rose-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      <NotificationsPopover
        isOpen={showNotifMenu}
        onClose={() => setShowNotifMenu(false)}
      />
    </div>
  );
};
