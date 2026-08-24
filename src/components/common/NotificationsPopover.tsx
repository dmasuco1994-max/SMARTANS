import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { AppNotification } from "../../types";
import {
  Bell,
  CheckCheck,
  Trash2,
  ExternalLink,
  X,
  Server,
  Ticket as TicketIcon,
  FolderGit2,
  Boxes,
  ShieldAlert,
  Send,
  Info,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Filter,
} from "lucide-react";

interface NotificationsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    notifications,
    currentUser,
    setActiveTab,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    toggleNotificationRead,
    deleteNotification,
    clearAllNotifications,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<"ALL" | "UNREAD" | "CRITICAL">("ALL");

  if (!isOpen) return null;

  const unreadCount = (notifications || []).filter((n) => !n.read).length;
  const criticalCount = (notifications || []).filter(
    (n) => n.priority === "CRITICAL" || n.priority === "HIGH"
  ).length;

  const filteredNotifications = (notifications || []).filter((n) => {
    if (activeFilter === "UNREAD") return !n.read;
    if (activeFilter === "CRITICAL") return n.priority === "CRITICAL" || n.priority === "HIGH";
    return true;
  });

  const getNotificationIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "SERVER":
        return <Server className="w-4 h-4 text-rose-600 shrink-0" />;
      case "TICKET":
        return <TicketIcon className="w-4 h-4 text-amber-600 shrink-0" />;
      case "PROJECT":
        return <FolderGit2 className="w-4 h-4 text-blue-600 shrink-0" />;
      case "STOCK":
        return <Boxes className="w-4 h-4 text-purple-600 shrink-0" />;
      case "SECURITY":
        return <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />;
      case "TELEGRAM":
        return <Send className="w-4 h-4 text-sky-600 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-slate-600 shrink-0" />;
    }
  };

  const getNotificationTypeBadge = (type: AppNotification["type"]) => {
    switch (type) {
      case "SERVER":
        return { label: "Servidores", bg: "bg-rose-100 text-rose-800 border-rose-200" };
      case "TICKET":
        return { label: "Solicitudes", bg: "bg-amber-100 text-amber-800 border-amber-200" };
      case "PROJECT":
        return { label: "Proyectos", bg: "bg-blue-100 text-blue-800 border-blue-200" };
      case "STOCK":
        return { label: "Inventario", bg: "bg-purple-100 text-purple-800 border-purple-200" };
      case "SECURITY":
        return { label: "Seguridad", bg: "bg-red-100 text-red-800 border-red-200" };
      case "TELEGRAM":
        return { label: "Telegram", bg: "bg-sky-100 text-sky-800 border-sky-200" };
      default:
        return { label: "Sistema", bg: "bg-slate-100 text-slate-800 border-slate-200" };
    }
  };

  const getPriorityBadge = (priority: AppNotification["priority"]) => {
    switch (priority) {
      case "CRITICAL":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white animate-pulse">
            Crítica
          </span>
        );
      case "HIGH":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white">
            Alta
          </span>
        );
      default:
        return null;
    }
  };

  const formatTimestamp = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);

      if (diffMins < 1) return "Justo ahora";
      if (diffMins < 60) return `Hace ${diffMins} min`;
      if (diffHours < 24) return `Hace ${diffHours} h`;

      return date.toLocaleDateString([], {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  const handleNotificationClick = (notif: AppNotification) => {
    markNotificationAsRead(notif.id);
    if (notif.linkTab) {
      if (currentUser.role === "USUARIO") {
        setActiveTab("tickets");
      } else {
        setActiveTab(notif.linkTab as any);
      }
    }
    onClose();
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-2xs sm:bg-transparent"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Popover Card - Fully Responsive on Mobile & Desktop */}
      <div
        className="fixed sm:absolute top-14 sm:top-full left-2 right-2 sm:left-auto sm:right-0 mt-1 sm:mt-2 w-auto sm:w-[440px] max-w-[calc(100vw-1rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[620px] text-slate-800 dark:text-slate-200 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header with Title & Action Controls */}
        <div className="p-3.5 sm:p-4 bg-slate-900 text-white border-b border-slate-800 shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2 truncate">
                  <span>Centro de Notificaciones</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white text-[10px] font-bold shrink-0">
                      {unreadCount} nuevas
                    </span>
                  )}
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
              title="Cerrar notificaciones"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Pills & Bulk Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setActiveFilter("ALL")}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  activeFilter === "ALL"
                    ? "bg-white text-slate-900 shadow-2xs font-bold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Todas ({notifications.length})
              </button>
              <button
                onClick={() => setActiveFilter("UNREAD")}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  activeFilter === "UNREAD"
                    ? "bg-white text-slate-900 shadow-2xs font-bold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                No leídas ({unreadCount})
              </button>
              {criticalCount > 0 && (
                <button
                  onClick={() => setActiveFilter("CRITICAL")}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    activeFilter === "CRITICAL"
                      ? "bg-rose-500 text-white font-bold"
                      : "text-rose-300 hover:text-white"
                  }`}
                >
                  Críticas ({criticalCount})
                </button>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsAsRead}
                  className="text-[11px] font-bold text-blue-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                  title="Marcar todas como leídas"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Marcar leídas</span>
                </button>
              )}

              {notifications.length > 0 && (
                <button
                  onClick={clearAllNotifications}
                  className="text-[11px] font-bold text-rose-300 hover:text-rose-200 flex items-center gap-1 transition-colors cursor-pointer"
                  title="Limpiar todo el historial"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Limpiar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Notification List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 p-1 sm:p-2 space-y-1.5">
          {filteredNotifications.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <Bell className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {activeFilter === "UNREAD"
                  ? "No tienes notificaciones sin leer"
                  : activeFilter === "CRITICAL"
                  ? "No hay alertas críticas en este momento"
                  : "Bandeja de notificaciones vacía"}
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-xs mx-auto">
                Las alertas sobre tickets, servidores, hitos y stock aparecerán aquí en tiempo real.
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const typeBadge = getNotificationTypeBadge(notif.type);
              const priorityBadge = getPriorityBadge(notif.priority);

              return (
                <div
                  key={notif.id}
                  className={`p-3 sm:p-3.5 rounded-xl transition-all border ${
                    !notif.read
                      ? "bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-900/50 shadow-2xs"
                      : "bg-white dark:bg-slate-900/90 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-slate-100 dark:border-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700"
                  }`}
                >
                  {/* Item Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div
                        className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                          !notif.read
                            ? "bg-white dark:bg-slate-800 shadow-2xs border border-slate-200 dark:border-slate-700"
                            : "bg-slate-100 dark:bg-slate-800"
                        }`}
                      >
                        {getNotificationIcon(notif.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* Badges row */}
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${typeBadge.bg}`}
                          >
                            {typeBadge.label}
                          </span>
                          {priorityBadge}
                          {!notif.read && (
                            <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                          )}
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-auto font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTimestamp(notif.timestamp)}
                          </span>
                        </div>

                        {/* Title - NEVER Truncated */}
                        <h4
                          onClick={() => handleNotificationClick(notif)}
                          className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 break-words leading-snug hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                        >
                          {notif.title}
                        </h4>

                        {/* Message - NEVER Cut Off, Clean Paragraph */}
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 break-words whitespace-pre-line leading-relaxed">
                          {notif.message}
                        </p>

                        {/* Bottom Actions Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100/80 dark:border-slate-800">
                          {notif.linkTab ? (
                            <button
                              onClick={() => handleNotificationClick(notif)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <span>Ver en {notif.linkTab}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          ) : (
                            <span />
                          )}

                          <div className="flex items-center gap-1 ml-auto">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleNotificationRead(notif.id);
                              }}
                              className={`p-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                                notif.read
                                  ? "text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
                                  : "text-blue-600 dark:text-blue-400 hover:text-blue-700 bg-blue-100/60 dark:bg-blue-950/50"
                              }`}
                              title={notif.read ? "Marcar como no leída" : "Marcar como leída"}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span className="text-[10px] hidden sm:inline">
                                {notif.read ? "No leída" : "Leída"}
                              </span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notif.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                              title="Eliminar notificación"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info ribbon */}
        <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-center text-[10px] text-slate-500 dark:text-slate-400 font-medium shrink-0 flex items-center justify-between px-3">
          <span>SMARTANS Realtime Alert Engine</span>
          <span>{notifications.length} registros</span>
        </div>
      </div>
    </>
  );
};
