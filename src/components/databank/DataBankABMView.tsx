import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { DataBankDoc, DocCategory } from "../../types";
import {
  Plus,
  BookOpen,
  Search,
  Tag,
  Eye,
  Edit2,
  Trash2,
  Copy,
  Check,
  X,
  FileText,
  Terminal,
  Shield,
  Server,
  FolderOpen,
  LayoutGrid,
  Table as TableIcon,
  List,
} from "lucide-react";

export const DataBankABMView: React.FC = () => {
  const {
    databankDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    incrementDocViews,
    currentUser,
  } = useApp();

  const [viewMode, setViewMode] = useState<"TABLE" | "CARDS" | "COMPACT">("TABLE");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedDocForReading, setSelectedDocForReading] = useState<DataBankDoc | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DataBankDoc | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "Procedimientos & Runbooks" as DocCategory,
    summary: "",
    content: "",
    tags: "Linux, Procedimiento, Soporte",
    version: "1.0",
    status: "PUBLICADO" as "PUBLICADO" | "BORRADOR" | "EN_REVISION" | "OBSOLETO",
  });

  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  const categories: DocCategory[] = [
    "Servidores & Infraestructura",
    "Redes & VPN",
    "Procedimientos & Runbooks",
    "Credenciales & Accesos",
    "Arquitectura de Software",
    "Manuales & Guías de Usuario",
    "Políticas de Seguridad IT",
  ];

  const filteredDocs = databankDocs.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.code.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = selectedCategory === "ALL" || doc.category === selectedCategory;

    return matchesSearch && matchesCat;
  });

  const handleOpenCreate = () => {
    setFormData({
      title: "",
      category: "Procedimientos & Runbooks",
      summary: "",
      content: `# Título del Procedimiento

## 1. Objetivo
Describe brevemente para qué sirve esta guía.

## 2. Parámetros y Requisitos
- Servidor: \`10.0.0.X\`
- Puerto: \`8080\`

## 3. Pasos de Ejecución
1. Conectarse vía SSH: \`ssh user@host\`
2. Reiniciar el servicio: \`sudo systemctl restart service\`
3. Validar logs: \`tail -f /var/log/syslog\``,
      tags: "Linux, Procedimiento, IT",
      version: "1.0",
      status: "PUBLICADO",
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (doc: DataBankDoc) => {
    setEditingDoc(doc);
    setFormData({
      title: doc.title,
      category: doc.category,
      summary: doc.summary,
      content: doc.content,
      tags: doc.tags.join(", "),
      version: doc.version,
      status: doc.status,
    });
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addDoc({
      title: formData.title,
      category: formData.category,
      summary: formData.summary,
      content: formData.content,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      version: formData.version,
      status: formData.status,
      tags: formData.tags.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setIsCreateModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    updateDoc(editingDoc.id, {
      title: formData.title,
      category: formData.category,
      summary: formData.summary,
      content: formData.content,
      version: formData.version,
      status: formData.status,
      tags: formData.tags.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setEditingDoc(null);
  };

  const handleReadDoc = (doc: DataBankDoc) => {
    incrementDocViews(doc.id);
    setSelectedDocForReading(doc);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <span>DataBank • Documentación & Runbooks IT</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {filteredDocs.length} documentos
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Base de conocimiento técnico oficial: configuraciones de servidores, runbooks, políticas y accesos
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("CARDS")}
              title="Vista Tarjetas Cuadrícula"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "CARDS" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode("TABLE")}
              title="Vista Tabla Completa"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TABLE" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tabla</span>
            </button>
            <button
              onClick={() => setViewMode("COMPACT")}
              title="Vista Lista Compacta"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "COMPACT" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Lista</span>
            </button>
          </div>

          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Documento</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por comando, servidor, tecnología o título..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          <button
            onClick={() => setSelectedCategory("ALL")}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 ${
              selectedCategory === "ALL"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Todas ({databankDocs.length})
          </button>

          {categories.map((cat) => {
            const count = databankDocs.filter((d) => d.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: Grid Cards */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all p-5 flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded border border-indigo-200">
                    {doc.code}
                  </span>

                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {doc.views}
                    </span>

                    {isSuperAdmin && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(doc)}
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors cursor-pointer"
                          title="Modificar Doc"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteDoc(doc.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                          title="Eliminar Doc"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3
                    onClick={() => handleReadDoc(doc)}
                    className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 cursor-pointer transition-colors line-clamp-2"
                  >
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {doc.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(doc.tags || []).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <img
                    src={doc.authorAvatar}
                    alt={doc.authorName}
                    className="w-5 h-5 rounded-full object-cover border border-slate-200"
                  />
                  <span className="font-medium text-slate-700 truncate">{doc.authorName}</span>
                </div>

                <button
                  onClick={() => handleReadDoc(doc)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  Ver Runbook →
                </button>
              </div>
            </div>
          ))}
          {filteredDocs.length === 0 && (
            <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
              No se encontraron guías o runbooks con los filtros seleccionados.
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Código</th>
                  <th className="p-3.5">Título & Resumen</th>
                  <th className="p-3.5">Categoría</th>
                  <th className="p-3.5">Versión / Estado</th>
                  <th className="p-3.5">Autor</th>
                  <th className="p-3.5">Vistas</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-slate-900">{doc.code}</td>
                    <td className="p-3.5 max-w-sm">
                      <div
                        onClick={() => handleReadDoc(doc)}
                        className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer truncate"
                      >
                        {doc.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {doc.summary}
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-600">{doc.category}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 mr-1.5">
                        v{doc.version}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {doc.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <img
                          src={doc.authorAvatar}
                          alt={doc.authorName}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="truncate">{doc.authorName}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {doc.views}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleReadDoc(doc)}
                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Leer
                      </button>
                      {isSuperAdmin && (
                        <>
                          <button
                            onClick={() => handleOpenEdit(doc)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteDoc(doc.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredDocs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No se encontraron documentos técnicos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: Compact List View */}
      {viewMode === "COMPACT" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => handleReadDoc(doc)}
              className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                  {doc.code}
                </span>
                <div className="truncate min-w-0">
                  <span className="text-xs font-bold text-slate-900 hover:text-indigo-600 transition-colors mr-2">
                    {doc.title}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    • {doc.category}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-xs">
                <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1 hidden md:flex">
                  <Eye className="w-3 h-3 text-slate-400" />
                  {doc.views}
                </span>
                <div className="flex items-center gap-1.5">
                  <img
                    src={doc.authorAvatar}
                    alt={doc.authorName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="text-[11px] text-slate-600 font-medium hidden lg:inline">
                    {doc.authorName.split(" ")[0]}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {filteredDocs.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">
              No hay documentos para mostrar.
            </div>
          )}
        </div>
      )}

      {/* READING / VIEWER MODAL */}
      {selectedDocForReading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-indigo-500/30 text-indigo-200 rounded">
                      {selectedDocForReading.code}
                    </span>
                    <span className="text-[10px] text-slate-400">v{selectedDocForReading.version}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white mt-0.5 truncate max-w-md">
                    {selectedDocForReading.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(selectedDocForReading.content)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSnippet ? "Copiado" : "Copiar"}</span>
                </button>

                <button
                  onClick={() => setSelectedDocForReading(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1 bg-white">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                <strong>Resumen Técnico:</strong> {selectedDocForReading.summary}
              </div>

              {/* Pre-formatted content renderer */}
              <div className="prose prose-sm max-w-none text-slate-800 space-y-3 font-sans">
                <pre className="p-4 bg-slate-950 text-slate-100 rounded-xl overflow-x-auto text-xs font-mono border border-slate-800 leading-relaxed">
                  {selectedDocForReading.content}
                </pre>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Categoría: <strong>{selectedDocForReading.category}</strong></span>
                <span>Última revisión: {selectedDocForReading.updatedAt}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE DOC MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                <span>Publicar Documento Técnico en DataBank</span>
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
                <label className="block text-slate-700 font-bold mb-1">Título del Documento</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Protocolo de Conexión VPN y Desbloqueo de Cuentas"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Versión</label>
                  <input
                    type="text"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Resumen Ejecutivo</label>
                <input
                  type="text"
                  required
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Breve descripción del alcance y objetivo del documento..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Contenido Técnico (Markdown / Procedimiento)</label>
                <textarea
                  rows={8}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 text-slate-100 font-mono text-xs border border-slate-800 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Tags (separados por coma)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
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
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Publicar Documento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DOC MODAL */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-indigo-600" />
                <span>Modificar Documento: {editingDoc.code}</span>
              </h3>
              <button
                onClick={() => setEditingDoc(null)}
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
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Contenido Markdown</label>
                <textarea
                  rows={8}
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 text-slate-100 font-mono text-xs border border-slate-800 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingDoc(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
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
