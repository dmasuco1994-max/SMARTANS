import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { User, UserRole } from "../../types";
import {
  Users,
  Shield,
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Check,
  X,
  Mail,
  Building,
  Phone,
  Lock,
  LayoutGrid,
  Table as TableIcon,
  List,
} from "lucide-react";

export const UsersRolesABMView: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, currentUser } = useApp();

  const [viewMode, setViewMode] = useState<"TABLE" | "CARDS" | "COMPACT">("TABLE");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const isSuperAdmin = currentUser?.role === "SUPER_ADMIN";

  // Preset Avatars Gallery for user selection
  const avatarPresets = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
  ];

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "USUARIO" as UserRole,
    department: "Operaciones & Logística",
    avatar: avatarPresets[0],
    phone: "+54 11 5555-0100",
    status: "ONLINE" as User["status"],
    skills: ["Soporte IT", "Hardware", "Windows / Linux"],
  });

  const handleOpenCreate = () => {
    if (!isSuperAdmin) {
      setPermissionError("Permiso denegado: Solo el rol SUPER_ADMIN puede crear nuevos usuarios.");
      setTimeout(() => setPermissionError(null), 4000);
      return;
    }
    setFormData({
      name: "",
      email: "",
      role: "USUARIO",
      department: "Operaciones & Logística",
      avatar: avatarPresets[Math.floor(Math.random() * avatarPresets.length)],
      phone: "+54 11 5555-0199",
      status: "ONLINE",
      skills: ["Soporte General", "Atención a Usuarios"],
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    if (!isSuperAdmin && user.id !== currentUser?.id) {
      setPermissionError("Permiso denegado: Solo el rol SUPER_ADMIN puede modificar perfiles de otros usuarios.");
      setTimeout(() => setPermissionError(null), 4000);
      return;
    }
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      avatar: user.avatar,
      phone: user.phone || "",
      status: user.status,
      skills: user.skills || ["Soporte"],
    });
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (!isSuperAdmin) {
      setPermissionError("Permiso denegado: Solo SUPER_ADMIN puede dar de baja usuarios.");
      setTimeout(() => setPermissionError(null), 4000);
      return;
    }
    if (userId === currentUser?.id) {
      setPermissionError("Acción bloqueada: No puedes eliminar tu propio usuario activo.");
      setTimeout(() => setPermissionError(null), 4000);
      return;
    }
    deleteUser(userId);
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    addUser({
      name: formData.name,
      email: formData.email,
      role: formData.role,
      department: formData.department,
      avatar: formData.avatar,
      phone: formData.phone,
      status: formData.status,
      skills: formData.skills,
    });
    setIsCreateModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    // Security: Only SUPER_ADMIN can change roles
    const safeRole = isSuperAdmin ? formData.role : editingUser.role;

    updateUser(editingUser.id, {
      name: formData.name,
      email: formData.email,
      role: safeRole,
      department: formData.department,
      avatar: formData.avatar,
      phone: formData.phone,
      status: formData.status,
      skills: formData.skills,
    });
    setEditingUser(null);
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "SUPER_ADMIN":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            Super Admin (Acceso Total)
          </span>
        );
      case "DIRECTOR":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Director (Estrategia & Desempeño)
          </span>
        );
      case "USUARIO":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Usuario (Solicitudes & Tickets)
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            <span>ABM de Usuarios, Roles & Control de Acceso (RBAC)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Alta, baja y modificación de usuarios corporativos, asignación de fotos de perfil y permisos por rol
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("TABLE")}
              title="Vista Tabla Completa"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TABLE" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tabla</span>
            </button>
            <button
              onClick={() => setViewMode("CARDS")}
              title="Vista Tarjetas Cuadrícula"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "CARDS" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tarjetas</span>
            </button>
            <button
              onClick={() => setViewMode("COMPACT")}
              title="Vista Lista Compacta"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "COMPACT" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Lista</span>
            </button>
          </div>

          {isSuperAdmin && (
            <button
              onClick={handleOpenCreate}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-purple-600/20 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Usuario</span>
            </button>
          )}
        </div>
      </div>

      {permissionError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
          <Lock className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{permissionError}</span>
        </div>
      )}

      {/* Permissions Matrix Explanation Card */}
      <div className="bg-slate-900 text-slate-200 p-5 rounded-2xl border border-slate-800 shadow-md space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
          <Shield className="w-4 h-4" />
          <span>Matriz de Gobernanza & Restricciones de Visibilidad</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-purple-300">Super Admin</div>
            <p className="text-[11px] text-slate-400">
              Acceso irrestricto a todos los módulos: Usuarios, Logs, Config Telegram, DataBank, Proyectos, Stock, Monitor y Dashboard.
            </p>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-blue-300">Director</div>
            <p className="text-[11px] text-slate-400">
              Acceso a Panel de Dirección (desempeño de técnicos IT), Tickets, Proyectos, DataBank, Stock y Monitor. Sin acceso a Logs ni gobernanza técnica.
            </p>
          </div>
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-300">Usuario</div>
            <p className="text-[11px] text-slate-400">
              Vista restringida única y exclusivamente a sus Solicitudes y Tickets de soporte y seguimiento de sus pedidos.
            </p>
          </div>
        </div>
      </div>

      {/* VIEW 1: Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Colaborador / Foto</th>
                  <th className="p-3.5">Email Corporativo</th>
                  <th className="p-3.5">Rol de Sistema</th>
                  <th className="p-3.5">Departamento</th>
                  <th className="p-3.5">Teléfono</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-sm shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{user.name}</div>
                          <div className="text-[10px] text-slate-400">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-800">{user.email}</td>
                    <td className="p-3.5">{getRoleBadge(user.role)}</td>
                    <td className="p-3.5 text-slate-600">{user.department}</td>
                    <td className="p-3.5 text-slate-500">{user.phone || "—"}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {user.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(user)}
                        className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                        title="Editar Usuario"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {user.id !== currentUser.id && isSuperAdmin && (
                        <button
                          onClick={() => handleDeleteUser(user.id, user.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar Usuario"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: Grid Cards */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {users.map((user) => (
            <div
              key={user.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-200 transition-all p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-purple-100 shadow-sm"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{user.name}</h4>
                      <div className="text-[11px] text-slate-500 font-medium">{user.department}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {user.status}
                  </span>
                </div>

                <div className="pt-2">{getRoleBadge(user.role)}</div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                </div>

                {user.skills && user.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {user.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-1">
                <button
                  onClick={() => handleOpenEdit(user)}
                  className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                  title="Editar Usuario"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                {user.id !== currentUser.id && isSuperAdmin && (
                  <button
                    onClick={() => handleDeleteUser(user.id, user.name)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar Usuario"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 3: Compact List View */}
      {viewMode === "COMPACT" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {users.map((user) => (
            <div
              key={user.id}
              className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200"
                />
                <div className="truncate min-w-0">
                  <span className="text-xs font-bold text-slate-900 mr-2">{user.name}</span>
                  <span className="text-[11px] text-slate-500 hidden sm:inline">{user.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-xs">
                {getRoleBadge(user.role)}
                <span className="text-[11px] text-slate-600 hidden md:inline">{user.department}</span>
                <button
                  onClick={() => handleOpenEdit(user)}
                  className="p-1 text-slate-400 hover:text-purple-600 rounded cursor-pointer"
                  title="Editar"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE USER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-purple-600" />
                <span>Registrar Nuevo Usuario en SMARTANS</span>
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Laura Rossi"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Email Corporativo</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="lrossi@smartans.io"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Rol en la Plataforma</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    <option value="USUARIO">USUARIO (Sólo Tickets)</option>
                    <option value="DIRECTOR">DIRECTOR (Panel de Dirección & Operaciones)</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN (Control Total)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Departamento / Área</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Sistemas / Finanzas / etc."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Teléfono</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Avatar Selector with Presets */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-slate-700 font-bold">
                  Seleccionar Imagen / Foto de Perfil
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.avatar}
                    alt="Preview"
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shadow-md shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="url"
                      value={formData.avatar}
                      onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      placeholder="URL personalizada de imagen..."
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none text-slate-600"
                    />
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 font-medium">O elige de la galería:</div>
                <div className="flex flex-wrap gap-2">
                  {avatarPresets.map((imgUrl, idx) => (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt="Preset"
                      onClick={() => setFormData({ ...formData, avatar: imgUrl })}
                      className={`w-10 h-10 rounded-full object-cover cursor-pointer border-2 transition-all hover:scale-105 ${
                        formData.avatar === imgUrl ? "border-purple-600 ring-2 ring-purple-300" : "border-slate-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-purple-600" />
                <span>Modificar Usuario: {editingUser.name}</span>
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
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
                  <label className="block text-slate-700 font-bold mb-1">Rol</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    <option value="USUARIO">USUARIO (Sólo Tickets)</option>
                    <option value="DIRECTOR">DIRECTOR (Panel de Dirección & Operaciones)</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN (Control Total)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Departamento</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Avatar Selector with Presets */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-slate-700 font-bold">Foto de Perfil</label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.avatar}
                    alt="Preview"
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shadow-md shrink-0"
                  />
                  <div className="flex-1">
                    <input
                      type="url"
                      value={formData.avatar}
                      onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {avatarPresets.map((imgUrl, idx) => (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt="Preset"
                      onClick={() => setFormData({ ...formData, avatar: imgUrl })}
                      className={`w-9 h-9 rounded-full object-cover cursor-pointer border-2 transition-all ${
                        formData.avatar === imgUrl ? "border-purple-600 ring-2 ring-purple-300" : "border-slate-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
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
