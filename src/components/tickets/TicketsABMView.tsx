import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Ticket,
  TicketPriority,
  TicketStatus,
  TicketCategory,
} from "../../types";
import {
  Plus,
  Search,
  Filter,
  Kanban,
  LayoutGrid,
  Table as TableIcon,
  List,
  Edit2,
  Trash2,
  MessageSquare,
  Paperclip,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  User,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export const TicketsABMView: React.FC = () => {
  const {
    tickets,
    addTicket,
    updateTicket,
    deleteTicket,
    addTicketComment,
    users,
    projects,
    currentUser,
  } = useApp();

  const [viewMode, setViewMode] = useState<"KANBAN" | "CARDS" | "TABLE" | "COMPACT">("TABLE");
  const [searchFilter, setSearchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [selectedTicketForDetail, setSelectedTicketForDetail] = useState<Ticket | null>(null);
  const [newCommentText, setNewCommentText] = useState("");

  // Form State for Create/Edit
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Hardware & Equipos" as TicketCategory,
    priority: "MEDIA" as TicketPriority,
    status: "NUEVA" as TicketStatus,
    assigneeId: users[0]?.id || "",
    projectId: "",
    estimatedHours: 4,
    tags: "Soporte, IT",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
  });

  const isUsuario = currentUser.role === "USUARIO";

  // Filter tickets
  const filteredTickets = (tickets || []).filter((t) => {
    const matchesSearch =
      (t.title || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (t.code || "").toLowerCase().includes(searchFilter.toLowerCase()) ||
      (t.description || "").toLowerCase().includes(searchFilter.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;
    const matchesCategory = categoryFilter === "ALL" || t.category === categoryFilter;

    // For standard users, show all their tickets or tickets created by them/assigned
    if (isUsuario) {
      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        (t.requesterId === currentUser?.id || t.assigneeId === currentUser?.id)
      );
    }

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const handleOpenCreate = () => {
    setFormData({
      title: "",
      description: "",
      category: "Hardware & Equipos",
      priority: "MEDIA",
      status: "NUEVA",
      assigneeId: (users || []).find((u) => (u?.department || "").toLowerCase().includes("soporte"))?.id || (users || [])[0]?.id || "",
      projectId: "",
      estimatedHours: 4,
      tags: "Soporte",
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (t: Ticket) => {
    setEditingTicket(t);
    setFormData({
      title: t.title,
      description: t.description,
      category: t.category,
      priority: t.priority,
      status: t.status,
      assigneeId: t.assigneeId,
      projectId: t.projectId || "",
      estimatedHours: t.estimatedHours || 4,
      tags: t.tags.join(", "),
      dueDate: t.dueDate,
    });
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const assignee = users.find((u) => u.id === formData.assigneeId) || users[0];
    const project = projects.find((p) => p.id === formData.projectId);

    addTicket({
      title: formData.title,
      description: formData.description,
      category: formData.category,
      priority: formData.priority,
      status: formData.status,
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      requesterEmail: currentUser.email,
      requesterAvatar: currentUser.avatar,
      assigneeId: assignee.id,
      assigneeName: assignee.name,
      assigneeAvatar: assignee.avatar,
      projectId: project?.id,
      projectName: project?.name,
      estimatedHours: Number(formData.estimatedHours),
      loggedHours: 0,
      tags: formData.tags.split(",").map((s) => s.trim()).filter(Boolean),
      dueDate: formData.dueDate,
    });

    setIsCreateModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;

    const assignee = users.find((u) => u.id === formData.assigneeId) || users[0];
    const project = projects.find((p) => p.id === formData.projectId);

    updateTicket(editingTicket.id, {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      priority: formData.priority,
      status: formData.status,
      assigneeId: assignee.id,
      assigneeName: assignee.name,
      assigneeAvatar: assignee.avatar,
      projectId: project?.id,
      projectName: project?.name,
      estimatedHours: Number(formData.estimatedHours),
      tags: formData.tags.split(",").map((s) => s.trim()).filter(Boolean),
      dueDate: formData.dueDate,
    });

    setEditingTicket(null);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketForDetail || !newCommentText.trim()) return;
    addTicketComment(selectedTicketForDetail.id, newCommentText.trim());
    setNewCommentText("");

    // Update local modal state
    setSelectedTicketForDetail((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        comments: [
          ...prev.comments,
          {
            id: `c-${Date.now()}`,
            userId: currentUser.id,
            userName: currentUser.name,
            userAvatar: currentUser.avatar,
            text: newCommentText.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      };
    });
  };

  const kanbanColumns: { status: TicketStatus; label: string; color: string }[] = [
    { status: "NUEVA", label: "Nueva Solicitud", color: "border-blue-400 bg-blue-50/50" },
    { status: "POR_INICIAR", label: "Por Iniciar", color: "border-amber-400 bg-amber-50/50" },
    { status: "EN_CURSO", label: "En Curso / Atención", color: "border-indigo-400 bg-indigo-50/50" },
    { status: "EN_CALIDAD", label: "Pruebas / Validación", color: "border-purple-400 bg-purple-50/50" },
    { status: "RESUELTO", label: "Resuelto & Entregado", color: "border-emerald-400 bg-emerald-50/50" },
  ];

  const getPriorityBadge = (p: TicketPriority) => {
    switch (p) {
      case "CRITICA":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">Crítica</span>;
      case "ALTA":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">Alta</span>;
      case "MEDIA":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">Media</span>;
      case "BAJA":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">Baja</span>;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header with Title & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>ABM de Solicitudes & Tickets de Soporte</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {filteredTickets.length} tickets
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isUsuario
              ? "Consulta y seguimiento de tus pedidos al área de IT"
              : "Recepción, priorización, asignación y resolución de requerimientos"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("KANBAN")}
              title="Vista Tablero Kanban"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "KANBAN" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tablero</span>
            </button>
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

          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20 cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Solicitud</span>
          </button>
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
              placeholder="Buscar por código, título o detalle..."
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
            <option value="NUEVA">Nuevas</option>
            <option value="POR_INICIAR">Por Iniciar</option>
            <option value="EN_CURSO">En Curso</option>
            <option value="EN_CALIDAD">En Validación</option>
            <option value="RESUELTO">Resueltos</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todas las Prioridades</option>
            <option value="CRITICA">Crítica</option>
            <option value="ALTA">Alta</option>
            <option value="MEDIA">Media</option>
            <option value="BAJA">Baja</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todas las Categorías</option>
            <option value="Hardware & Equipos">Hardware</option>
            <option value="Redes & Conectividad">Redes & Wi-Fi</option>
            <option value="Servidores & Cloud">Servidores</option>
            <option value="Desarrollo & ERP">Desarrollo & ERP</option>
            <option value="Cuentas & Accesos">Cuentas</option>
            <option value="Impresoras & Periféricos">Impresoras</option>
          </select>
        </div>
      </div>

      {/* Main Views */}
      {viewMode === "KANBAN" && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
          {kanbanColumns.map((col) => {
            const colTickets = filteredTickets.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                className="bg-slate-100/70 border border-slate-200 rounded-2xl p-3 flex flex-col min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="truncate">{col.label}</span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 bg-white text-slate-700 rounded-full border border-slate-200">
                    {colTickets.length}
                  </span>
                </div>

                {/* Tickets in column */}
                <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
                  {colTickets.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTicketForDetail(t)}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer space-y-2.5 group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded">
                          {t.code}
                        </span>
                        {getPriorityBadge(t.priority)}
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {t.title}
                      </h4>

                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {t.description}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <img
                            src={t.assigneeAvatar}
                            alt={t.assigneeName}
                            className="w-5 h-5 rounded-full object-cover border border-slate-200"
                            title={`Asignado a: ${t.assigneeName}`}
                          />
                          <span className="truncate max-w-[80px] text-slate-700 font-medium">
                            {t.assigneeName.split(" ")[0]}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-400">
                          {t.comments.length > 0 && (
                            <span className="flex items-center gap-0.5">
                              <MessageSquare className="w-3 h-3" />
                              {t.comments.length}
                            </span>
                          )}
                          <span className="text-slate-500 font-medium">{t.dueDate.slice(5)}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {colTickets.length === 0 && (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-xl">
                      Sin solicitudes
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Grid Cards View */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTickets.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all p-5 flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200">
                      {t.code}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {t.category}
                    </span>
                  </div>
                  {getPriorityBadge(t.priority)}
                </div>

                <div>
                  <h4
                    onClick={() => setSelectedTicketForDetail(t)}
                    className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors cursor-pointer line-clamp-2"
                  >
                    {t.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500 text-[11px]">Estado:</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                    {t.status.replace("_", " ")}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {(t.tags || []).map((tag, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px]">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <img
                    src={t.assigneeAvatar}
                    alt={t.assigneeName}
                    className="w-6 h-6 rounded-full object-cover border border-slate-200"
                  />
                  <div className="leading-tight">
                    <div className="text-[11px] font-bold text-slate-800">{t.assigneeName}</div>
                    <div className="text-[10px] text-slate-400">Técnico Asignado</div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedTicketForDetail(t)}
                    className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span>Ver</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(t)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    title="Modificar Ticket"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredTickets.length === 0 && (
            <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
              No se encontraron solicitudes con los filtros aplicados.
            </div>
          )}
        </div>
      )}

      {/* Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Código</th>
                  <th className="p-3.5">Título & Detalle</th>
                  <th className="p-3.5">Categoría</th>
                  <th className="p-3.5">Prioridad</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Asignado a</th>
                  <th className="p-3.5">Vencimiento</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-slate-900">{t.code}</td>
                    <td className="p-3.5 max-w-xs">
                      <div
                        onClick={() => setSelectedTicketForDetail(t)}
                        className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer truncate"
                      >
                        {t.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        Solicitado por: {t.requesterName}
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-600">{t.category}</td>
                    <td className="p-3.5">{getPriorityBadge(t.priority)}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {t.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <img
                          src={t.assigneeAvatar}
                          alt={t.assigneeName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="truncate">{t.assigneeName}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-500">{t.dueDate}</td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(t)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Modificar Ticket"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {!isUsuario && (
                        <button
                          onClick={() => deleteTicket(t.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar Ticket"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredTickets.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No se encontraron solicitudes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Compact List View */}
      {viewMode === "COMPACT" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {filteredTickets.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTicketForDetail(t)}
              className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                  {t.code}
                </span>
                {getPriorityBadge(t.priority)}
                <div className="truncate min-w-0">
                  <span className="text-xs font-bold text-slate-900 hover:text-blue-600 transition-colors mr-2">
                    {t.title}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    • {t.category}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-xs">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 hidden md:inline">
                  {t.status.replace("_", " ")}
                </span>
                <div className="flex items-center gap-1.5">
                  <img
                    src={t.assigneeAvatar}
                    alt={t.assigneeName}
                    className="w-5 h-5 rounded-full object-cover"
                    title={`Asignado a: ${t.assigneeName}`}
                  />
                  <span className="text-[11px] text-slate-600 font-medium hidden lg:inline">
                    {t.assigneeName.split(" ")[0]}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  {t.dueDate.slice(5)}
                </span>
                <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleOpenEdit(t)}
                    className="p-1 text-slate-400 hover:text-blue-600 rounded"
                    title="Editar"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredTickets.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">
              No hay solicitudes para mostrar.
            </div>
          )}
        </div>
      )}

      {/* CREATE TICKET MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Nueva Solicitud de Soporte / Requerimiento</span>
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
                <label className="block text-slate-700 font-bold mb-1">Título del Requerimiento</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Problema con la impresora multifunción o acceso a VPN"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Descripción Detallada</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Explica qué está sucediendo, qué mensaje de error aparece o qué necesitas..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                    <option value="Hardware & Equipos">Hardware & Equipos</option>
                    <option value="Redes & Conectividad">Redes & Conectividad</option>
                    <option value="Servidores & Cloud">Servidores & Cloud</option>
                    <option value="Desarrollo & ERP">Desarrollo & ERP</option>
                    <option value="Cuentas & Accesos">Cuentas & Accesos</option>
                    <option value="Impresoras & Periféricos">Impresoras & Periféricos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Prioridad</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="BAJA">Baja (Consultas/Mejoras)</option>
                    <option value="MEDIA">Media (Impacto individual)</option>
                    <option value="ALTA">Alta (Impacto grupal)</option>
                    <option value="CRITICA">Crítica (Operación detenida)</option>
                  </select>
                </div>
              </div>

              {!isUsuario && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Técnico Asignado</label>
                    <select
                      value={formData.assigneeId}
                      onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.department})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Proyecto Vinculado</label>
                    <select
                      value={formData.projectId}
                      onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    >
                      <option value="">Ninguno (Soporte General)</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code}: {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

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
                  Guardar Solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TICKET MODAL */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-blue-600" />
                <span>Modificar Ticket: {editingTicket.code}</span>
              </h3>
              <button
                onClick={() => setEditingTicket(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Descripción</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="NUEVA">Nueva</option>
                    <option value="POR_INICIAR">Por Iniciar</option>
                    <option value="EN_CURSO">En Curso</option>
                    <option value="EN_CALIDAD">En Validación</option>
                    <option value="RESUELTO">Resuelto</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Prioridad</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="BAJA">Baja</option>
                    <option value="MEDIA">Media</option>
                    <option value="ALTA">Alta</option>
                    <option value="CRITICA">Crítica</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Técnico</label>
                  <select
                    value={formData.assigneeId}
                    onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTicket(null)}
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

      {/* TICKET DETAIL & COMMENTS MODAL */}
      {selectedTicketForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                  {selectedTicketForDetail.code}
                </span>
                {getPriorityBadge(selectedTicketForDetail.priority)}
                <span className="text-xs px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-semibold">
                  {selectedTicketForDetail.status}
                </span>
              </div>
              <button
                onClick={() => setSelectedTicketForDetail(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedTicketForDetail.title}</h3>
                <p className="text-slate-600 mt-2 text-xs leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {selectedTicketForDetail.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="text-slate-400 font-medium">Solicitante</div>
                  <div className="font-bold text-slate-800 truncate mt-0.5">
                    {selectedTicketForDetail.requesterName}
                  </div>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="text-slate-400 font-medium">Asignado a</div>
                  <div className="font-bold text-slate-800 truncate mt-0.5">
                    {selectedTicketForDetail.assigneeName}
                  </div>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="text-slate-400 font-medium">Categoría</div>
                  <div className="font-bold text-slate-800 truncate mt-0.5">
                    {selectedTicketForDetail.category}
                  </div>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="text-slate-400 font-medium">Vencimiento</div>
                  <div className="font-bold text-slate-800 truncate mt-0.5">
                    {selectedTicketForDetail.dueDate}
                  </div>
                </div>
              </div>

              {/* Comments / Activity Stream */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                  <span>Historial de Comentarios & Diagnóstico ({selectedTicketForDetail.comments.length})</span>
                </h4>

                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {selectedTicketForDetail.comments.map((c) => (
                    <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2.5">
                      <img src={c.userAvatar} alt={c.userName} className="w-6 h-6 rounded-full object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-bold text-slate-800">{c.userName}</span>
                          <span>{new Date(c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <p className="text-slate-700 text-xs mt-1">{c.text}</p>
                      </div>
                    </div>
                  ))}

                  {selectedTicketForDetail.comments.length === 0 && (
                    <div className="text-center py-4 text-slate-400 text-xs">
                      Aún no hay comentarios en este ticket.
                    </div>
                  )}
                </div>

                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Escribir una actualización o diagnóstico..."
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!newCommentText.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all disabled:opacity-40 cursor-pointer"
                  >
                    Enviar
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
