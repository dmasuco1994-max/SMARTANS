import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { PlatformLog } from "../../types";
import {
  ScrollText,
  Search,
  Download,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  Info,
  Table as TableIcon,
  LayoutGrid,
  List,
  Terminal,
} from "lucide-react";

export const PlatformLogsView: React.FC = () => {
  const { logs } = useApp();

  const [viewMode, setViewMode] = useState<"TABLE" | "CARDS" | "COMPACT">("TABLE");
  const [searchFilter, setSearchFilter] = useState("");
  const [moduleFilter, setModuleFilter] = useState<string>("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");

  const safeLogs = logs || [];
  const filteredLogs = safeLogs.filter((log) => {
    const matchesSearch =
      (log.action || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (log.details || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (log.userName || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (log.ipAddress && log.ipAddress.toLowerCase().includes(searchFilter.toLowerCase()));

    const matchesModule = moduleFilter === "ALL" || log.module === moduleFilter;
    const matchesSeverity = severityFilter === "ALL" || log.severity === severityFilter;

    return matchesSearch && matchesModule && matchesSeverity;
  });

  const getSeverityBadge = (sev: PlatformLog["severity"]) => {
    switch (sev) {
      case "ERROR":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-rose-600" />
            <span>ERROR</span>
          </span>
        );
      case "WARNING":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span>WARNING</span>
          </span>
        );
      case "SUCCESS":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            <span>SUCCESS</span>
          </span>
        );
      case "INFO":
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
            <Info className="w-3 h-3 text-blue-600" />
            <span>INFO</span>
          </span>
        );
    }
  };

  const handleExportCSV = () => {
    const headers = "ID,Timestamp,Module,Action,User,Severity,Details,IPAddress\n";
    const rows = filteredLogs
      .map(
        (l) =>
          `"${l.id}","${l.timestamp}","${l.module}","${l.action}","${l.userName}","${l.severity}","${(l.details || "").replace(/"/g, '""')}","${l.ipAddress || ""}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `smartans-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-slate-700" />
            <span>Logs de la Plataforma & Auditoría Forense</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {filteredLogs.length} eventos
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registro inmutable de acciones de usuarios, cambios de estado, ejecución de ping y accesos al sistema
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("TABLE")}
              title="Vista Tabla Completa"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TABLE" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tabla</span>
            </button>
            <button
              onClick={() => setViewMode("CARDS")}
              title="Vista Tarjetas de Eventos"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "CARDS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode("COMPACT")}
              title="Vista Live Stream / Terminal"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "COMPACT" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Stream</span>
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Buscar por usuario, acción, IP o detalles..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todos los Módulos</option>
            <option value="AUTENTICACION">AUTENTICACION</option>
            <option value="SOLICITUDES">SOLICITUDES</option>
            <option value="PROYECTOS">PROYECTOS</option>
            <option value="DATABANK">DATABANK</option>
            <option value="STOCK">STOCK</option>
            <option value="SERVIDORES">SERVIDORES</option>
            <option value="USUARIOS">USUARIOS</option>
            <option value="TELEGRAM">TELEGRAM</option>
            <option value="ASISTENTE_IA">ASISTENTE_IA</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todas las Severidades</option>
            <option value="ERROR">ERROR</option>
            <option value="WARNING">WARNING</option>
            <option value="INFO">INFO</option>
            <option value="SUCCESS">SUCCESS</option>
          </select>
        </div>
      </div>

      {/* VIEW 1: Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-300 uppercase text-[10px] font-sans font-bold">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Módulo</th>
                  <th className="p-3.5">Severidad</th>
                  <th className="p-3.5">Usuario / Operador</th>
                  <th className="p-3.5">Acción</th>
                  <th className="p-3.5">Detalles</th>
                  <th className="p-3.5">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-[11px]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3.5 font-bold text-slate-900 font-sans">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {log.module}
                      </span>
                    </td>
                    <td className="p-3.5 font-sans">{getSeverityBadge(log.severity)}</td>
                    <td className="p-3.5 font-sans font-bold text-slate-800">{log.userName}</td>
                    <td className="p-3.5 font-bold text-blue-600">{log.action}</td>
                    <td className="p-3.5 max-w-sm truncate text-slate-600">{log.details}</td>
                    <td className="p-3.5 text-slate-400">{log.ipAddress || "127.0.0.1"}</td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 font-sans">
                      No se encontraron registros de auditoría.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: Grid Cards */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200">
                    {log.module}
                  </span>
                  {getSeverityBadge(log.severity)}
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-900 font-mono">{log.action}</div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{log.details}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-bold text-slate-700">{log.userName}</span>
                <span className="font-mono text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
          {filteredLogs.length === 0 && (
            <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
              No se encontraron registros de auditoría.
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: Live Stream Terminal */}
      {viewMode === "COMPACT" && (
        <div className="bg-slate-950 text-slate-200 rounded-2xl border border-slate-800 shadow-xl overflow-hidden font-mono text-xs p-4 space-y-2 max-h-[600px] overflow-y-auto">
          <div className="text-[11px] text-slate-400 pb-2 border-b border-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>STDOUT • SMARTANS AUDIT STREAM</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-bold">● LIVE</span>
          </div>

          <div className="divide-y divide-slate-900">
            {filteredLogs.map((log) => (
              <div key={log.id} className="py-2 flex flex-wrap items-baseline gap-2 hover:bg-slate-900/60 rounded px-1.5 transition-colors">
                <span className="text-slate-500 text-[10px]">[{new Date(log.timestamp).toISOString().slice(11, 19)}]</span>
                <span className="text-cyan-400 font-bold">[{log.module}]</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                    log.severity === "ERROR"
                      ? "text-rose-400 bg-rose-950/60"
                      : log.severity === "WARNING"
                      ? "text-amber-400 bg-amber-950/60"
                      : log.severity === "SUCCESS"
                      ? "text-emerald-400 bg-emerald-950/60"
                      : "text-blue-400 bg-blue-950/60"
                  }`}
                >
                  {log.severity}
                </span>
                <span className="text-purple-300 font-semibold">{log.userName}:</span>
                <span className="text-slate-200">{log.action}</span>
                <span className="text-slate-400 italic text-[11px]">— {log.details}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
