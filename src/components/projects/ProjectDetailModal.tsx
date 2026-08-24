import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Project, ProjectMilestone, ProjectStatus } from "../../types";
import {
  X,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Edit3,
  GitBranch,
  Layers,
  Sparkles,
  Check,
  AlertCircle,
  BarChart3,
  Kanban,
  ListTodo,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Zap,
  Target,
  FileCheck,
  Download,
} from "lucide-react";

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onOpenEdit: (p: Project) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onOpenEdit,
}) => {
  const {
    projects,
    updateProject,
    toggleMilestone,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    loadRoadmapTemplate,
    users,
    currentUser,
  } = useApp();

  // Find live project from context to get real-time changes
  const liveProject = projects.find((p) => p.id === project.id) || project;

  const [roadmapViewTab, setRoadmapViewTab] = useState<"TIMELINE" | "KANBAN" | "CHECKLIST">("CHECKLIST");
  const [isAddingMilestone, setIsAddingMilestone] = useState(false);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [isTemplateMenuOpen, setIsTemplateMenuOpen] = useState(false);

  // New milestone form state
  const [newMilestoneData, setNewMilestoneData] = useState({
    title: "",
    phase: "Fase de Desarrollo",
    description: "",
    dueDate: new Date(Date.now() + 86400000 * 14).toISOString().split("T")[0],
    status: "IN_PROGRESS" as "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED",
    deliverablesText: "",
  });

  // Edit milestone state
  const [editMilestoneData, setEditMilestoneData] = useState<{
    title: string;
    phase: string;
    description: string;
    dueDate: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
    deliverablesText: string;
  }>({
    title: "",
    phase: "",
    description: "",
    dueDate: "",
    status: "PENDING",
    deliverablesText: "",
  });

  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  const milestones = liveProject.milestones || [];
  const completedCount = milestones.filter((m) => m.completed || m.status === "COMPLETED").length;
  const inProgressCount = milestones.filter((m) => !m.completed && m.status === "IN_PROGRESS").length;
  const pendingCount = milestones.filter((m) => !m.completed && m.status !== "IN_PROGRESS" && m.status !== "BLOCKED").length;
  const blockedCount = milestones.filter((m) => m.status === "BLOCKED").length;

  const budgetRemaining = Math.max(0, liveProject.budgetTotal - liveProject.budgetUsed);
  const budgetPercentage = Math.min(100, Math.round((liveProject.budgetUsed / (liveProject.budgetTotal || 1)) * 100));

  const handleStatusChange = (newStatus: ProjectStatus) => {
    updateProject(liveProject.id, { status: newStatus });
  };

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneData.title.trim()) return;

    const deliverables = newMilestoneData.deliverablesText
      .split("\n")
      .map((d) => d.trim())
      .filter(Boolean);

    addMilestone(liveProject.id, {
      title: newMilestoneData.title,
      phase: newMilestoneData.phase || "Hito de Entrega",
      description: newMilestoneData.description,
      dueDate: newMilestoneData.dueDate || new Date().toISOString().split("T")[0],
      completed: newMilestoneData.status === "COMPLETED",
      status: newMilestoneData.status,
      deliverables: deliverables.length > 0 ? deliverables : undefined,
    });

    setNewMilestoneData({
      title: "",
      phase: "Fase de Desarrollo",
      description: "",
      dueDate: new Date(Date.now() + 86400000 * 14).toISOString().split("T")[0],
      status: "IN_PROGRESS",
      deliverablesText: "",
    });
    setIsAddingMilestone(false);
  };

  const handleStartEditMilestone = (m: ProjectMilestone) => {
    setEditingMilestoneId(m.id);
    setEditMilestoneData({
      title: m.title,
      phase: m.phase || "",
      description: m.description || "",
      dueDate: m.dueDate,
      status: m.status || (m.completed ? "COMPLETED" : "IN_PROGRESS"),
      deliverablesText: (m.deliverables || []).join("\n"),
    });
  };

  const handleSaveEditMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMilestoneId || !editMilestoneData.title.trim()) return;

    const deliverables = editMilestoneData.deliverablesText
      .split("\n")
      .map((d) => d.trim())
      .filter(Boolean);

    updateMilestone(liveProject.id, editingMilestoneId, {
      title: editMilestoneData.title,
      phase: editMilestoneData.phase,
      description: editMilestoneData.description,
      dueDate: editMilestoneData.dueDate,
      completed: editMilestoneData.status === "COMPLETED",
      status: editMilestoneData.status,
      deliverables: deliverables.length > 0 ? deliverables : undefined,
    });

    setEditingMilestoneId(null);
  };

  const handleToggleStatusQuick = (m: ProjectMilestone) => {
    const nextCompleted = !m.completed;
    updateMilestone(liveProject.id, m.id, {
      completed: nextCompleted,
      status: nextCompleted ? "COMPLETED" : "IN_PROGRESS",
    });
  };

  const handleExportRoadmap = () => {
    const roadmapSummary = `=== ROADMAP DE PROYECTO: ${liveProject.code} - ${liveProject.name} ===
Líder Técnico: ${liveProject.leaderName}
Estado: ${liveProject.status} | Progreso: ${liveProject.progress}%
Fecha Inicio: ${liveProject.startDate} | Fecha Objetivo: ${liveProject.targetDate}
Presupuesto: $${liveProject.budgetUsed.toLocaleString()} / $${liveProject.budgetTotal.toLocaleString()} USD

--- HITOS & ENTREGABLES DEL ROADMAP ---
${milestones
  .map(
    (m, i) =>
      `${i + 1}. [${m.completed ? "COMPLETADO" : m.status || "EN CURSO"}] ${m.title}
   Fase: ${m.phase || "General"} | Fecha límite: ${m.dueDate}
   ${m.description ? `Descripción: ${m.description}` : ""}
   ${m.deliverables && m.deliverables.length > 0 ? `Entregables:\n   - ${m.deliverables.join("\n   - ")}` : ""}`
  )
  .join("\n\n")}
`;

    const blob = new Blob([roadmapSummary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Roadmap_${liveProject.code}_${new Date().toISOString().split("T")[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] text-slate-800 animate-in fade-in zoom-in-95 duration-150">
        {/* Top Sticky Header */}
        <div className="p-4 sm:p-6 bg-slate-900 text-white border-b border-slate-800 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-md">
                {liveProject.code}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {liveProject.category}
              </span>
              <div className="flex items-center gap-1.5 ml-1">
                <span className="text-[11px] text-slate-400">Estado:</span>
                <select
                  value={liveProject.status}
                  onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                  className="bg-slate-800 text-white text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer"
                >
                  <option value="PLANIFICACION">Planificación</option>
                  <option value="EN_DESARROLLO">En Desarrollo</option>
                  <option value="EN_PRUEBAS">En Pruebas / QA</option>
                  <option value="EN_PRODUCCION">En Producción</option>
                  <option value="MANTENIMIENTO">Mantenimiento</option>
                  <option value="PAUSADO">Pausado</option>
                </select>
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white truncate">
              {liveProject.name}
            </h2>
            <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed max-w-3xl">
              {liveProject.description}
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {isSuperAdmin && (
              <button
                onClick={() => {
                  onClose();
                  onOpenEdit(liveProject);
                }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Modificar Metadatos del Proyecto"
              >
                <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">Editar</span>
              </button>
            )}

            <button
              onClick={handleExportRoadmap}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              title="Exportar resumen de Roadmap"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Cerrar ventana"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Executive KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Progress Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  Progreso Global
                </span>
                <span className="text-sm font-black text-blue-700 font-mono">
                  {liveProject.progress}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    liveProject.progress >= 80 ? "bg-emerald-500" : "bg-blue-600"
                  }`}
                  style={{ width: `${liveProject.progress}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 flex justify-between">
                <span>{completedCount} de {milestones.length} hitos completados</span>
                <span className="font-semibold text-slate-700">
                  {milestones.length > 0 ? `${Math.round((completedCount / milestones.length) * 100)}%` : "0%"}
                </span>
              </div>
            </div>

            {/* Technical Leader Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  Líder Técnico
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                  Lead IT
                </span>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={liveProject.leaderAvatar}
                  alt={liveProject.leaderName}
                  className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400 shadow-sm"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {liveProject.leaderName}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Sistemas & Arquitectura
                  </div>
                </div>
              </div>
            </div>

            {/* Dates & Timeline Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  Cronograma
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-100 text-purple-800 rounded-full">
                  Plazos
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Inicio:</span>
                  <span className="font-bold text-slate-800 font-mono">{liveProject.startDate}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Meta:</span>
                  <span className="font-bold text-purple-700 font-mono">{liveProject.targetDate}</span>
                </div>
              </div>
            </div>

            {/* Budget & Execution Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-amber-600" />
                  Presupuesto
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-mono">
                  {budgetPercentage}% Usado
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Ejecutado:</span>
                  <span className="font-bold text-slate-900 font-mono">${liveProject.budgetUsed.toLocaleString()} USD</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Asignado:</span>
                  <span className="font-bold text-slate-500 font-mono">${liveProject.budgetTotal.toLocaleString()} USD</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tech Stack & Git Repo Ribbon */}
          <div className="p-4 bg-slate-100/70 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                Stack Tecnológico:
              </span>
              {(liveProject.techStack || []).map((tech, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-white text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 shadow-2xs"
                >
                  {tech}
                </span>
              ))}
            </div>

            {liveProject.gitRepo && (
              <a
                href={liveProject.gitRepo}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs hover:border-blue-300 transition-all"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>Repositorio Git</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
          </div>

          {/* ROADMAP & MILESTONES SECTION */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span>Roadmap de Desarrollo & Hitos Críticos</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                    {milestones.length} Hitos
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Planificación paso a paso, definición de fases, seguimiento de entregables y avance porcentual
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Roadmap View Selector */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setRoadmapViewTab("TIMELINE")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      roadmapViewTab === "TIMELINE" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Cronología</span>
                  </button>
                  <button
                    onClick={() => setRoadmapViewTab("KANBAN")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      roadmapViewTab === "KANBAN" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Kanban className="w-3.5 h-3.5" />
                    <span>Tablero</span>
                  </button>
                  <button
                    onClick={() => setRoadmapViewTab("CHECKLIST")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      roadmapViewTab === "CHECKLIST" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <ListTodo className="w-3.5 h-3.5" />
                    <span>Checklist</span>
                  </button>
                </div>

                {/* Templates Dropdown Button */}
                <div className="relative">
                  <button
                    onClick={() => setIsTemplateMenuOpen(!isTemplateMenuOpen)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-300 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Cargar Plantilla</span>
                  </button>

                  {isTemplateMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-20 space-y-1 text-xs animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase">
                        Plantillas de Roadmap
                      </div>
                      <button
                        onClick={() => {
                          loadRoadmapTemplate(liveProject.id, "STANDARD_5_PHASES");
                          setIsTemplateMenuOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold">Ciclo Estándar (5 Fases)</div>
                          <div className="text-[10px] text-slate-400">Relevamiento a Producción</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          loadRoadmapTemplate(liveProject.id, "AGILE_SPRINTS");
                          setIsTemplateMenuOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold">Metodología Ágil (4 Sprints)</div>
                          <div className="text-[10px] text-slate-400">Iteraciones quincenales</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          loadRoadmapTemplate(liveProject.id, "INFRA_DEPLOY");
                          setIsTemplateMenuOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold">Infraestructura & Servidores</div>
                          <div className="text-[10px] text-slate-400">Hardware, Redes y Failover</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Add Milestone Button */}
                <button
                  onClick={() => setIsAddingMilestone(true)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Hito</span>
                </button>
              </div>
            </div>

            {/* ADD MILESTONE FORM DRAWER */}
            {isAddingMilestone && (
              <form
                onSubmit={handleCreateMilestone}
                className="p-4 sm:p-5 bg-blue-50/70 rounded-2xl border border-blue-200 shadow-sm space-y-4 text-xs animate-in fade-in duration-150"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-blue-900 text-sm flex items-center gap-2">
                    <Plus className="w-4 h-4 text-blue-600" />
                    <span>Agregar Nuevo Hito / Sprint al Roadmap</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingMilestone(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Título del Hito *</label>
                    <input
                      type="text"
                      required
                      value={newMilestoneData.title}
                      onChange={(e) => setNewMilestoneData({ ...newMilestoneData, title: e.target.value })}
                      placeholder="Ej: Sprint 2: Módulo de Facturación y Sincronización ERP"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Fase / Agrupador</label>
                    <input
                      type="text"
                      value={newMilestoneData.phase}
                      onChange={(e) => setNewMilestoneData({ ...newMilestoneData, phase: e.target.value })}
                      placeholder="Ej: Fase 2: Construcción"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Descripción y Alcance</label>
                  <textarea
                    rows={2}
                    value={newMilestoneData.description}
                    onChange={(e) => setNewMilestoneData({ ...newMilestoneData, description: e.target.value })}
                    placeholder="Detalles sobre lo que se entrega en este hito..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Fecha Límite / Entrega</label>
                    <input
                      type="date"
                      value={newMilestoneData.dueDate}
                      onChange={(e) => setNewMilestoneData({ ...newMilestoneData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Estado Inicial</label>
                    <select
                      value={newMilestoneData.status}
                      onChange={(e) => setNewMilestoneData({ ...newMilestoneData, status: e.target.value as any })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    >
                      <option value="PENDING">Pendiente</option>
                      <option value="IN_PROGRESS">En Desarrollo / Curso</option>
                      <option value="COMPLETED">Completado</option>
                      <option value="BLOCKED">Bloqueado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Entregables / Checklist (uno por línea)
                  </label>
                  <textarea
                    rows={2}
                    value={newMilestoneData.deliverablesText}
                    onChange={(e) => setNewMilestoneData({ ...newMilestoneData, deliverablesText: e.target.value })}
                    placeholder={"- Endpoints REST documentados\n- Validaciones de formulario\n- Tests unitarios"}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-blue-200">
                  <button
                    type="button"
                    onClick={() => setIsAddingMilestone(false)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer border border-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-sm cursor-pointer"
                  >
                    Guardar Hito en Roadmap
                  </button>
                </div>
              </form>
            )}

            {/* EDIT MILESTONE INLINE FORM */}
            {editingMilestoneId && (
              <form
                onSubmit={handleSaveEditMilestone}
                className="p-4 sm:p-5 bg-amber-50/70 rounded-2xl border border-amber-200 shadow-sm space-y-4 text-xs animate-in fade-in duration-150"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-amber-900 text-sm flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-amber-600" />
                    <span>Modificar Hito del Roadmap</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingMilestoneId(null)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Título</label>
                    <input
                      type="text"
                      required
                      value={editMilestoneData.title}
                      onChange={(e) => setEditMilestoneData({ ...editMilestoneData, title: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Fase</label>
                    <input
                      type="text"
                      value={editMilestoneData.phase}
                      onChange={(e) => setEditMilestoneData({ ...editMilestoneData, phase: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Fecha</label>
                    <input
                      type="date"
                      value={editMilestoneData.dueDate}
                      onChange={(e) => setEditMilestoneData({ ...editMilestoneData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Estado</label>
                    <select
                      value={editMilestoneData.status}
                      onChange={(e) => setEditMilestoneData({ ...editMilestoneData, status: e.target.value as any })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs focus:outline-none"
                    >
                      <option value="PENDING">Pendiente</option>
                      <option value="IN_PROGRESS">En Desarrollo / Curso</option>
                      <option value="COMPLETED">Completado</option>
                      <option value="BLOCKED">Bloqueado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Entregables (uno por línea)</label>
                  <textarea
                    rows={2}
                    value={editMilestoneData.deliverablesText}
                    onChange={(e) => setEditMilestoneData({ ...editMilestoneData, deliverablesText: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200">
                  <button
                    type="button"
                    onClick={() => setEditingMilestoneId(null)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer border border-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition-all shadow-sm cursor-pointer"
                  >
                    Actualizar Hito
                  </button>
                </div>
              </form>
            )}

            {/* TAB 1: TIMELINE ROADMAP VIEW */}
            {roadmapViewTab === "TIMELINE" && (
              <div className="space-y-4">
                {milestones.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3">
                    <Target className="w-8 h-8 text-slate-400 mx-auto" />
                    <div className="text-sm font-bold text-slate-700">Este proyecto no tiene hitos cargados</div>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Puedes añadir hitos individuales o cargar una plantilla de roadmap completa con un solo clic.
                    </p>
                    <div className="flex justify-center gap-2 pt-2">
                      <button
                        onClick={() => loadRoadmapTemplate(liveProject.id, "STANDARD_5_PHASES")}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Cargar Roadmap Estándar (5 Fases)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                    {milestones.map((m, idx) => {
                      const isCompleted = m.completed || m.status === "COMPLETED";
                      const isBlocked = m.status === "BLOCKED";
                      const isInProgress = !isCompleted && !isBlocked;

                      return (
                        <div key={m.id} className="relative group">
                          {/* Circle on timeline line */}
                          <button
                            type="button"
                            onClick={() => handleToggleStatusQuick(m)}
                            className={`absolute -left-6 top-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer z-10 ${
                              isCompleted
                                ? "bg-emerald-500 border-emerald-500 text-white shadow-sm"
                                : isBlocked
                                ? "bg-rose-500 border-rose-500 text-white"
                                : "bg-white border-blue-500 text-blue-600 hover:bg-blue-50"
                            }`}
                            title={isCompleted ? "Marcar como pendiente" : "Marcar como completado"}
                          >
                            {isCompleted ? (
                              <Check className="w-3 h-3 stroke-[3]" />
                            ) : isBlocked ? (
                              <AlertCircle className="w-3 h-3" />
                            ) : (
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                            )}
                          </button>

                          {/* Milestone Box Card */}
                          <div
                            className={`p-4 rounded-2xl border transition-all ${
                              isCompleted
                                ? "bg-slate-50/80 border-slate-200 opacity-90"
                                : isBlocked
                                ? "bg-rose-50/40 border-rose-200"
                                : "bg-white border-slate-200 hover:border-blue-300 shadow-sm"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {m.phase && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                                      {m.phase}
                                    </span>
                                  )}
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      isCompleted
                                        ? "bg-emerald-100 text-emerald-700"
                                        : isBlocked
                                        ? "bg-rose-100 text-rose-700"
                                        : "bg-blue-100 text-blue-700"
                                    }`}
                                  >
                                    {isCompleted ? "Completado" : isBlocked ? "Bloqueado" : "En Curso"}
                                  </span>
                                  <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {m.dueDate}
                                  </span>
                                </div>

                                <h4
                                  className={`text-sm font-bold ${
                                    isCompleted ? "line-through text-slate-400" : "text-slate-900"
                                  }`}
                                >
                                  {m.title}
                                </h4>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-1 self-end sm:self-center opacity-80 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => handleStartEditMilestone(m)}
                                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                  title="Editar Hito"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => deleteMilestone(liveProject.id, m.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Eliminar Hito"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {m.description && (
                              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                                {m.description}
                              </p>
                            )}

                            {/* Deliverables Checklist */}
                            {m.deliverables && m.deliverables.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                                <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                                  <FileCheck className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Entregables & Checklist ({m.deliverables.length}):</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-1">
                                  {m.deliverables.map((deliv, dIdx) => (
                                    <div
                                      key={dIdx}
                                      className="flex items-center gap-2 text-xs text-slate-600"
                                    >
                                      <div
                                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                                          isCompleted
                                            ? "bg-emerald-500 border-emerald-500 text-white"
                                            : "border-slate-300 bg-white"
                                        }`}
                                      >
                                        {isCompleted && <Check className="w-2.5 h-2.5" />}
                                      </div>
                                      <span className={isCompleted ? "line-through text-slate-400" : ""}>
                                        {deliv}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: KANBAN ROADMAP VIEW */}
            {roadmapViewTab === "KANBAN" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Column: Pendientes */}
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-slate-400" />
                      Pendientes ({pendingCount})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {milestones
                      .filter((m) => !m.completed && m.status !== "IN_PROGRESS" && m.status !== "BLOCKED")
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2"
                        >
                          <div className="text-xs font-bold text-slate-900">{m.title}</div>
                          {m.phase && (
                            <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                              {m.phase}
                            </span>
                          )}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                            <span>{m.dueDate}</span>
                            <button
                              onClick={() => updateMilestone(liveProject.id, m.id, { status: "IN_PROGRESS" })}
                              className="text-blue-600 hover:text-blue-700 font-bold cursor-pointer"
                            >
                              Iniciar →
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Column: En Curso */}
                <div className="bg-blue-50/40 rounded-2xl p-3 border border-blue-200 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                    <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      En Curso ({inProgressCount})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {milestones
                      .filter((m) => !m.completed && m.status === "IN_PROGRESS")
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-2"
                        >
                          <div className="text-xs font-bold text-slate-900">{m.title}</div>
                          {m.phase && (
                            <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded">
                              {m.phase}
                            </span>
                          )}
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
                            <span className="text-slate-400">{m.dueDate}</span>
                            <button
                              onClick={() => handleToggleStatusQuick(m)}
                              className="text-emerald-600 hover:text-emerald-700 font-bold cursor-pointer"
                            >
                              Completar ✓
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Column: Completados */}
                <div className="bg-emerald-50/40 rounded-2xl p-3 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                    <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      Completados ({completedCount})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {milestones
                      .filter((m) => m.completed || m.status === "COMPLETED")
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-3 bg-white rounded-xl border border-emerald-200 shadow-2xs space-y-2 opacity-90"
                        >
                          <div className="text-xs font-bold text-slate-600 line-through">{m.title}</div>
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>{m.dueDate}</span>
                            <span className="text-emerald-600 font-bold">Listo ✓</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CHECKLIST TABLE VIEW */}
            {roadmapViewTab === "CHECKLIST" && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                    <tr>
                      <th className="p-3 w-10">Estado</th>
                      <th className="p-3">Hito / Tarea</th>
                      <th className="p-3">Fase</th>
                      <th className="p-3">Fecha Entrega</th>
                      <th className="p-3">Entregables</th>
                      <th className="p-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {milestones.map((m) => {
                      const isCompleted = m.completed || m.status === "COMPLETED";
                      return (
                        <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={isCompleted}
                              onChange={() => handleToggleStatusQuick(m)}
                              className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                            />
                          </td>
                          <td className={`p-3 font-bold ${isCompleted ? "line-through text-slate-400" : "text-slate-900"}`}>
                            {m.title}
                          </td>
                          <td className="p-3 text-slate-500">{m.phase || "-"}</td>
                          <td className="p-3 font-mono text-slate-600">{m.dueDate}</td>
                          <td className="p-3 text-slate-500">
                            {m.deliverables && m.deliverables.length > 0 ? `${m.deliverables.length} ítems` : "-"}
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => deleteMilestone(liveProject.id, m.id)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <span>Última actualización: {new Date(liveProject.updatedAt).toLocaleDateString()}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors cursor-pointer"
          >
            Cerrar Ficha de Proyecto
          </button>
        </div>
      </div>
    </div>
  );
};
