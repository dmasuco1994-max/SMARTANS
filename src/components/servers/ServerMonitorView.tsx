import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { ServerService, ServerStatus, ServerProtocol } from "../../types";
import {
  Server,
  Activity,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  X,
  Play,
  LayoutGrid,
  Table as TableIcon,
  List,
} from "lucide-react";

export const ServerMonitorView: React.FC = () => {
  const {
    servers,
    pingServer,
    scanAllServers,
    isScanningServers,
    addServer,
    updateServer,
    deleteServer,
    currentUser,
  } = useApp();

  const [viewMode, setViewMode] = useState<"TABLE" | "CARDS" | "COMPACT">("TABLE");
  const [pingingId, setPingingId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingServer, setEditingServer] = useState<ServerService | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    hostOrIp: "",
    port: 443,
    protocol: "HTTPS" as ServerProtocol,
    status: "OPERATIVO" as ServerStatus,
    latencyMs: 15,
    uptimePercent24h: 99.9,
    uptimePercent30d: 99.8,
    location: "AWS us-east-1",
    checkIntervalSeconds: 60,
    isCritical: true,
    sslCertDaysRemaining: 120,
    notes: "",
  });

  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  const handlePingSingle = async (serverId: string) => {
    setPingingId(serverId);
    await pingServer(serverId);
    setPingingId(null);
  };

  const handleOpenCreate = () => {
    setFormData({
      name: "Nuevo Microservicio Auth & API",
      hostOrIp: "auth.smartans.io",
      port: 443,
      protocol: "HTTPS",
      status: "OPERATIVO",
      latencyMs: 14,
      uptimePercent24h: 99.9,
      uptimePercent30d: 99.8,
      location: "AWS us-east-1",
      checkIntervalSeconds: 60,
      isCritical: true,
      sslCertDaysRemaining: 95,
      notes: "Gateway de autenticación OIDC / JWT",
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (srv: ServerService) => {
    setEditingServer(srv);
    setFormData({
      name: srv.name,
      hostOrIp: srv.hostOrIp,
      port: srv.port,
      protocol: srv.protocol,
      status: srv.status,
      latencyMs: srv.latencyMs,
      uptimePercent24h: srv.uptimePercent24h,
      uptimePercent30d: srv.uptimePercent30d,
      location: srv.location,
      checkIntervalSeconds: srv.checkIntervalSeconds,
      isCritical: srv.isCritical,
      sslCertDaysRemaining: srv.sslCertDaysRemaining || 90,
      notes: srv.notes || "",
    });
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addServer({
      name: formData.name,
      hostOrIp: formData.hostOrIp,
      port: Number(formData.port),
      protocol: formData.protocol,
      status: formData.status,
      latencyMs: Number(formData.latencyMs),
      uptimePercent24h: Number(formData.uptimePercent24h),
      uptimePercent30d: Number(formData.uptimePercent30d),
      location: formData.location,
      checkIntervalSeconds: Number(formData.checkIntervalSeconds),
      isCritical: formData.isCritical,
      sslCertDaysRemaining: Number(formData.sslCertDaysRemaining),
      notes: formData.notes,
    });
    setIsCreateModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingServer) return;

    updateServer(editingServer.id, {
      name: formData.name,
      hostOrIp: formData.hostOrIp,
      port: Number(formData.port),
      protocol: formData.protocol,
      status: formData.status,
      location: formData.location,
      checkIntervalSeconds: Number(formData.checkIntervalSeconds),
      isCritical: formData.isCritical,
      notes: formData.notes,
    });

    setEditingServer(null);
  };

  const getStatusDisplay = (status: ServerStatus) => {
    switch (status) {
      case "OPERATIVO":
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
          badge: <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Operativo</span>,
          dotColor: "bg-emerald-500",
        };
      case "DEGRADADO":
        return {
          icon: <AlertTriangle className="w-4 h-4 text-amber-500" />,
          badge: <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Degradado / Lento</span>,
          dotColor: "bg-amber-500",
        };
      case "CAIDO":
        return {
          icon: <XCircle className="w-4 h-4 text-rose-500" />,
          badge: <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 animate-pulse">Servicio Caído</span>,
          dotColor: "bg-rose-500",
        };
      case "MANTENIMIENTO":
        return {
          icon: <Activity className="w-4 h-4 text-blue-500" />,
          badge: <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">Mantenimiento</span>,
          dotColor: "bg-blue-500",
        };
    }
  };

  const healthyCount = servers.filter((s) => s.status === "OPERATIVO").length;
  const avgLatency = Math.round(
    servers.reduce((acc, s) => acc + s.latencyMs, 0) / (servers.length || 1)
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Server className="w-5 h-5 text-cyan-600" />
            <span>Monitor de Servicios & Servidores en Tiempo Real</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {servers.length} nodos
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Comprobación de estado vía ping/health check HTTP, HTTPS & TCP, latencia y uptime en vivo
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("CARDS")}
              title="Vista Tarjetas Cuadrícula"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "CARDS" ? "bg-white text-cyan-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode("TABLE")}
              title="Vista Tabla Completa"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TABLE" ? "bg-white text-cyan-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tabla</span>
            </button>
            <button
              onClick={() => setViewMode("COMPACT")}
              title="Vista Lista Compacta"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "COMPACT" ? "bg-white text-cyan-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Lista</span>
            </button>
          </div>

          <button
            onClick={() => scanAllServers()}
            disabled={isScanningServers}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanningServers ? "animate-spin" : ""}`} />
            <span>{isScanningServers ? "Escaneando..." : "Ping a Todos"}</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-cyan-600/20 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Servidor</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Servicios Saludables</div>
            <div className="text-2xl font-black text-emerald-600 mt-0.5">
              {healthyCount} / {servers.length}
            </div>
            <div className="text-[11px] text-slate-500">Uptime global 99.9%</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Latencia Promedio</div>
            <div className="text-2xl font-black text-slate-900 mt-0.5">{avgLatency} ms</div>
            <div className="text-[11px] text-emerald-600 font-semibold">Respuesta ultrarrápida</div>
          </div>
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-xl">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Alertas Activas</div>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {servers.length - healthyCount}
            </div>
            <div className="text-[11px] text-slate-500">Integración Telegram activa</div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* VIEW 1: Grid Cards */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {servers.map((srv) => {
            const statusInfo = getStatusDisplay(srv.status);
            const isPinging = pingingId === srv.id;

            return (
              <div
                key={srv.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${statusInfo.dotColor} animate-pulse`} />
                      <span className="font-mono text-xs font-bold text-slate-900 truncate max-w-[180px]">
                        {srv.name}
                      </span>
                    </div>

                    {statusInfo.badge}
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Host / IP:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {srv.hostOrIp}:{srv.port}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Protocolo:</span>
                      <span className="font-bold text-cyan-700">{srv.protocol}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Ubicación:</span>
                      <span className="text-slate-700 font-medium">{srv.location}</span>
                    </div>
                  </div>

                  {/* Metrics: Latency, Uptime */}
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2 bg-slate-100 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-semibold">Latencia</div>
                      <div className="text-xs font-bold text-slate-900 mt-0.5">{srv.latencyMs} ms</div>
                    </div>
                    <div className="p-2 bg-slate-100 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-semibold">Uptime 24h</div>
                      <div className="text-xs font-bold text-emerald-600 mt-0.5">{srv.uptimePercent24h}%</div>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Ping Button & Action tools */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handlePingSingle(srv.id)}
                    disabled={isPinging}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Play className={`w-3 h-3 ${isPinging ? "animate-spin" : ""}`} />
                    <span>{isPinging ? "Ping..." : "Probar Ping"}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {isSuperAdmin && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(srv)}
                          className="p-1.5 text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors cursor-pointer"
                          title="Modificar Servidor"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteServer(srv.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar Servidor"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Servidor / Nodo</th>
                  <th className="p-3.5">Host / Puerto</th>
                  <th className="p-3.5">Protocolo</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Latencia</th>
                  <th className="p-3.5">Uptime (24h / 30d)</th>
                  <th className="p-3.5">Ubicación</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {servers.map((srv) => {
                  const statusInfo = getStatusDisplay(srv.status);
                  const isPinging = pingingId === srv.id;

                  return (
                    <tr key={srv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${statusInfo.dotColor} shrink-0`} />
                          <span className="font-bold text-slate-900">{srv.name}</span>
                        </div>
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-slate-800 font-bold">
                        {srv.hostOrIp}:{srv.port}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                          {srv.protocol}
                        </span>
                      </td>
                      <td className="p-3.5">{statusInfo.badge}</td>
                      <td className="p-3.5 font-mono font-bold text-slate-900">
                        <span className={srv.latencyMs > 50 ? "text-amber-600" : "text-emerald-600"}>
                          {srv.latencyMs} ms
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-emerald-600">{srv.uptimePercent24h}%</span>
                        <span className="text-slate-400 text-[10px] ml-1">/ {srv.uptimePercent30d}%</span>
                      </td>
                      <td className="p-3.5 text-slate-600">{srv.location}</td>
                      <td className="p-3.5 text-right space-x-1">
                        <button
                          onClick={() => handlePingSingle(srv.id)}
                          disabled={isPinging}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
                        >
                          <Play className={`w-2.5 h-2.5 ${isPinging ? "animate-spin" : ""}`} />
                          <span>Ping</span>
                        </button>
                        {isSuperAdmin && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(srv)}
                              className="p-1.5 text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteServer(srv.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: Compact List View */}
      {viewMode === "COMPACT" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {servers.map((srv) => {
            const statusInfo = getStatusDisplay(srv.status);
            const isPinging = pingingId === srv.id;

            return (
              <div
                key={srv.id}
                className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full ${statusInfo.dotColor} shrink-0 animate-pulse`} />
                  <div className="truncate min-w-0">
                    <span className="text-xs font-bold text-slate-900 mr-2">{srv.name}</span>
                    <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                      {srv.hostOrIp}:{srv.port} ({srv.protocol})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-xs">
                  {statusInfo.badge}
                  <span className="font-mono text-[11px] font-bold text-slate-700 hidden md:inline">
                    {srv.latencyMs} ms
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600 hidden lg:inline">
                    {srv.uptimePercent24h}%
                  </span>
                  <button
                    onClick={() => handlePingSingle(srv.id)}
                    disabled={isPinging}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isPinging ? "..." : "Ping"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE SERVER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-600" />
                <span>Registrar Nuevo Servidor para Monitoreo</span>
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nombre Identificador</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Servidor API Auth & Tokens"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">Host o IP</label>
                  <input
                    type="text"
                    required
                    value={formData.hostOrIp}
                    onChange={(e) => setFormData({ ...formData, hostOrIp: e.target.value })}
                    placeholder="auth.smartans.io"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Puerto</label>
                  <input
                    type="number"
                    value={formData.port}
                    onChange={(e) => setFormData({ ...formData, port: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Protocolo</label>
                  <select
                    value={formData.protocol}
                    onChange={(e) => setFormData({ ...formData, protocol: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="HTTPS">HTTPS (SSL / TLS)</option>
                    <option value="HTTP">HTTP</option>
                    <option value="TCP_PING">TCP Ping</option>
                    <option value="DATABASE">DATABASE (PostgreSQL / MySQL)</option>
                    <option value="DNS">DNS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Ubicación / Datacenter</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="AWS us-east-1, On-Premise Rack 2, etc."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Servidor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SERVER MODAL */}
      {editingServer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-cyan-600" />
                <span>Modificar Servidor: {editingServer.name}</span>
              </h3>
              <button
                onClick={() => setEditingServer(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Host / IP</label>
                  <input
                    type="text"
                    required
                    value={formData.hostOrIp}
                    onChange={(e) => setFormData({ ...formData, hostOrIp: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Puerto</label>
                  <input
                    type="number"
                    value={formData.port}
                    onChange={(e) => setFormData({ ...formData, port: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingServer(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
