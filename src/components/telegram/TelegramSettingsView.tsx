import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Send,
  Bot,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Key,
  MessageSquare,
  Eye,
  EyeOff,
  Shield,
  Lock,
} from "lucide-react";

export const TelegramSettingsView: React.FC = () => {
  const { telegramConfig, updateTelegramConfig, sendTelegramTestMessage, currentUser, addLog } = useApp();

  const [botToken, setBotToken] = useState(telegramConfig.botToken);
  const [chatId, setChatId] = useState(telegramConfig.chatId);
  const [botUsername, setBotUsername] = useState(telegramConfig.botUsername);
  const [enabled, setEnabled] = useState(telegramConfig.enabled);
  const [notifyOnCriticalTicket, setNotifyOnCriticalTicket] = useState(telegramConfig.notifyOnCriticalTicket);
  const [notifyOnServerDown, setNotifyOnServerDown] = useState(telegramConfig.notifyOnServerDown);
  const [notifyOnProjectMilestone, setNotifyOnProjectMilestone] = useState(telegramConfig.notifyOnProjectMilestone);
  const [notifyOnPlatformAlerts, setNotifyOnPlatformAlerts] = useState(telegramConfig.notifyOnPlatformAlerts);

  const [showToken, setShowToken] = useState(false);
  const [testStatus, setTestStatus] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const isSuperAdmin = currentUser?.role === "SUPER_ADMIN";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      setTestStatus("⚠️ Permiso denegado: Solo el rol SUPER_ADMIN puede modificar credenciales de integración.");
      return;
    }

    updateTelegramConfig({
      botToken,
      chatId,
      botUsername,
      enabled,
      notifyOnCriticalTicket,
      notifyOnServerDown,
      notifyOnProjectMilestone,
      notifyOnPlatformAlerts,
    });

    addLog({
      module: "TELEGRAM",
      action: "ACTUALIZAR_CONFIGURACION",
      severity: "INFO",
      details: `Configuración de Telegram actualizada por ${currentUser.name} (Notificaciones: ${enabled ? "Activas" : "Inactivas"})`,
    });

    setTestStatus("✅ Configuración de Telegram guardada y auditada exitosamente.");
    setTimeout(() => setTestStatus(null), 4000);
  };

  const handleSendTestMessage = async () => {
    setIsTesting(true);
    setTestStatus(null);
    try {
      const res = await sendTelegramTestMessage();
      if (res.success) {
        setTestStatus(`✅ ${res.message}`);
      } else {
        setTestStatus(`⚠️ ${res.message}`);
      }
    } catch (err: any) {
      setTestStatus(`⚠️ Error: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto font-sans">
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Send className="w-5 h-5 text-blue-600" />
          <span>Integración de Notificaciones en Tiempo Real & Telegram Bot</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Conecta un Bot de Telegram o canal corporativo para recibir alertas críticas de caídas de servidores y tickets urgentes
        </p>
      </div>

      {!isSuperAdmin && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-3">
          <Lock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Modo Solo Lectura:</strong> Solo los usuarios con rol <strong>SUPER_ADMIN</strong> tienen autorización para editar tokens de bots o canales de destino.
          </span>
        </div>
      )}

      {testStatus && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between ${
            testStatus.includes("✅")
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          <span>{testStatus}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        {/* Enable Switch */}
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200/80">
          <div>
            <div className="text-xs font-bold text-slate-900">Activar Notificaciones por Telegram</div>
            <div className="text-[11px] text-slate-500">
              Despachar mensajes automáticos a canales o grupos ante eventos críticos
            </div>
          </div>
          <input
            type="checkbox"
            disabled={!isSuperAdmin}
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded cursor-pointer disabled:opacity-50"
          />
        </div>

        {/* Credentials Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-slate-400" />
                <span>Telegram Bot Token (BotFather)</span>
              </span>
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="text-[10px] text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 cursor-pointer"
              >
                {showToken ? (
                  <>
                    <EyeOff className="w-3 h-3" />
                    <span>Ocultar</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" />
                    <span>Mostrar</span>
                  </>
                )}
              </button>
            </label>
            <div className="relative">
              <input
                type={showToken ? "text" : "password"}
                disabled={!isSuperAdmin}
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
                placeholder="123456789:ABCdefGHIjklMNOpqrSTUvwxYZ"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Generado en Telegram conversando con @BotFather
            </span>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1.5 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>Chat ID o Canal (@canal_it)</span>
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="-100123456789 o @smartans_alertas"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">
              ID del grupo o canal donde el bot es administrador
            </span>
          </div>
        </div>

        {/* Triggers and Events */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Disparadores de Eventos
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-100/70 transition-colors">
              <input
                type="checkbox"
                disabled={!isSuperAdmin}
                checked={notifyOnServerDown}
                onChange={(e) => setNotifyOnServerDown(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded disabled:opacity-50"
              />
              <div>
                <div className="font-bold text-slate-800">Caída de Servidor (Monitor)</div>
                <div className="text-[11px] text-slate-500">Notificar al instante si un ping HTTP/TCP falla</div>
              </div>
            </label>

            <label className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-100/70 transition-colors">
              <input
                type="checkbox"
                disabled={!isSuperAdmin}
                checked={notifyOnCriticalTicket}
                onChange={(e) => setNotifyOnCriticalTicket(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded disabled:opacity-50"
              />
              <div>
                <div className="font-bold text-slate-800">Ticket Prioridad Crítica</div>
                <div className="text-[11px] text-slate-500">Avisar cuando ingrese un requerimiento urgente</div>
              </div>
            </label>

            <label className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-100/70 transition-colors">
              <input
                type="checkbox"
                disabled={!isSuperAdmin}
                checked={notifyOnProjectMilestone}
                onChange={(e) => setNotifyOnProjectMilestone(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded disabled:opacity-50"
              />
              <div>
                <div className="font-bold text-slate-800">Hitos de Proyectos</div>
                <div className="text-[11px] text-slate-500">Avisar al cumplir hitos de desarrollo</div>
              </div>
            </label>

            <label className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-slate-100/70 transition-colors">
              <input
                type="checkbox"
                disabled={!isSuperAdmin}
                checked={notifyOnPlatformAlerts}
                onChange={(e) => setNotifyOnPlatformAlerts(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded disabled:opacity-50"
              />
              <div>
                <div className="font-bold text-slate-800">Alertas de Gobernanza y Seguridad</div>
                <div className="text-[11px] text-slate-500">Avisar sobre modificaciones de roles de super admin</div>
              </div>
            </label>
          </div>
        </div>

        {/* Live Test Console */}
        <div className="p-4 bg-slate-900 rounded-xl text-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
              <Bot className="w-4 h-4" />
              <span>Probar Envío de Alerta en Vivo</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Telegram Bot API v7.0</span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSendTestMessage}
              disabled={isTesting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send className={`w-3.5 h-3.5 ${isTesting ? "animate-spin" : ""}`} />
              <span>{isTesting ? "Enviando a Telegram..." : "Enviar Mensaje de Prueba"}</span>
            </button>
          </div>
        </div>

        {/* Form Actions */}
        {isSuperAdmin && (
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar Configuración</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
