import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Bell,
  Search,
  Sparkles,
  Menu,
  ChevronDown,
  UserCheck,
  Check,
  Trash2,
  ExternalLink,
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
    markNotificationAsRead,
    clearAllNotifications,
    setIsMobileMenuOpen,
  } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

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
      className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10 font-sans"
    >
      {/* Left: Mobile hamburger + Active Tab Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight truncate">
            {getTabTitle()}
          </h1>
          <p className="text-[11px] text-slate-500 hidden sm:block truncate">
            SMARTANS Enterprise Operations • Entorno Seguro
          </p>
        </div>
      </div>

      {/* Right: Search, AI button, Notifications & Quick Role Switch */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search button */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs transition-colors cursor-pointer border border-slate-200"
          title="Búsqueda Global (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden md:inline">Buscar...</span>
          <kbd className="hidden md:inline text-[10px] bg-white px-1.5 py-0.5 rounded text-slate-500 border border-slate-300 font-mono">
            ⌘K
          </kbd>
        </button>

        {/* AI Assistant Quick Trigger */}
        {currentUser.role !== "USUARIO" && (
          <button
            onClick={() => setActiveTab("ai_assistant")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all cursor-pointer border border-indigo-200"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">IA IT Copilot</span>
          </button>
        )}

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowRoleMenu(false);
            }}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors relative cursor-pointer"
            title="Notificaciones"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            )}
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
            )}
          </button>

          {showNotifMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-800">
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">Notificaciones</span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                        {unreadCount} nuevas
                      </span>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearAllNotifications}
                      className="text-[11px] text-slate-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Limpiar todo</span>
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No tienes notificaciones pendientes.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          markNotificationAsRead(notif.id);
                          if (notif.linkTab) {
                            if (currentUser.role === "USUARIO") {
                              setActiveTab("tickets");
                            } else {
                              setActiveTab(notif.linkTab as any);
                            }
                          }
                          setShowNotifMenu(false);
                        }}
                        className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors ${
                          !notif.read ? "bg-blue-50/40" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                              {!notif.read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                              )}
                              <span className="truncate">{notif.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(notif.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          {notif.linkTab && (
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowRoleMenu(!showRoleMenu);
              setShowNotifMenu(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 cursor-pointer"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-300 shrink-0"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-800 leading-tight">
                {currentUser.name.split(" ")[0]}
              </div>
              <div className="text-[10px] text-slate-500 leading-none">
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
                className="fixed inset-0 z-40"
                onClick={() => setShowRoleMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-800">
                <div className="p-3 bg-slate-50 border-b border-slate-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Cambiar Perfil (Demo RBAC)
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    Selecciona un perfil para comprobar los permisos de acceso:
                  </div>
                </div>

                <div className="p-2 space-y-1">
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
                          isSelected ? "bg-blue-50 text-blue-900" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {user.role === "SUPER_ADMIN" && (
                                <span className="text-[9px] px-1 py-0.2 bg-purple-100 text-purple-700 rounded font-bold">
                                  Todo
                                </span>
                              )}
                              {user.role === "DIRECTOR" && (
                                <span className="text-[9px] px-1 py-0.2 bg-blue-100 text-blue-700 rounded font-bold">
                                  Estrategia
                                </span>
                              )}
                              {user.role === "USUARIO" && (
                                <span className="text-[9px] px-1 py-0.2 bg-emerald-100 text-emerald-700 rounded font-bold">
                                  Tickets
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">
                              {user.department}
                            </div>
                          </div>
                        </div>

                        {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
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
