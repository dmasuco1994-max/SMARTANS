import React from "react";
import { useApp } from "../../context/AppContext";
import { NavTab } from "../../types";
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
  Shield,
  Search,
  Sun,
  Moon,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    logout,
    setIsSearchOpen,
    servers,
    tickets,
    theme,
    effectiveTheme,
    toggleTheme,
  } = useApp();

  const userRole = currentUser?.role || "USUARIO";
  const isSuperAdmin = userRole === "SUPER_ADMIN";
  const isDirector = userRole === "DIRECTOR";
  const isUsuario = userRole === "USUARIO";

  const criticalServersCount = (servers || []).filter((s) => s.status !== "OPERATIVO").length;
  const pendingTicketsCount = (tickets || []).filter((t) => t.status !== "RESUELTO" && t.status !== "CANCELADO").length;

  interface NavItem {
    id: NavTab;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
    allowedRoles: string[];
    section?: string;
  }

  const navItems: NavItem[] = [
    // Core Executive & Operations
    {
      id: "dashboard",
      label: "Panel de Dirección",
      icon: LayoutDashboard,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
      section: "ESTRATEGIA & DIRECCIÓN",
    },
    {
      id: "tickets",
      label: "Solicitudes & Tickets",
      icon: Ticket,
      badge: pendingTicketsCount > 0 ? pendingTicketsCount : undefined,
      badgeColor: "bg-blue-100 text-blue-700",
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR", "USUARIO"],
      section: isUsuario ? "MI ESPACIO" : "GESTIÓN OPERATIVA",
    },
    {
      id: "projects",
      label: "Proyectos & Desarrollos",
      icon: FolderGit2,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "databank",
      label: "DataBank (Doc IT)",
      icon: BookOpen,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "stock",
      label: "Stock de la Compañía",
      icon: Boxes,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "servers",
      label: "Monitor de Servidores",
      icon: Activity,
      badge: criticalServersCount > 0 ? `${criticalServersCount} alerta` : "Live",
      badgeColor: criticalServersCount > 0 ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-emerald-100 text-emerald-700",
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
    },
    {
      id: "ai_assistant",
      label: "Asistente de IA",
      icon: Sparkles,
      allowedRoles: ["SUPER_ADMIN", "DIRECTOR"],
      section: "INTELIGENCIA & SOPORTE",
    },
    // Admin & Governance
    {
      id: "users_roles",
      label: "Usuarios & Roles",
      icon: Users,
      allowedRoles: ["SUPER_ADMIN"],
      section: "ADMINISTRACIÓN & AUDITORÍA",
    },
    {
      id: "logs",
      label: "Logs de la Plataforma",
      icon: ScrollText,
      allowedRoles: ["SUPER_ADMIN"],
    },
    {
      id: "telegram_settings",
      label: "Telegram & Alertas",
      icon: Send,
      allowedRoles: ["SUPER_ADMIN"],
    },
  ];

  const visibleItems = navItems.filter((item) => (item.allowedRoles || []).includes(userRole));

  return (
    <aside
      id="smartans-sidebar"
      className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between border-r border-slate-800 shrink-0 h-screen sticky top-0 font-sans z-20"
    >
      {/* Top Branding */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 font-black text-lg">
            S
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5 truncate">
              <span>SMARTANS</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                IT
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">Portal de Operaciones</div>
          </div>
        </div>

        {/* Global Search trigger inside Sidebar */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="mt-4 w-full px-3 py-2 bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 rounded-xl text-xs text-slate-400 flex items-center justify-between transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>Buscar en portal...</span>
          </div>
          <kbd className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">⌘K</kbd>
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <React.Fragment key={item.id}>
              {item.section && (
                <div className="pt-3 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {item.section}
                </div>
              )}
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                      isActive ? "bg-white text-blue-700" : item.badgeColor || "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Footer Profile, Theme Switch & Logout */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40 space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Tema Visual
          </div>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-2 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            title="Alternar entre modo claro y oscuro"
          >
            {effectiveTheme === "dark" ? (
              <>
                <Moon className="w-3.5 h-3.5 text-amber-300 fill-amber-300/20" />
                <span className="text-[11px] text-amber-300">Oscuro</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                <span className="text-[11px] text-amber-400">Claro</span>
              </>
            )}
          </button>
        </div>

        <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-200 truncate">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Shield className="w-3 h-3 text-blue-400" />
                <span className="truncate">
                  {currentUser.role === "SUPER_ADMIN"
                    ? "Super Admin"
                    : currentUser.role === "DIRECTOR"
                    ? "Director"
                    : "Usuario"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            title="Cerrar Sesión"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
