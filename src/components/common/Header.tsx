import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { NotificationsPopover } from "./NotificationsPopover";
import {
  Bell,
  Search,
  Sparkles,
  Menu,
  ChevronDown,
  UserCheck,
  Check,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";

export const Header: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    users,
    quickLoginAs,
    setIsSearchOpen,
    notifications,
    setIsMobileMenuOpen,
    theme,
    effectiveTheme,
    setTheme,
    toggleTheme,
  } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  const getTabTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return "Panel de Dirección & Desempeño IT";
      case "tickets":
        return "Gestión de Solicitudes & Tickets";
      case "projects":
        return "Proyectos & Desarrollos de Software";
      case "databank":
        return "DataBank • Documentación del Sector IT";
      case "ai_assistant":
        return "Asistente de Inteligencia Artificial (Gemini 3.7)";
      case "stock":
        return "Stock e Inventario de Hardware & Software";
      case "servers":
        return "Monitor de Servicios & Servidores en Vivo";
      case "users_roles":
        return "Administración de Usuarios & Roles (RBAC)";
      case "logs":
        return "Logs de Auditoría & Trazabilidad de la Plataforma";
      case "telegram_settings":
        return "Notificaciones & Configuración de Telegram Bot";
      default:
        return "Portal SMARTANS IT";
    }
  };

  return (
    <header
      id="smartans-header"
      className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-20 font-sans transition-colors"
    >
      {/* Left: Mobile hamburger + Active Tab Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          title="Menú de navegación"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 tracking-tight truncate">
            {getTabTitle()}
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block truncate">
            SMARTANS Enterprise Operations • Entorno Seguro
          </p>
        </div>
      </div>

      {/* Right: Search, Theme Toggle, AI button, Notifications & Quick Role Switch */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Global Search button */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
          title="Búsqueda Global (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span className="hidden md:inline">Buscar...</span>
          <kbd className="hidden md:inline text-[10px] bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Theme Selector (Modo Oscuro / Claro / Sistema) */}
        <div className="relative">
          <button
            onClick={() => {
              setShowThemeMenu(!showThemeMenu);
              setShowRoleMenu(false);
              setShowNotifMenu(false);
            }}
            className={`p-2 rounded-xl transition-all relative cursor-pointer border ${
              effectiveTheme === "dark"
                ? "bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700 hover:text-amber-200"
                : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 hover:text-slate-900"
            }`}
            title={`Tema: ${theme === "system" ? "Automático" : theme === "dark" ? "Modo Oscuro" : "Modo Claro"}`}
            aria-label="Cambiar tema de color"
          >
            {effectiveTheme === "dark" ? (
              <Moon className="w-4 h-4 text-amber-300 fill-amber-300/20 animate-in fade-in duration-200" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 fill-amber-500/20 animate-in fade-in duration-200" />
            )}
          </button>

          {showThemeMenu && (
            <>
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setShowThemeMenu(false)}
              />
              <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden text-slate-800 dark:text-slate-200 animate-in fade-in zoom-in-95 duration-100 p-1.5 space-y-1">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                  Apariencia del Portal
                </div>

                <button
                  onClick={() => {
                    setTheme("light");
                    setShowThemeMenu(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    theme === "light"
                      ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 font-bold"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>Modo Claro</span>
                  </div>
                  {theme === "light" && <Check className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
                </button>

                <button
                  onClick={() => {
                    setTheme("dark");
                    setShowThemeMenu(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    theme === "dark"
                      ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-bold"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Moon className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                    <span>Modo Oscuro</span>
                  </div>
                  {theme === "dark" && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                </button>

                <button
                  onClick={() => {
                    setTheme("system");
                    setShowThemeMenu(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    theme === "system"
                      ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-bold"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Monitor className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                    <span>Automático (SO)</span>
                  </div>
                  {theme === "system" && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* AI Assistant Quick Trigger */}
        {currentUser.role !== "USUARIO" && (
          <button
            onClick={() => setActiveTab("ai_assistant")}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold transition-all cursor-pointer border border-indigo-200 dark:border-indigo-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">IA Copilot</span>
          </button>
        )}

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowRoleMenu(false);
              setShowThemeMenu(false);
            }}
            className={`p-2 rounded-xl transition-colors relative cursor-pointer ${
              showNotifMenu
                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
            title="Notificaciones y Alertas"
            aria-label="Abrir centro de notificaciones"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            )}
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
            )}
          </button>

          <NotificationsPopover
            isOpen={showNotifMenu}
            onClose={() => setShowNotifMenu(false)}
          />
        </div>

        {/* User Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowRoleMenu(!showRoleMenu);
              setShowNotifMenu(false);
              setShowThemeMenu(false);
            }}
            className="flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700 cursor-pointer"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                {currentUser.name.split(" ")[0]}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                {currentUser.role === "SUPER_ADMIN"
                  ? "Super Admin"
                  : currentUser.role === "DIRECTOR"
                  ? "Director"
                  : "Usuario"}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showRoleMenu && (
            <>
              <div
                className="fixed inset-0 z-40 bg-slate-950/20 sm:bg-transparent"
                onClick={() => setShowRoleMenu(false)}
              />
              <div className="fixed sm:absolute top-14 sm:top-full left-2 right-2 sm:left-auto sm:right-0 mt-1 sm:mt-2 w-auto sm:w-72 max-w-[calc(100vw-1rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-800 dark:text-slate-200 animate-in fade-in zoom-in-95 duration-100">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Cambiar Perfil (Demo RBAC)
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    Selecciona un perfil para comprobar los permisos de acceso:
                  </div>
                </div>

                <div className="p-2 space-y-1 max-h-[60vh] overflow-y-auto">
                  {users.map((user) => {
                    const isSelected = user.id === currentUser.id;
                    return (
                      <button
                        key={user.id}
                        onClick={() => {
                          quickLoginAs(user);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full p-2 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-300"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {user.role === "SUPER_ADMIN" && (
                                <span className="text-[9px] px-1 py-0.2 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded font-bold">
                                  Todo
                                </span>
                              )}
                              {user.role === "DIRECTOR" && (
                                <span className="text-[9px] px-1 py-0.2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded font-bold">
                                  Estrategia
                                </span>
                              )}
                              {user.role === "USUARIO" && (
                                <span className="text-[9px] px-1 py-0.2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded font-bold">
                                  Tickets
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {user.department}
                            </div>
                          </div>
                        </div>

                        {isSelected && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
