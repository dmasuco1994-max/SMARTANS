import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { StockAsset, AssetCategory, AssetStatus } from "../../types";
import {
  Boxes,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Laptop,
  Server,
  Monitor,
  Network,
  Headphones,
  Printer,
  FileCode,
  Smartphone,
  CheckCircle2,
  Clock,
  Wrench,
  AlertTriangle,
  UserCheck,
  Building,
  QrCode,
  X,
  LayoutGrid,
  Table as TableIcon,
  List,
} from "lucide-react";

export const StockABMView: React.FC = () => {
  const { stockAssets, addStockAsset, updateStockAsset, deleteStockAsset, users, currentUser } = useApp();

  const [viewMode, setViewMode] = useState<"TABLE" | "CARDS" | "COMPACT">("TABLE");
  const [searchFilter, setSearchFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<StockAsset | null>(null);
  const [selectedAssetForQR, setSelectedAssetForQR] = useState<StockAsset | null>(null);

  const categories: AssetCategory[] = [
    "Notebooks & Laptops",
    "Servidores & Racks",
    "Monitores & Pantallas",
    "Switches, Routers & APs",
    "Periféricos & Accesorios",
    "Impresoras & Escáneres",
    "Licencias & Software",
    "Teléfonos & Celulares Corporativos",
  ];

  const statuses: AssetStatus[] = [
    "DISPONIBLE_STOCK",
    "EN_USO",
    "EN_MANTENIMIENTO",
    "RESERVADO",
    "DADO_DE_BAJA",
  ];

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    model: "",
    serialNumber: "",
    category: "Notebooks & Laptops" as AssetCategory,
    status: "DISPONIBLE_STOCK" as AssetStatus,
    assignedUserId: "",
    department: "IT / Infraestructura",
    location: "Depósito Principal" as StockAsset["location"],
    purchaseDate: new Date().toISOString().split("T")[0],
    warrantyExpiry: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split("T")[0],
    costUSD: 1200,
    specs: "",
    notes: "",
  });

  const filteredAssets = stockAssets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      asset.code.toLowerCase().includes(searchFilter.toLowerCase()) ||
      asset.serialNumber.toLowerCase().includes(searchFilter.toLowerCase()) ||
      asset.brand.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (asset.assignedUserName && asset.assignedUserName.toLowerCase().includes(searchFilter.toLowerCase()));

    const matchesCategory = categoryFilter === "ALL" || asset.category === categoryFilter;
    const matchesStatus = statusFilter === "ALL" || asset.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalValueUSD = stockAssets.reduce((acc, a) => acc + (a.costUSD || 0), 0);
  const inUseCount = stockAssets.filter((a) => a.status === "EN_USO").length;
  const availableCount = stockAssets.filter((a) => a.status === "DISPONIBLE_STOCK").length;

  const handleOpenCreate = () => {
    setFormData({
      name: "MacBook Pro 14 M3 Pro",
      brand: "Apple",
      model: "MacBook Pro 14 (Late 2024)",
      serialNumber: "C02G" + Math.floor(Math.random() * 900000 + 100000),
      category: "Notebooks & Laptops",
      status: "DISPONIBLE_STOCK",
      assignedUserId: "",
      department: "Ingeniería de Software",
      location: "Depósito Principal",
      purchaseDate: new Date().toISOString().split("T")[0],
      warrantyExpiry: "2027-04-15",
      costUSD: 1999,
      specs: "Apple M3 Pro 12-core, 36GB Unified RAM, 1TB SSD",
      notes: "Equipo nuevo en caja para onboarding de desarrollador",
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (asset: StockAsset) => {
    setEditingAsset(asset);
    setFormData({
      name: asset.name,
      brand: asset.brand,
      model: asset.model,
      serialNumber: asset.serialNumber,
      category: asset.category,
      status: asset.status,
      assignedUserId: asset.assignedUserId || "",
      department: asset.department,
      location: asset.location,
      purchaseDate: asset.purchaseDate,
      warrantyExpiry: asset.warrantyExpiry,
      costUSD: asset.costUSD,
      specs: asset.specs,
      notes: asset.notes || "",
    });
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const assignedUser = users.find((u) => u.id === formData.assignedUserId);

    addStockAsset({
      name: formData.name,
      brand: formData.brand,
      model: formData.model,
      serialNumber: formData.serialNumber,
      category: formData.category,
      status: formData.status,
      assignedUserId: formData.assignedUserId || undefined,
      assignedUserName: assignedUser?.name,
      assignedUserAvatar: assignedUser?.avatar,
      department: formData.department,
      location: formData.location,
      purchaseDate: formData.purchaseDate,
      warrantyExpiry: formData.warrantyExpiry,
      costUSD: Number(formData.costUSD),
      specs: formData.specs,
      notes: formData.notes,
    });

    setIsCreateModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset) return;

    const assignedUser = users.find((u) => u.id === formData.assignedUserId);

    updateStockAsset(editingAsset.id, {
      name: formData.name,
      brand: formData.brand,
      model: formData.model,
      serialNumber: formData.serialNumber,
      category: formData.category,
      status: formData.status,
      assignedUserId: formData.assignedUserId || undefined,
      assignedUserName: assignedUser?.name || undefined,
      assignedUserAvatar: assignedUser?.avatar || undefined,
      department: formData.department,
      location: formData.location,
      purchaseDate: formData.purchaseDate,
      warrantyExpiry: formData.warrantyExpiry,
      costUSD: Number(formData.costUSD),
      specs: formData.specs,
      notes: formData.notes,
    });

    setEditingAsset(null);
  };

  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case "DISPONIBLE_STOCK":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Disponible Stock</span>;
      case "EN_USO":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">En Uso / Asignado</span>;
      case "EN_MANTENIMIENTO":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">Mantenimiento</span>;
      case "RESERVADO":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">Reservado</span>;
      case "DADO_DE_BAJA":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">Dado de Baja</span>;
    }
  };

  const getCategoryIcon = (category: AssetCategory) => {
    switch (category) {
      case "Notebooks & Laptops":
        return <Laptop className="w-4 h-4 text-blue-600" />;
      case "Servidores & Racks":
        return <Server className="w-4 h-4 text-purple-600" />;
      case "Monitores & Pantallas":
        return <Monitor className="w-4 h-4 text-cyan-600" />;
      case "Switches, Routers & APs":
        return <Network className="w-4 h-4 text-indigo-600" />;
      case "Periféricos & Accesorios":
        return <Headphones className="w-4 h-4 text-emerald-600" />;
      case "Impresoras & Escáneres":
        return <Printer className="w-4 h-4 text-amber-600" />;
      case "Licencias & Software":
        return <FileCode className="w-4 h-4 text-violet-600" />;
      case "Teléfonos & Celulares Corporativos":
        return <Smartphone className="w-4 h-4 text-rose-600" />;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Boxes className="w-5 h-5 text-indigo-600" />
            <span>Inventario & Stock de Equipamiento de la Compañía</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
              {stockAssets.length} activos
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Control de hardware, notebooks, servidores, números de serie, asignaciones a colaboradores y garantías
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setViewMode("TABLE")}
              title="Vista Tabla Detallada"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === "TABLE" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tabla</span>
            </button>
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

          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Ingresar Activo / Stock</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Activos en Stock Disponible</div>
            <div className="text-2xl font-black text-emerald-600 mt-0.5">{availableCount}</div>
            <div className="text-[11px] text-slate-500">Listos para asignación inmediata</div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Activos Asignados en Uso</div>
            <div className="text-2xl font-black text-blue-600 mt-0.5">{inUseCount}</div>
            <div className="text-[11px] text-slate-500">En posesión de colaboradores</div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Valuación Total Inventario</div>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              ${totalValueUSD.toLocaleString()} USD
            </div>
            <div className="text-[11px] text-slate-500">Capex IT amortizable</div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Boxes className="w-5 h-5" />
          </div>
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
            placeholder="Buscar por nombre, código, serie, marca o responsable..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todas las Categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
          >
            <option value="ALL">Todos los Estados</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* VIEW 1: Table View */}
      {viewMode === "TABLE" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5">Código / Activo</th>
                  <th className="p-3.5">Categoría</th>
                  <th className="p-3.5">Número de Serie (S/N)</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Asignado a</th>
                  <th className="p-3.5">Ubicación</th>
                  <th className="p-3.5">Costo (USD)</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                          {getCategoryIcon(asset.category)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{asset.name}</div>
                          <div className="text-[10px] font-mono text-indigo-600 font-bold">
                            {asset.code} • {asset.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{asset.category}</td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-800 font-bold">
                      {asset.serialNumber}
                    </td>
                    <td className="p-3.5">{getStatusBadge(asset.status)}</td>
                    <td className="p-3.5">
                      {asset.assignedUserName ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={asset.assignedUserAvatar}
                            alt={asset.assignedUserName}
                            className="w-5 h-5 rounded-full object-cover border border-slate-200"
                          />
                          <span className="font-medium text-slate-900">{asset.assignedUserName}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Sin asignar (En depósito)</span>
                      )}
                    </td>
                    <td className="p-3.5 text-slate-600">{asset.location}</td>
                    <td className="p-3.5 font-mono font-bold text-slate-900">
                      ${asset.costUSD.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => setSelectedAssetForQR(asset)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                        title="Ver QR del Activo"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(asset)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Modificar Activo"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteStockAsset(asset.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Dar de Baja"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredAssets.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No se encontraron activos en el inventario.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: Grid Cards View */}
      {viewMode === "CARDS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                      {getCategoryIcon(asset.category)}
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded border border-indigo-200">
                        {asset.code}
                      </span>
                    </div>
                  </div>
                  {getStatusBadge(asset.status)}
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">{asset.name}</h4>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">
                    {asset.brand} • Mod: {asset.model}
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 bg-slate-50 px-2 py-1 rounded-lg mt-2 border border-slate-100">
                    S/N: <strong>{asset.serialNumber}</strong>
                  </div>
                </div>

                {asset.specs && (
                  <p className="text-[11px] text-slate-500 line-clamp-2 bg-slate-50 p-2 rounded-lg">
                    {asset.specs}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                  <span className="text-slate-400">Ubicación:</span>
                  <span className="font-medium text-slate-700">{asset.location}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  {asset.assignedUserName ? (
                    <div className="flex items-center gap-1.5">
                      <img
                        src={asset.assignedUserAvatar}
                        alt={asset.assignedUserName}
                        className="w-5 h-5 rounded-full object-cover border border-slate-200"
                      />
                      <span className="text-[11px] font-bold text-slate-800 truncate max-w-[100px]">
                        {asset.assignedUserName}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">En Depósito</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedAssetForQR(asset)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    title="QR"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(asset)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    title="Editar"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteStockAsset(asset.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredAssets.length === 0 && (
            <div className="col-span-full p-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
              No se encontraron activos en el inventario.
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: Compact List View */}
      {viewMode === "COMPACT" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="p-3.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 shrink-0">
                  {getCategoryIcon(asset.category)}
                </div>
                <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                  {asset.code}
                </span>
                <div className="truncate min-w-0">
                  <span className="text-xs font-bold text-slate-900 mr-2">{asset.name}</span>
                  <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                    (S/N: {asset.serialNumber})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-xs">
                {getStatusBadge(asset.status)}
                <span className="text-[11px] font-bold text-slate-700 font-mono hidden md:inline">
                  ${asset.costUSD.toLocaleString()}
                </span>
                {asset.assignedUserName ? (
                  <div className="flex items-center gap-1.5 hidden lg:flex">
                    <img
                      src={asset.assignedUserAvatar}
                      alt={asset.assignedUserName}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="text-[11px] text-slate-700">{asset.assignedUserName.split(" ")[0]}</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400 italic hidden lg:inline">En Depósito</span>
                )}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedAssetForQR(asset)}
                    className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                    title="QR"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(asset)}
                    className="p-1 text-slate-400 hover:text-blue-600 rounded"
                    title="Editar"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredAssets.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">
              No hay activos para mostrar.
            </div>
          )}
        </div>
      )}

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                <span>Ingresar Nuevo Activo al Stock Corporativo</span>
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nombre del Activo / Equipo</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Categoría</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Marca</label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Modelo</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Número de Serie (S/N)</label>
                  <input
                    type="text"
                    required
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Estado de Stock</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Asignar a Colaborador</label>
                  <select
                    value={formData.assignedUserId}
                    onChange={(e) => setFormData({ ...formData, assignedUserId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="">-- Sin Asignar (En Depósito) --</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Costo Adquisición (USD)</label>
                  <input
                    type="number"
                    value={formData.costUSD}
                    onChange={(e) => setFormData({ ...formData, costUSD: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Especificaciones Técnicas</label>
                <input
                  type="text"
                  value={formData.specs}
                  onChange={(e) => setFormData({ ...formData, specs: e.target.value })}
                  placeholder="Ej: Intel Core i7 13th Gen, 32GB RAM, 1TB SSD"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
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
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Activo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-indigo-600" />
                <span>Modificar Activo: {editingAsset.code}</span>
              </h3>
              <button
                onClick={() => setEditingAsset(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-bold"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Asignar a</label>
                  <select
                    value={formData.assignedUserId}
                    onChange={(e) => setFormData({ ...formData, assignedUserId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="">-- Sin Asignar (En Depósito) --</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Costo (USD)</label>
                  <input
                    type="number"
                    value={formData.costUSD}
                    onChange={(e) => setFormData({ ...formData, costUSD: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingAsset(null)}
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

      {/* QR MODAL */}
      {selectedAssetForQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{selectedAssetForQR.code}</span>
              <button
                onClick={() => setSelectedAssetForQR(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-32 h-32 text-slate-900" />
              <div className="text-[11px] font-mono font-bold text-slate-700">
                S/N: {selectedAssetForQR.serialNumber}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-900">{selectedAssetForQR.name}</div>
              <div className="text-[11px] text-slate-500">{selectedAssetForQR.brand} • {selectedAssetForQR.location}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
