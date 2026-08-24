import React, { useEffect, useRef } from "react";
import { useApp } from "../../context/AppContext";
import {
  Search,
  X,
  Ticket as TicketIcon,
  FolderGit2,
  BookOpen,
  Boxes,
  Server,
  User as UserIcon,
  ArrowUpRight,
} from "lucide-react";

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    searchResults,
    setActiveTab,
    currentUser,
  } = useApp();

  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape" && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const handleSelect = (tab: any) => {
    // Check user role permission
    if (currentUser.role === "USUARIO" && tab !== "tickets") {
      setActiveTab("tickets");
    } else {
      setActiveTab(tab);
    }
    setIsSearchOpen(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "TICKET":
        return <TicketIcon className="w-4 h-4 text-amber-500" />;
      case "PROJECT":
        return <FolderGit2 className="w-4 h-4 text-blue-500" />;
      case "DATABANK":
        return <BookOpen className="w-4 h-4 text-indigo-500" />;
      case "STOCK":
        return <Boxes className="w-4 h-4 text-emerald-500" />;
      case "SERVER":
        return <Server className="w-4 h-4 text-cyan-500" />;
      case "USER":
        return <UserIcon className="w-4 h-4 text-purple-500" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-slate-800 dark:text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en tickets, proyectos, databank doc, inventario de stock, servidores..."
            className="w-full text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none bg-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-2 py-1 text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-50 dark:divide-slate-800/60">
          {searchQuery.trim() === "" ? (
            <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 space-y-2">
              <div className="font-semibold text-slate-600 dark:text-slate-300">Búsqueda Global del Portal SMARTANS</div>
              <p>Escribe palabras clave para encontrar cualquier elemento en segundos.</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] text-slate-600 dark:text-slate-400 font-mono">TCK-101</span>
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] text-slate-600 dark:text-slate-400 font-mono">PostgreSQL</span>
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] text-slate-600 dark:text-slate-400 font-mono">Lenovo</span>
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] text-slate-600 dark:text-slate-400 font-mono">VPN</span>
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[11px] text-slate-600 dark:text-slate-400 font-mono">ERP</span>
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No se encontraron resultados para &quot;{searchQuery}&quot;.
            </div>
          ) : (
            searchResults.map((res) => (
              <button
                key={res.id}
                onClick={() => handleSelect(res.tab)}
                className="w-full p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 transition-colors">
                    {getIcon(res.type)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {res.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {res.subtitle}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2 ml-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 uppercase">
                    {res.badge}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
