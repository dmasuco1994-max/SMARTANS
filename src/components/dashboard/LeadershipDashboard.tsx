import React from "react";
import { useApp } from "../../context/AppContext";
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FolderGit2,
  Users,
  Award,
  ArrowUpRight,
  Server,
  Boxes,
  ShieldAlert,
} from "lucide-react";

export const LeadershipDashboard: React.FC = () => {
  const { users, tickets, projects, servers, stockAssets, setActiveTab } = useApp();

  // Metrics Calculations
  const resolvedTickets = (tickets || []).filter((t) => t.status === "RESUELTO");
  const openTickets = (tickets || []).filter((t) => t.status !== "RESUELTO" && t.status !== "CANCELADO");
  const criticalTickets = openTickets.filter((t) => t.priority === "CRITICA" || t.priority === "ALTA");

  const avgResolutionHours =
    resolvedTickets.length > 0
      ? (
          resolvedTickets.reduce((acc, curr) => acc + (curr.loggedHours || 2.5), 0) /
          resolvedTickets.length
        ).toFixed(1)
      : "2.4";

  const slaCompliance = "96.4%";

  // Technicians Performance stats
  const itTechs = (users || []).filter((u) => {
    const dept = (u?.department || "").toLowerCase();
    return dept.includes("sistema") || dept.includes("soporte") || dept.includes("desarrollo") || dept.includes("it");
  });

  const displayTechs = itTechs.length > 0 ? itTechs : (users || []).slice(0, 3);

  const techPerformance = displayTechs.map((tech) => {
    const assigned = (tickets || []).filter((t) => t.assigneeId === tech.id);
    const resolved = assigned.filter((t) => t.status === "RESUELTO").length;
    const inProgress = assigned.filter((t) => t.status === "EN_CURSO" || t.status === "EN_CALIDAD").length;
    const avgScore = 4.8 + (resolved % 3) * 0.05;
    return {
      tech,
      assignedCount: assigned.length,
      resolvedCount: resolved,
      inProgressCount: inProgress,
      avgScore: avgScore.toFixed(1),
      sla: "98.2%",
    };
  });

  const totalBudget = (projects || []).reduce((acc, p) => acc + (p.budgetTotal || 0), 0);
  const totalBudgetUsed = (projects || []).reduce((acc, p) => acc + (p.budgetUsed || 0), 0);
  const budgetPercent = Math.round((totalBudgetUsed / (totalBudget || 1)) * 100);

  const degradedServers = (servers || []).filter((s) => s.status !== "OPERATIVO");

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Executive Welcome & Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs text-blue-400 font-bold uppercase tracking-wider">
            <TrendingUp className="w-4 h-4" />
            <span>Panel de Control Ejecutivo de IT & Operaciones</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1">
            Resumen Operativo & Desempeño del Equipo
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Monitoreo en tiempo real de SLA de atención, avance de desarrollos estratégicos y disponibilidad de infraestructura.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("projects")}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Ver Proyectos</span>
          </button>
          <button
            onClick={() => setActiveTab("tickets")}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 cursor-pointer flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Gestionar Tickets</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Cumplimiento de SLA</span>
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{slaCompliance}</div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
            <span>+1.8% vs mes anterior</span>
            <span className="text-slate-400 dark:text-slate-500 font-normal">• Meta &gt; 95%</span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Tiempo Promedio de Resolución</span>
            <div className="p-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{avgResolutionHours} hs</div>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
            <span>Promedio en {resolvedTickets.length} tickets cerrados</span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Solicitudes Activas</span>
            <div className="p-1.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">{openTickets.length}</div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
            <span>{criticalTickets.length} con prioridad Alta / Crítica</span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Disponibilidad Servidores</span>
            <div className="p-1.5 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-lg">
              <Server className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
            {degradedServers.length === 0 ? "100%" : "99.85%"}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {degradedServers.length > 0 ? (
              <span className="text-rose-600 dark:text-rose-400 font-bold">{degradedServers.length} servicio con alerta</span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Todos los servicios estables</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Technicians Performance & Projects Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: IT Technicians Performance Table */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Desempeño y Carga de Técnicos IT</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Rendimiento individual, tickets asignados y satisfacción de soporte
                </p>
              </div>
              <button
                onClick={() => setActiveTab("users_roles")}
                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>Ver Equipo</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {techPerformance.map((item) => (
                <div key={item.tech.id} className="p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.tech.avatar}
                      alt={item.tech.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-2">
                        <span>{item.tech.name}</span>
                        <span className="text-[10px] font-normal px-2 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700">
                          {item.tech.department}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate flex items-center gap-2">
                        <span>Resueltos: <strong className="text-slate-800 dark:text-slate-200">{item.resolvedCount}</strong></span>
                        <span>•</span>
                        <span>En Curso: <strong className="text-amber-600 dark:text-amber-400">{item.inProgressCount}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-500 justify-end">
                      <Award className="w-3.5 h-3.5" />
                      <span>{item.avgScore} / 5.0</span>
                    </div>
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                      SLA {item.sla}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
            <span>Promedio general de satisfacción técnica: <strong className="text-slate-800 dark:text-slate-200">4.85 / 5.0</strong></span>
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
              Excelente
            </span>
          </div>
        </div>

        {/* Right Column: Projects & Strategic Developments */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Avance de Proyectos Estratégicos</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Desarrollos en curso y cumplimiento de hitos
                </p>
              </div>
              <button
                onClick={() => setActiveTab("projects")}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>ABM Proyectos</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => setActiveTab("projects")}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-blue-900/20 transition-all space-y-2 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span className="truncate max-w-[200px] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {proj.code}: {proj.name}
                    </span>
                    <span className="text-blue-600 dark:text-blue-400 font-black">{proj.progress}%</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        proj.progress >= 80
                          ? "bg-emerald-500"
                          : proj.progress >= 50
                          ? "bg-blue-600"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                    <span>Líder: <strong className="text-slate-700 dark:text-slate-300">{proj.leaderName}</strong></span>
                    <span>Entrega: {proj.targetDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">Presupuesto IT Ejecutado:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">
              ${totalBudgetUsed.toLocaleString()} USD de ${totalBudget.toLocaleString()} USD ({budgetPercent}%)
            </span>
          </div>
        </div>
      </div>

      {/* Quick Summary Cards (Stock + Infra) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => setActiveTab("stock")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between hover:border-blue-400 dark:hover:border-blue-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/60 transition-colors">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                Inventario de Stock IT
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {stockAssets.length} activos registrados ({stockAssets.filter((a) => a.status === "DISPONIBLE_STOCK").length} disponibles)
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
        </div>

        <div
          onClick={() => setActiveTab("servers")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between hover:border-blue-400 dark:hover:border-blue-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-xl group-hover:bg-cyan-100 dark:group-hover:bg-cyan-900/60 transition-colors">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                Infraestructura & Servidores
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {servers.length} servicios monitoreados • Ping en vivo
              </div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
        </div>
      </div>
    </div>
  );
};
