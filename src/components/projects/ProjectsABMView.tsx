import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Project, ProjectCategory, ProjectStatus } from "../../types";
import { ProjectDetailModal } from "./ProjectDetailModal";
import {
  Plus,
  FolderGit2,
  Calendar,
  DollarSign,
  CheckSquare,
  Edit2,
  Trash2,
  Check,
  X,
  Layers,
  ArrowRight,
  ExternalLink,
  LayoutGrid,
  Table as TableIcon,
  GitCommit,
  List,
  Search,
  Filter,
  Eye,
} from "lucide-react";

export const ProjectsABMView: React.FC = () => {
  const {
    projects,
    addProject,
    updateProject,
    deleteProject,
    toggleMilestone,
    users,
    currentUser,
  } = useApp();

  const [viewMode, setViewMode] = useState<"CARDS" | "TABLE" | "TIMELINE" | "COMPACT">("TABLE");
  const [searchFilter, setSearchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<Project | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Desarrollo / Core API" as ProjectCategory,
    status: "EN_DESARROLLO" as ProjectStatus,
    progress: 10,
    leaderId: users[0]?.id || "",
    budgetTotal: 15000,
    budgetUsed: 2500,
    startDate: new Date().toISOString().split("T")[0],
    targetDate: new Date(Date.now() + 86400000 * 60).toISOString().split("T")[0],
    techStack: "Node.js, React, PostgreSQL",
    gitRepo: "https://github.com/smartans/new-repo",
  });

  const handleOpenCreate = () => {
    setFormData({
      name: "",
      description: "",
      category: "Desarrollo / Core API",
      status: "PLANIFICACION",
      progress: 0,
      leaderId: users[0]?.id || "",
      budgetTotal: 15000,
      budgetUsed: 0,
      startDate: new Date().toISOString().split("T")[0],
      targetDate: new Date(Date.now() + 86400000 * 60).toISOString().split("T")[0],
      techStack: "Node.js, React, PostgreSQL",
      gitRepo: "https://github.com/smartans/project",
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (p: Project) => {
    setEditingProject(p);
    setFormData({
      name: p.name,
      description: p.description,
      category: p.category,
      status: p.status,
      progress: p.progress,
      leaderId: p.leaderId,
      budgetTotal: p.budgetTotal,
      budgetUsed: p.budgetUsed,
      startDate: p.startDate,
      targetDate: p.targetDate,
      techStack: p.techStack.join(", "),
      gitRepo: p.gitRepo || "",
    });
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const leader = users.find((u) => u.id === formData.leaderId) || users[0];

    addProject({
      name: formData.name,
      description: formData.description,
      category: formData.category,
      status: formData.status,
      progress: Number(formData.progress),
      leaderId: leader.id,
      leaderName: leader.name,
      leaderAvatar: leader.avatar,
      teamMemberIds: [leader.id],
      budgetTotal: Number(formData.budgetTotal),
      budgetUsed: Number(formData.budgetUsed),
      startDate: formData.startDate,
      targetDate: formData.targetDate,
      techStack: formData.techStack.split(",").map((s) => s.trim()).filter(Boolean),
      gitRepo: formData.gitRepo,
      milestones: [
        { id: `m-${Date.now()}-1`, title: "Fase 1: Análisis y Arquitectura", dueDate: formData.startDate, completed: true },
        { id: `m-${Date.now()}-2`, title: "Fase 2: Desarrollo Core & Integraciones", dueDate: formData.targetDate, completed: false },
        { id: `m-${Date.now()}-3`, title: "Fase 3: Pruebas QA y Despliegue", dueDate: formData.targetDate, completed: false },
      ],
    });

    setIsCreateModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    const leader = users.find((u) => u.id === formData.leaderId) || users[0];

    updateProject(editingProject.id, {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      status: formData.status,
      progress: Number(formData.progress),
      leaderId: leader.id,
      leaderName: leader.name,
      leaderAvatar: leader.avatar,
      budgetTotal: Number(formData.budgetTotal),
      budgetUsed: Number(formData.budgetUsed),
      startDate: formData.startDate,
      targetDate: formData.targetDate,
      techStack: formData.techStack.split(",").map((s) => s.trim()).filter(Boolean),
      gitRepo: formData.gitRepo,
    });

    setEditingProject(null);
  };

  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  const filteredProjects = (projects || []).filter((p) => {
    const matchesSearch =
      (p.name || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (p.code || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (p.description || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (p.leaderName || "").toLowerCase().includes(searchFilter.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    const matchesCategory = categoryFilter === "ALL" || p.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>ABM de Proyectos & Desarrollos IT</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {filteredProjects.length} iniciativas
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Planificación estratégica, seguimiento de hitos, stack tecnológico y control presupuestario
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("CARDS")}
              title="Vista Tarjetas Cuadrícula"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "CARDS" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode("TABLE")}
              title="Vista Tabla Completa"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TABLE" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tabla</span>
            </button>
            <button
              onClick={() => setViewMode("TIMELINE")}
              title="Vista Hitos & Roadmap"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TIMELINE" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <GitCommit className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Roadmap</span>
            </button>
            <button
              onClick={() => setViewMode("COMPACT")}
              title="Vista Lista Compacta"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "COMPACT" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Lista</span>
            </button>
          </div>

          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Proyecto</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Buscar por nombre, código o líder..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Filtros:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todos los Estados</option>
            <option value="PLANIFICACION">Planificación</option>
            <option value="EN_DESARROLLO">En Desarrollo</option>
            <option value="EN_TESTING">Testing / QA</option>
            <option value="EN_PRODUCCION">En Producción</option>
            <option value="PAUSADO">Pausado</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todas las Categorías</option>
            <option value="Desarrollo / Core API">Desarrollo / Core API</option>
            <option value="Infraestructura & Cloud">Infraestructura & Cloud</option>
            <option value="Seguridad & Compliance">Seguridad & Compliance</option>
            <option value="Integraciones & Webhooks">Integraciones</option>
            <option value="IA & Agentes Autónomos">IA & Agentes</option>
          </select>
        </div>
      </div>

      {/* Projects Grid View */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((proj) => {
            const milestones = proj.milestones || [];
            const completedMilestones = milestones.filter((m) => m.completed).length;
            const techList = proj.techStack || [];

            return (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200">
                        {proj.code}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {proj.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {isSuperAdmin && (
                        <>
                          <button
                            onClick={() => handleOpenEdit(proj)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Modificar Proyecto"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProject(proj.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar Proyecto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3
                      onClick={() => setSelectedProjectForDetail(proj)}
                      className="text-sm font-bold text-slate-900 hover:text-blue-600 cursor-pointer transition-colors"
                    >
                      {proj.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {proj.description}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Progreso General:</span>
                      <span className="font-bold text-blue-600">{proj.progress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          proj.progress >= 80 ? "bg-emerald-500" : "bg-blue-600"
                        }`}
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Milestones Preview */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                      <span>Hitos & Entregables:</span>
                      <span>
                        {completedMilestones}/{milestones.length} Completados
                      </span>
                    </div>

                    <div className="space-y-1">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          onClick={() => toggleMilestone(proj.id, m.id)}
                          className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer select-none"
                        >
                          <div
                            className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-colors ${
                              m.completed
                                ? "bg-emerald-500 border-emerald-500 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {m.completed && <Check className="w-2.5 h-2.5" />}
                          </div>
                          <span className={`truncate ${m.completed ? "line-through text-slate-400" : ""}`}>
                            {m.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tech Stack tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {techList.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-2">
                    <img
                      src={proj.leaderAvatar}
                      alt={proj.leaderName}
                      className="w-6 h-6 rounded-full object-cover border border-slate-200"
                    />
                    <span className="font-bold text-slate-700 truncate">{proj.leaderName}</span>
                  </div>

                  <button
                    onClick={() => setSelectedProjectForDetail(proj)}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>Abrir Roadmap</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Projects Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Código</th>
                  <th className="p-3.5">Proyecto & Alcance</th>
                  <th className="p-3.5">Categoría</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Progreso</th>
                  <th className="p-3.5">Líder Técnico</th>
                  <th className="p-3.5">Presupuesto</th>
                  <th className="p-3.5">Fecha Meta</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-slate-900">{p.code}</td>
                    <td className="p-3.5 max-w-xs">
                      <div
                        onClick={() => setSelectedProjectForDetail(p)}
                        className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer truncate flex items-center gap-1.5"
                      >
                        <span>{p.name}</span>
                        <Eye className="w-3 h-3 text-blue-500 shrink-0" />
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {p.description}
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-600">{p.category}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {p.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-3.5 w-32">
                      <div
                        onClick={() => setSelectedProjectForDetail(p)}
                        className="flex items-center gap-2 cursor-pointer hover:opacity-80"
                        title="Ver detalle del progreso"
                      >
                        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-700 text-[11px]">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <img
                          src={p.leaderAvatar}
                          alt={p.leaderName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="truncate">{p.leaderName}</span>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-slate-700">
                      ${p.budgetUsed.toLocaleString()} / ${p.budgetTotal.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-slate-500">{p.targetDate}</td>
                    <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedProjectForDetail(p)}
                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                        title="Abrir Ficha de Proyecto y Roadmap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Roadmap</span>
                      </button>
                      {isSuperAdmin && (
                        <>
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Modificar Proyecto"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProject(p.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar Proyecto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredProjects.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-400">
                      No se encontraron proyectos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Timeline Roadmap View */}
      {viewMode === "TIMELINE" && (
        <div className="space-y-6">
          {filteredProjects.map((proj) => {
            const milestones = proj.milestones || [];
            return (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200">
                      {proj.code}
                    </span>
                    <h3
                      onClick={() => setSelectedProjectForDetail(proj)}
                      className="text-base font-bold text-slate-900 hover:text-blue-600 cursor-pointer"
                    >
                      {proj.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>Inicio: <strong>{proj.startDate}</strong></span>
                    <span>•</span>
                    <span>Entrega: <strong>{proj.targetDate}</strong></span>
                    <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {proj.progress}% Completado
                    </span>
                  </div>
                </div>

                {/* Milestones Flow */}
                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {milestones.map((m, idx) => (
                    <div key={m.id} className="relative flex items-start gap-4">
                      <div
                        onClick={() => toggleMilestone(proj.id, m.id)}
                        className={`absolute -left-6 top-0.5 w-4 h-4 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all ${
                          m.completed
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "bg-white border-slate-300"
                        }`}
                      >
                        {m.completed && <Check className="w-2.5 h-2.5" />}
                      </div>

                      <div className="flex-1 bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className={`text-xs font-bold ${m.completed ? "line-through text-slate-400" : "text-slate-800"}`}>
                            {m.title}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Fecha comprometida: {m.dueDate}
                          </div>
                        </div>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          m.completed ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`}>
                          {m.completed ? "Hito Completado" : "En Desarrollo"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compact List View */}
      {viewMode === "COMPACT" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {filteredProjects.map((proj) => (
            <div
              key={proj.id}
              onClick={() => setSelectedProjectForDetail(proj)}
              className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                  {proj.code}
                </span>
                <div className="truncate min-w-0">
                  <span className="text-xs font-bold text-slate-900 hover:text-blue-600 transition-colors mr-2">
                    {proj.name}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    • {proj.category}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 text-xs">
                <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden hidden md:block">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
                <span className="font-bold text-blue-600 text-xs">{proj.progress}%</span>
                <div className="flex items-center gap-1.5">
                  <img
                    src={proj.leaderAvatar}
                    alt={proj.leaderName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="text-[11px] text-slate-600 font-medium hidden lg:inline">
                    {proj.leaderName.split(" ")[0]}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  {proj.targetDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE PROJECT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Nuevo Proyecto de Desarrollo IT</span>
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
                <label className="block text-slate-700 font-bold mb-1">Nombre del Proyecto</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Nuevo Agente de Voz & Atención Telefónica con IA"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Descripción y Objetivos</label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe el alcance y resultado esperado..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Categoría</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="Desarrollo / Core API">Desarrollo / Core API</option>
                    <option value="Integración ERP / SAP">Integración ERP / SAP</option>
                    <option value="Agente de Voz & IA">Agente de Voz & IA</option>
                    <option value="Infraestructura & Cloud">Infraestructura & Cloud</option>
                    <option value="App Mobile & Portal Web">App Mobile & Portal Web</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Líder Técnico</label>
                  <select
                    value={formData.leaderId}
                    onChange={(e) => setFormData({ ...formData, leaderId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.department})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Presupuesto (USD)</label>
                  <input
                    type="number"
                    value={formData.budgetTotal}
                    onChange={(e) => setFormData({ ...formData, budgetTotal: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Fecha Objetivo</label>
                  <input
                    type="date"
                    value={formData.targetDate}
                    onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Tecnologías (separadas por coma)</label>
                <input
                  type="text"
                  value={formData.techStack}
                  onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                  placeholder="Node.js, Docker, PostgreSQL, React..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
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
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Proyecto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PROJECT MODAL */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-blue-600" />
                <span>Modificar Proyecto: {editingProject.code}</span>
              </h3>
              <button
                onClick={() => setEditingProject(null)}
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
                  <label className="block text-slate-700 font-bold mb-1">Progreso ({formData.progress}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.progress}
                    onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="PLANIFICACION">Planificación</option>
                    <option value="EN_DESARROLLO">En Desarrollo</option>
                    <option value="EN_PRUEBAS">En Pruebas</option>
                    <option value="EN_PRODUCCION">En Producción</option>
                    <option value="MANTENIMIENTO">Mantenimiento</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT DETAIL & ROADMAP WORKSPACE MODAL */}
      {selectedProjectForDetail && (
        <ProjectDetailModal
          project={selectedProjectForDetail}
          onClose={() => setSelectedProjectForDetail(null)}
          onOpenEdit={(p) => handleOpenEdit(p)}
        />
      )}
    </div>
  );
};
