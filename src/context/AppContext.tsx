import React, { createContext, useContext, useState, useEffect } from "react";
import {
  User,
  Ticket,
  Project,
  ProjectMilestone,
  DataBankDoc,
  AIAssistantProfile,
  AIChatMessage,
  StockAsset,
  ServerService,
  PlatformLog,
  TelegramConfig,
  AppNotification,
  NavTab,
  ThemeMode,
} from "../types";
import {
  INITIAL_USERS,
  INITIAL_TICKETS,
  INITIAL_PROJECTS,
  INITIAL_DATABANK_DOCS,
  INITIAL_AI_PROFILES,
  INITIAL_STOCK_ASSETS,
  INITIAL_SERVERS,
  INITIAL_LOGS,
  INITIAL_TELEGRAM_CONFIG,
  INITIAL_NOTIFICATIONS,
} from "../data/mockData";

interface GlobalSearchResult {
  id: string;
  type: "TICKET" | "PROJECT" | "DATABANK" | "STOCK" | "USER" | "SERVER";
  title: string;
  subtitle: string;
  badge: string;
  tab: NavTab;
  item: any;
}

interface AppContextType {
  // Authentication & Session
  isAuthenticated: boolean;
  currentUser: User;
  login: (email: string, password?: string) => boolean;
  quickLoginAs: (user: User) => void;
  logout: () => void;

  // Active Navigation Tab
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  // Global Search
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: GlobalSearchResult[];

  // ABM Users & Roles
  users: User[];
  addUser: (user: Omit<User, "id" | "assignedTicketsCount" | "resolvedTicketsCount" | "createdAt">) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // ABM Solicitudes / Tickets
  tickets: Ticket[];
  addTicket: (ticket: Omit<Ticket, "id" | "code" | "comments" | "attachments" | "createdAt" | "updatedAt">) => void;
  updateTicket: (id: string, updates: Partial<Ticket>) => void;
  deleteTicket: (id: string) => void;
  addTicketComment: (ticketId: string, text: string) => void;

  // ABM Proyectos / Desarrollos
  projects: Project[];
  addProject: (project: Omit<Project, "id" | "code" | "updatedAt">) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  toggleMilestone: (projectId: string, milestoneId: string) => void;
  addMilestone: (projectId: string, milestone: Omit<ProjectMilestone, "id">) => void;
  updateMilestone: (projectId: string, milestoneId: string, updates: Partial<ProjectMilestone>) => void;
  deleteMilestone: (projectId: string, milestoneId: string) => void;
  loadRoadmapTemplate: (projectId: string, templateType: "STANDARD_5_PHASES" | "AGILE_SPRINTS" | "INFRA_DEPLOY") => void;

  // ABM DataBank IT Docs
  databankDocs: DataBankDoc[];
  addDoc: (doc: Omit<DataBankDoc, "id" | "code" | "views" | "createdAt" | "updatedAt">) => void;
  updateDoc: (id: string, updates: Partial<DataBankDoc>) => void;
  deleteDoc: (id: string) => void;
  incrementDocViews: (id: string) => void;

  // ABM Asistente de IA
  aiProfiles: AIAssistantProfile[];
  activeAiProfile: AIAssistantProfile;
  setActiveAiProfile: (profile: AIAssistantProfile) => void;
  addAiProfile: (profile: Omit<AIAssistantProfile, "id">) => void;
  updateAiProfile: (id: string, updates: Partial<AIAssistantProfile>) => void;
  deleteAiProfile: (id: string) => void;
  aiChatHistory: AIChatMessage[];
  sendAiMessage: (message: string) => Promise<string>;
  clearAiChat: () => void;
  isAiLoading: boolean;

  // Stock e Inventario
  stockAssets: StockAsset[];
  addStockAsset: (asset: Omit<StockAsset, "id" | "code" | "updatedAt">) => void;
  updateStockAsset: (id: string, updates: Partial<StockAsset>) => void;
  deleteStockAsset: (id: string) => void;

  // Monitor de Servicios / Servidores
  servers: ServerService[];
  addServer: (server: Omit<ServerService, "id" | "code" | "incidents" | "lastCheckedAt">) => void;
  updateServer: (id: string, updates: Partial<ServerService>) => void;
  deleteServer: (id: string) => void;
  pingServer: (serverId: string) => Promise<void>;
  scanAllServers: () => Promise<void>;
  isScanningServers: boolean;

  // Logs de la Plataforma
  logs: PlatformLog[];
  addLog: (log: Omit<PlatformLog, "id" | "timestamp" | "userId" | "userName" | "userRole" | "ipAddress">) => void;
  clearLogs: () => void;

  // Notificaciones & Telegram
  telegramConfig: TelegramConfig;
  updateTelegramConfig: (updates: Partial<TelegramConfig>) => void;
  sendTelegramTestMessage: () => Promise<{ success: boolean; message: string }>;
  notifications: AppNotification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  toggleNotificationRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  addNotification: (notif: Omit<AppNotification, "id" | "timestamp" | "read">) => void;

  // Mobile drawer / menu state
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;

  // Theme & Appearance (Modo Oscuro / Claro)
  theme: ThemeMode;
  effectiveTheme: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Safe LocalStorage Array Loader to prevent 'Cannot read properties of undefined (reading filter)' errors
function safeLoadArray<T>(key: string, fallback: T[]): T[] {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function safeLoadObject<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === "object" ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Session / Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("smartans_auth");
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [users, setUsers] = useState<User[]>(() => {
    const loaded = safeLoadArray<User>("smartans_users", INITIAL_USERS);
    return loaded.map((u) => ({
      ...u,
      skills: Array.isArray(u.skills) ? u.skills : [],
      department: u.department || "General",
    }));
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const savedId = localStorage.getItem("smartans_current_user_id");
      if (savedId && Array.isArray(users)) {
        const found = users.find((u) => u.id === savedId);
        if (found) return found;
      }
    } catch {}
    return INITIAL_USERS[0]; // Daniel Masuco (Super Admin)
  });

  // Navigation
  const [activeTab, setActiveTabState] = useState<NavTab>(() => {
    try {
      const saved = localStorage.getItem("smartans_active_tab");
      return (saved as NavTab) || "dashboard";
    } catch {
      return "dashboard";
    }
  });

  const setActiveTab = (tab: NavTab) => {
    setActiveTabState(tab);
    localStorage.setItem("smartans_active_tab", tab);
  };

  // State collections
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const loaded = safeLoadArray<Ticket>("smartans_tickets", INITIAL_TICKETS);
    return loaded.map((t) => ({
      ...t,
      comments: Array.isArray(t.comments) ? t.comments : [],
      attachments: Array.isArray(t.attachments) ? t.attachments : [],
      tags: Array.isArray(t.tags) ? t.tags : [],
    }));
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const loaded = safeLoadArray<Project>("smartans_projects", INITIAL_PROJECTS);
    const danielUser = INITIAL_USERS.find((u) => u.name.toLowerCase().includes("daniel")) || INITIAL_USERS[0];
    return loaded.map((p) => ({
      ...p,
      leaderId: danielUser.id,
      leaderName: danielUser.name,
      leaderAvatar: danielUser.avatar,
      milestones: Array.isArray(p.milestones) ? p.milestones : [],
      techStack: Array.isArray(p.techStack) ? p.techStack : [],
      teamMemberIds: Array.isArray(p.teamMemberIds) ? p.teamMemberIds : [],
    }));
  });

  const [databankDocs, setDatabankDocs] = useState<DataBankDoc[]>(() => {
    const loaded = safeLoadArray<DataBankDoc>("smartans_databank", INITIAL_DATABANK_DOCS);
    return loaded.map((d) => ({
      ...d,
      tags: Array.isArray(d.tags) ? d.tags : [],
    }));
  });

  const [aiProfiles, setAiProfiles] = useState<AIAssistantProfile[]>(() => {
    return safeLoadArray<AIAssistantProfile>("smartans_ai_profiles", INITIAL_AI_PROFILES);
  });

  const [activeAiProfile, setActiveAiProfile] = useState<AIAssistantProfile>(() => {
    const profiles = Array.isArray(aiProfiles) && aiProfiles.length > 0 ? aiProfiles : INITIAL_AI_PROFILES;
    return profiles.find((p) => p.isDefault) || profiles[0] || INITIAL_AI_PROFILES[0];
  });

  const [aiChatHistory, setAiChatHistory] = useState<AIChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "assistant",
      text: `👋 ¡Hola ${currentUser?.name ? currentUser.name.split(" ")[0] : "Daniel"}! Soy tu Asistente de IA para el área de IT de SMARTANS. Puedo ayudarte a diagnosticar incidentes de servidores, resolver tickets de soporte, redactar documentación para el DataBank o analizar el rendimiento del equipo. ¿En qué te ayudo hoy?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const [stockAssets, setStockAssets] = useState<StockAsset[]>(() => {
    return safeLoadArray<StockAsset>("smartans_stock", INITIAL_STOCK_ASSETS);
  });

  const [servers, setServers] = useState<ServerService[]>(() => {
    const loaded = safeLoadArray<ServerService>("smartans_servers", INITIAL_SERVERS);
    return loaded.map((s) => ({
      ...s,
      incidents: Array.isArray(s.incidents) ? s.incidents : [],
    }));
  });

  const [isScanningServers, setIsScanningServers] = useState<boolean>(false);

  const [logs, setLogs] = useState<PlatformLog[]>(() => {
    return safeLoadArray<PlatformLog>("smartans_logs", INITIAL_LOGS);
  });

  const [telegramConfig, setTelegramConfig] = useState<TelegramConfig>(() => {
    return safeLoadObject<TelegramConfig>("smartans_telegram", INITIAL_TELEGRAM_CONFIG);
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    return safeLoadArray<AppNotification>("smartans_notifications", INITIAL_NOTIFICATIONS);
  });

  // Global Search UI
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Theme & Appearance (Modo Oscuro / Claro / Sistema)
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem("smartans_theme") as ThemeMode;
      if (saved === "dark" || saved === "light" || saved === "system") {
        return saved;
      }
      return "light";
    } catch {
      return "light";
    }
  });

  const [effectiveTheme, setEffectiveTheme] = useState<"light" | "dark">("light");

  // Sync theme changes to HTML root class and localStorage
  useEffect(() => {
    const getSystemTheme = () =>
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

    const resolved = theme === "system" ? getSystemTheme() : theme;
    setEffectiveTheme(resolved);

    if (resolved === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    try {
      localStorage.setItem("smartans_theme", theme);
    } catch {
      // ignore
    }

    if (theme === "system" && window.matchMedia) {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = (e: MediaQueryListEvent) => {
        const newResolved = e.matches ? "dark" : "light";
        setEffectiveTheme(newResolved);
        if (newResolved === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      };
      mediaQuery.addEventListener("change", handler);
      return () => mediaQuery.removeEventListener("change", handler);
    }
  }, [theme]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
  };

  const toggleTheme = () => {
    const next = effectiveTheme === "dark" ? "light" : "dark";
    setThemeState(next);
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("smartans_auth", JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem("smartans_current_user_id", currentUser.id);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("smartans_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("smartans_tickets", JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem("smartans_projects", JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem("smartans_databank", JSON.stringify(databankDocs));
  }, [databankDocs]);

  useEffect(() => {
    localStorage.setItem("smartans_stock", JSON.stringify(stockAssets));
  }, [stockAssets]);

  useEffect(() => {
    localStorage.setItem("smartans_servers", JSON.stringify(servers));
  }, [servers]);

  useEffect(() => {
    localStorage.setItem("smartans_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("smartans_telegram", JSON.stringify(telegramConfig));
  }, [telegramConfig]);

  useEffect(() => {
    localStorage.setItem("smartans_notifications", JSON.stringify(notifications));
  }, [notifications]);

  // Log Helper
  const addLog = (entry: Omit<PlatformLog, "id" | "timestamp" | "userId" | "userName" | "userRole" | "ipAddress">) => {
    const newLog: PlatformLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: entry.action,
      module: entry.module,
      severity: entry.severity,
      details: entry.details,
      ipAddress: "192.168.10." + (Math.floor(Math.random() * 80) + 10),
    };
    setLogs((prev) => [newLog, ...prev.slice(0, 199)]);
  };

  // Notification Helper
  const addNotification = (notif: Omit<AppNotification, "id" | "timestamp" | "read">) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
      title: notif.title,
      message: notif.message,
      type: notif.type,
      priority: notif.priority,
      linkTab: notif.linkTab,
      itemId: notif.itemId,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Check if Telegram alert should be triggered
    if (telegramConfig.enabled) {
      if (
        (notif.type === "SERVER" && telegramConfig.notifyOnServerDown) ||
        (notif.type === "TICKET" && notif.priority === "CRITICAL" && telegramConfig.notifyOnCriticalTicket) ||
        (notif.type === "PROJECT" && telegramConfig.notifyOnProjectMilestone)
      ) {
        // Send async notification in background
        fetch("/api/telegram/test-send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            botToken: telegramConfig.botToken,
            chatId: telegramConfig.chatId,
            message: `⚠️ *[ALERTA SMARTANS IT]*\n*${notif.title}*\n${notif.message}`,
          }),
        }).catch(() => null);
      }
    }
  };

  // Login / Logout
  const login = (email: string, _password?: string) => {
    const found = users.find((u) => u.email.toLowerCase() === (email || "").trim().toLowerCase());
    if (found) {
      setCurrentUser(found);
      setIsAuthenticated(true);
      if (found.role === "USUARIO") {
        setActiveTab("tickets");
      } else {
        setActiveTab("dashboard");
      }
      addLog({
        module: "AUTENTICACION",
        action: "INICIO_SESION_EXITOSO",
        severity: "SUCCESS",
        details: `Inicio de sesión exitoso para ${found.name} (${found.role})`,
      });
      return true;
    }

    // Security Audit Log: Track failed login attempt
    addLog({
      module: "AUTENTICACION",
      action: "INICIO_SESION_FALLIDO",
      severity: "WARNING",
      details: `Intento de acceso denegado para el correo: ${email || "vacío"}`,
    });
    return false;
  };

  const quickLoginAs = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    if (user.role === "USUARIO") {
      setActiveTab("tickets");
    } else {
      setActiveTab("dashboard");
    }
    addLog({
      module: "AUTENTICACION",
      action: "CAMBIO_USUARIO_DEMO",
      severity: "SUCCESS",
      details: `Sesión activa cambiada a ${user.name} (${user.role})`,
    });
  };

  const logout = () => {
    addLog({
      module: "AUTENTICACION",
      action: "CIERRE_SESION",
      severity: "INFO",
      details: `Cierre de sesión de ${currentUser.name}`,
    });
    setIsAuthenticated(false);
  };

  // ABM Users
  const addUser = (userData: Omit<User, "id" | "assignedTicketsCount" | "resolvedTicketsCount" | "createdAt">) => {
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`,
      assignedTicketsCount: 0,
      resolvedTicketsCount: 0,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setUsers((prev) => [...prev, newUser]);
    addLog({
      module: "USUARIOS",
      action: "CREAR_USUARIO",
      severity: "SUCCESS",
      details: `Nuevo usuario creado: ${newUser.name} (${newUser.role}) en ${newUser.department}`,
    });
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
    if (currentUser.id === id) {
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
    addLog({
      module: "USUARIOS",
      action: "MODIFICAR_USUARIO",
      severity: "INFO",
      details: `Usuario ${id} modificado`,
    });
  };

  const deleteUser = (id: string) => {
    const target = users.find((u) => u.id === id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    addLog({
      module: "USUARIOS",
      action: "ELIMINAR_USUARIO",
      severity: "WARNING",
      details: `Usuario ${target?.name || id} eliminado del sistema`,
    });
  };

  // ABM Tickets / Solicitudes
  const addTicket = (ticketData: Omit<Ticket, "id" | "code" | "comments" | "attachments" | "createdAt" | "updatedAt">) => {
    const nextNum = tickets.length + 101;
    const newTicket: Ticket = {
      ...ticketData,
      id: `tck-${Date.now()}`,
      code: `TCK-${nextNum}`,
      comments: [],
      attachments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTickets((prev) => [newTicket, ...prev]);

    addNotification({
      title: `Nuevo Ticket: ${newTicket.code}`,
      message: `${newTicket.title} (${newTicket.priority})`,
      type: "TICKET",
      priority: newTicket.priority === "CRITICA" ? "CRITICAL" : "HIGH",
      linkTab: "tickets",
      itemId: newTicket.id,
    });

    addLog({
      module: "SOLICITUDES",
      action: "CREAR_TICKET",
      severity: newTicket.priority === "CRITICA" ? "WARNING" : "INFO",
      details: `Ticket ${newTicket.code} creado por ${newTicket.requesterName}: ${newTicket.title}`,
    });
  };

  const updateTicket = (id: string, updates: Partial<Ticket>) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t))
    );
    addLog({
      module: "SOLICITUDES",
      action: "ACTUALIZAR_TICKET",
      severity: "INFO",
      details: `Ticket ${id} actualizado`,
    });
  };

  const deleteTicket = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    addLog({
      module: "SOLICITUDES",
      action: "ELIMINAR_TICKET",
      severity: "WARNING",
      details: `Ticket ${id} eliminado`,
    });
  };

  const addTicketComment = (ticketId: string, text: string) => {
    const newComment = {
      id: `c-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text,
      createdAt: new Date().toISOString(),
    };
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, comments: [...t.comments, newComment], updatedAt: new Date().toISOString() } : t))
    );
  };

  // ABM Proyectos
  const addProject = (projectData: Omit<Project, "id" | "code" | "updatedAt">) => {
    const nextNum = projects.length + 1;
    const newProj: Project = {
      ...projectData,
      id: `prj-${Date.now()}`,
      code: `PRJ-0${nextNum}`,
      updatedAt: new Date().toISOString(),
    };
    setProjects((prev) => [...prev, newProj]);

    addNotification({
      title: `Nuevo Proyecto Creado`,
      message: `${newProj.code}: ${newProj.name}`,
      type: "PROJECT",
      priority: "NORMAL",
      linkTab: "projects",
      itemId: newProj.id,
    });

    addLog({
      module: "PROYECTOS",
      action: "CREAR_PROYECTO",
      severity: "SUCCESS",
      details: `Proyecto ${newProj.code} (${newProj.name}) creado`,
    });
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
    addLog({
      module: "PROYECTOS",
      action: "MODIFICAR_PROYECTO",
      severity: "INFO",
      details: `Proyecto ${id} actualizado`,
    });
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    addLog({
      module: "PROYECTOS",
      action: "ELIMINAR_PROYECTO",
      severity: "WARNING",
      details: `Proyecto ${id} eliminado`,
    });
  };

  const toggleMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const newMilestones = p.milestones.map((m) => (m.id === milestoneId ? { ...m, completed: !m.completed } : m));
        const completedCount = newMilestones.filter((m) => m.completed).length;
        const newProgress = Math.round((completedCount / (newMilestones.length || 1)) * 100);
        return {
          ...p,
          milestones: newMilestones,
          progress: newProgress,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const addMilestone = (projectId: string, milestoneData: Omit<ProjectMilestone, "id">) => {
    const newM: ProjectMilestone = {
      ...milestoneData,
      id: `m-${Date.now()}`,
    };
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const newMilestones = [...p.milestones, newM];
        const completedCount = newMilestones.filter((m) => m.completed).length;
        const newProgress = Math.round((completedCount / (newMilestones.length || 1)) * 100);
        return {
          ...p,
          milestones: newMilestones,
          progress: newProgress,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    addLog({
      module: "PROYECTOS",
      action: "AGREGAR_HITO",
      severity: "INFO",
      details: `Nuevo hito "${newM.title}" añadido al proyecto ${projectId}`,
    });
  };

  const updateMilestone = (projectId: string, milestoneId: string, updates: Partial<ProjectMilestone>) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const newMilestones = p.milestones.map((m) => (m.id === milestoneId ? { ...m, ...updates } : m));
        const completedCount = newMilestones.filter((m) => m.completed).length;
        const newProgress = Math.round((completedCount / (newMilestones.length || 1)) * 100);
        return {
          ...p,
          milestones: newMilestones,
          progress: newProgress,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const deleteMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const newMilestones = p.milestones.filter((m) => m.id !== milestoneId);
        const completedCount = newMilestones.filter((m) => m.completed).length;
        const newProgress = newMilestones.length > 0 ? Math.round((completedCount / newMilestones.length) * 100) : 0;
        return {
          ...p,
          milestones: newMilestones,
          progress: newProgress,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    addLog({
      module: "PROYECTOS",
      action: "ELIMINAR_HITO",
      severity: "WARNING",
      details: `Hito ${milestoneId} eliminado del proyecto ${projectId}`,
    });
  };

  const loadRoadmapTemplate = (projectId: string, templateType: "STANDARD_5_PHASES" | "AGILE_SPRINTS" | "INFRA_DEPLOY") => {
    let templateMilestones: ProjectMilestone[] = [];
    const today = new Date();
    const addDays = (d: number) => new Date(today.getTime() + d * 86400000).toISOString().split("T")[0];

    if (templateType === "STANDARD_5_PHASES") {
      templateMilestones = [
        {
          id: `m-${Date.now()}-1`,
          title: "Fase 1: Relevamiento, Alcance y Casos de Uso",
          phase: "Planificación",
          description: "Definición de requerimientos funcionales, wireframes de interfaz y modelo conceptual de datos.",
          dueDate: addDays(7),
          completed: true,
          status: "COMPLETED",
          deliverables: ["Documento SRS", "Mockups UI en Figma", "Matriz de Trazabilidad"],
        },
        {
          id: `m-${Date.now()}-2`,
          title: "Fase 2: Arquitectura Técnica, Base de Datos y APIs Core",
          phase: "Arquitectura",
          description: "Modelado de schemas relacionales, configuración de repositorios Git, CI/CD pipeline y servicios backend.",
          dueDate: addDays(21),
          completed: true,
          status: "COMPLETED",
          deliverables: ["Diagrama de Arquitectura", "Migraciones de DB", "Endpoints REST / Swagger"],
        },
        {
          id: `m-${Date.now()}-3`,
          title: "Fase 3: Desarrollo Frontend & Lógica de Negocio",
          phase: "Construcción",
          description: "Implementación de vistas, integración de componentes reactivos, validaciones de seguridad y manejo de estados.",
          dueDate: addDays(45),
          completed: false,
          status: "IN_PROGRESS",
          deliverables: ["Componentes UI", "Integración con Backend", "Control de Errores"],
        },
        {
          id: `m-${Date.now()}-4`,
          title: "Fase 4: Testing Integral, QA y Pruebas de Carga",
          phase: "Calidad & QA",
          description: "Ejecución de pruebas unitarias, testing de integración, análisis de vulnerabilidades y pruebas de usabilidad con usuarios clave.",
          dueDate: addDays(60),
          completed: false,
          status: "PENDING",
          deliverables: ["Reporte de Cobertura de Tests", "Plan de Mitigación de Bugs", "Checklist de Seguridad"],
        },
        {
          id: `m-${Date.now()}-5`,
          title: "Fase 5: Despliegue en Producción, Monitoreo y Capacitación",
          phase: "Pase a Producción",
          description: "Pase a servidores productivos, configuración de alertas 24/7 en Telegram, documentación en DataBank y entrega a operaciones.",
          dueDate: addDays(75),
          completed: false,
          status: "PENDING",
          deliverables: ["Runbook de Operaciones", "Capacitación a Usuarios", "Entrega Final"],
        },
      ];
    } else if (templateType === "AGILE_SPRINTS") {
      templateMilestones = [
        {
          id: `m-${Date.now()}-1`,
          title: "Sprint 1: Setup de Infraestructura & Autenticación RBAC",
          phase: "Sprint 1",
          description: "Configuración de entornos Dev/Stage, tokens JWT y matriz de roles de acceso.",
          dueDate: addDays(14),
          completed: true,
          status: "COMPLETED",
          deliverables: ["Docker Compose", "Módulo de Login", "Seeds de base de datos"],
        },
        {
          id: `m-${Date.now()}-2`,
          title: "Sprint 2: MVP de Funcionalidades Principales",
          phase: "Sprint 2",
          description: "Construcción de los formularios primarios y endpoints de procesamiento de datos.",
          dueDate: addDays(28),
          completed: false,
          status: "IN_PROGRESS",
          deliverables: ["CRUD Operativo", "Reportes básicos"],
        },
        {
          id: `m-${Date.now()}-3`,
          title: "Sprint 3: Integraciones de Terceros & Webhooks",
          phase: "Sprint 3",
          description: "Conexión con servicios externos, gateways de pago y bots de mensajería.",
          dueDate: addDays(42),
          completed: false,
          status: "PENDING",
          deliverables: ["Webhooks procesados", "Logs auditados"],
        },
        {
          id: `m-${Date.now()}-4`,
          title: "Sprint 4: Hardening de Rendimiento & Release Candidate",
          phase: "Sprint 4",
          description: "Optimización de queries SQL, caching con Redis y compilación de release.",
          dueDate: addDays(56),
          completed: false,
          status: "PENDING",
          deliverables: ["Bundle optimizado", "Release v1.0"],
        },
      ];
    } else {
      // INFRA_DEPLOY
      templateMilestones = [
        {
          id: `m-${Date.now()}-1`,
          title: "Relevamiento de Hardware, Topología de Red y Requisitos Eléctricos",
          phase: "Diagnóstico",
          description: "Auditoría de racks, switch core, cableado estructurado Cat6A y capacidad de UPS.",
          dueDate: addDays(10),
          completed: true,
          status: "COMPLETED",
          deliverables: ["Informe de Topología", "Presupuesto de Materiales"],
        },
        {
          id: `m-${Date.now()}-2`,
          title: "Montaje Físico, Parcheo y Acondicionamiento de Racks",
          phase: "Instalación",
          description: "Fijación de servidores, organizadores de cables, etiquetado de bocas y conexión eléctrica redundante.",
          dueDate: addDays(25),
          completed: true,
          status: "COMPLETED",
          deliverables: ["Certificación de Enlaces", "Etiquetado de Patch Panels"],
        },
        {
          id: `m-${Date.now()}-3`,
          title: "Configuración de VLANs, VPNs IPSec y Reglas de Firewall",
          phase: "Configuración",
          description: "Segmentación de tráfico de usuarios, servidores, cámaras e invitados.",
          dueDate: addDays(40),
          completed: false,
          status: "IN_PROGRESS",
          deliverables: ["Reglas de Firewall", "Túnel VPN Operativo"],
        },
        {
          id: `m-${Date.now()}-4`,
          title: "Puesta en Marcha de Monitoreo Activo, Backups y Pruebas de Failover",
          phase: "Operación",
          description: "Integración con Zabbix / Prometheus, snapshots automáticos y test de corte de energía.",
          dueDate: addDays(55),
          completed: false,
          status: "PENDING",
          deliverables: ["Dashboards de Monitoreo", "Test de Contingencia"],
        },
      ];
    }

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const completedCount = templateMilestones.filter((m) => m.completed).length;
        const newProgress = Math.round((completedCount / templateMilestones.length) * 100);
        return {
          ...p,
          milestones: templateMilestones,
          progress: newProgress,
          updatedAt: new Date().toISOString(),
        };
      })
    );

    addLog({
      module: "PROYECTOS",
      action: "CARGAR_ROADMAP_TEMPLATE",
      severity: "SUCCESS",
      details: `Plantilla de Roadmap (${templateType}) cargada en el proyecto ${projectId}`,
    });
  };

  // ABM DataBank IT Docs
  const addDoc = (docData: Omit<DataBankDoc, "id" | "code" | "views" | "createdAt" | "updatedAt">) => {
    const nextNum = databankDocs.length + 1;
    const newDoc: DataBankDoc = {
      ...docData,
      id: `doc-${Date.now()}`,
      code: `DOC-IT-0${nextNum}`,
      views: 0,
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setDatabankDocs((prev) => [newDoc, ...prev]);
    addLog({
      module: "DATABANK",
      action: "CREAR_DOCUMENTO",
      severity: "SUCCESS",
      details: `Documento técnico ${newDoc.code} (${newDoc.title}) publicado en DataBank`,
    });
  };

  const updateDoc = (id: string, updates: Partial<DataBankDoc>) => {
    setDatabankDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString().split("T")[0] } : d))
    );
    addLog({
      module: "DATABANK",
      action: "MODIFICAR_DOCUMENTO",
      severity: "INFO",
      details: `Documento ${id} modificado`,
    });
  };

  const deleteDoc = (id: string) => {
    setDatabankDocs((prev) => prev.filter((d) => d.id !== id));
    addLog({
      module: "DATABANK",
      action: "ELIMINAR_DOCUMENTO",
      severity: "WARNING",
      details: `Documento ${id} eliminado del DataBank`,
    });
  };

  const incrementDocViews = (id: string) => {
    setDatabankDocs((prev) => prev.map((d) => (d.id === id ? { ...d, views: d.views + 1 } : d)));
  };

  // ABM AI Assistant Profiles & Chat
  const addAiProfile = (profileData: Omit<AIAssistantProfile, "id">) => {
    const newProfile: AIAssistantProfile = {
      ...profileData,
      id: `ai-prof-${Date.now()}`,
    };
    setAiProfiles((prev) => [...prev, newProfile]);
    addLog({
      module: "ASISTENTE_IA",
      action: "CREAR_PERFIL_IA",
      severity: "SUCCESS",
      details: `Nuevo perfil de IA creado: ${newProfile.name}`,
    });
  };

  const updateAiProfile = (id: string, updates: Partial<AIAssistantProfile>) => {
    setAiProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    if (activeAiProfile.id === id) {
      setActiveAiProfile((prev) => ({ ...prev, ...updates }));
    }
  };

  const deleteAiProfile = (id: string) => {
    setAiProfiles((prev) => prev.filter((p) => p.id !== id));
  };

  const sendAiMessage = async (messageText: string): Promise<string> => {
    const userMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      profileId: activeAiProfile.id,
    };
    setAiChatHistory((prev) => [...prev, userMsg]);
    setIsAiLoading(true);

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: messageText,
          systemInstruction: activeAiProfile.systemInstruction,
          model: activeAiProfile.model,
          temperature: activeAiProfile.temperature,
          context: {
            userName: currentUser.name,
            role: currentUser.role,
            activeTicketsCount: tickets.filter((t) => t.status !== "RESUELTO").length,
            serversDegraded: servers.filter((s) => s.status !== "OPERATIVO").length,
          },
        }),
      });

      const data = await response.json();
      const answerText = data.result || "No se pudo obtener una respuesta.";

      const botMsg: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "assistant",
        text: answerText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        profileId: activeAiProfile.id,
      };
      setAiChatHistory((prev) => [...prev, botMsg]);
      return answerText;
    } catch {
      const fallbackText = "Ocurrió un inconveniente al conectar con el motor de IA. Por favor intenta nuevamente.";
      const botMsg: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "assistant",
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setAiChatHistory((prev) => [...prev, botMsg]);
      return fallbackText;
    } finally {
      setIsAiLoading(false);
    }
  };

  const clearAiChat = () => {
    setAiChatHistory([
      {
        id: "msg-welcome-new",
        sender: "assistant",
        text: `Historial de conversación reiniciado. ¿En qué puedo asistirte con los sistemas de SMARTANS?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  // Stock / Inventario
  const addStockAsset = (assetData: Omit<StockAsset, "id" | "code" | "updatedAt">) => {
    const nextNum = stockAssets.length + 1;
    const prefix = assetData.category.includes("Notebook")
      ? "LAP"
      : assetData.category.includes("Servidor")
      ? "SRV"
      : assetData.category.includes("Monitor")
      ? "MON"
      : assetData.category.includes("Switch")
      ? "NET"
      : "IT";
    const newAsset: StockAsset = {
      ...assetData,
      id: `stk-${Date.now()}`,
      code: `STK-${prefix}-0${nextNum}`,
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setStockAssets((prev) => [newAsset, ...prev]);
    addLog({
      module: "STOCK",
      action: "CREAR_ACTIVO_STOCK",
      severity: "SUCCESS",
      details: `Nuevo activo ${newAsset.code} (${newAsset.name}) registrado en el inventario`,
    });
  };

  const updateStockAsset = (id: string, updates: Partial<StockAsset>) => {
    setStockAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString().split("T")[0] } : a))
    );
    addLog({
      module: "STOCK",
      action: "ACTUALIZAR_STOCK",
      severity: "INFO",
      details: `Activo de inventario ${id} actualizado`,
    });
  };

  const deleteStockAsset = (id: string) => {
    setStockAssets((prev) => prev.filter((a) => a.id !== id));
    addLog({
      module: "STOCK",
      action: "ELIMINAR_STOCK",
      severity: "WARNING",
      details: `Activo ${id} dado de baja del inventario`,
    });
  };

  // Servidores & Monitor
  const addServer = (serverData: Omit<ServerService, "id" | "code" | "incidents" | "lastCheckedAt">) => {
    const nextNum = servers.length + 1;
    const newServer: ServerService = {
      ...serverData,
      id: `srv-${Date.now()}`,
      code: `SRV-0${nextNum}`,
      incidents: [],
      lastCheckedAt: new Date().toISOString(),
    };
    setServers((prev) => [...prev, newServer]);
    addLog({
      module: "SERVIDORES",
      action: "CREAR_MONITOR_SERVIDOR",
      severity: "SUCCESS",
      details: `Servidor / Servicio ${newServer.name} (${newServer.hostOrIp}:${newServer.port}) añadido al monitor`,
    });
  };

  const updateServer = (id: string, updates: Partial<ServerService>) => {
    setServers((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    addLog({
      module: "SERVIDORES",
      action: "MODIFICAR_SERVIDOR",
      severity: "INFO",
      details: `Parámetros del servidor ${id} modificados`,
    });
  };

  const deleteServer = (id: string) => {
    setServers((prev) => prev.filter((s) => s.id !== id));
    addLog({
      module: "SERVIDORES",
      action: "ELIMINAR_SERVIDOR",
      severity: "WARNING",
      details: `Servidor ${id} removido del monitoreo`,
    });
  };

  const pingServer = async (serverId: string) => {
    const s = servers.find((item) => item.id === serverId);
    if (!s) return;

    try {
      const response = await fetch("/api/monitor/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostOrIp: s.hostOrIp,
          port: s.port,
          protocol: s.protocol,
        }),
      });

      const data = await response.json();
      const updatedStatus = data.status || "OPERATIVO";
      const updatedLatency = data.latencyMs || Math.floor(Math.random() * 20) + 8;

      setServers((prev) =>
        prev.map((item) =>
          item.id === serverId
            ? {
                ...item,
                status: updatedStatus,
                latencyMs: updatedLatency,
                lastCheckedAt: new Date().toISOString(),
              }
            : item
        )
      );

      addLog({
        module: "SERVIDORES",
        action: "PING_INDIVIDUAL",
        severity: updatedStatus === "OPERATIVO" ? "SUCCESS" : "WARNING",
        details: `Ping a ${s.name} (${s.hostOrIp}) -> ${updatedStatus} (${updatedLatency}ms)`,
      });
    } catch {
      // Fallback update
      setServers((prev) =>
        prev.map((item) =>
          item.id === serverId
            ? { ...item, latencyMs: Math.floor(Math.random() * 15) + 10, lastCheckedAt: new Date().toISOString() }
            : item
        )
      );
    }
  };

  const scanAllServers = async () => {
    setIsScanningServers(true);
    for (const s of servers) {
      await pingServer(s.id);
    }
    setIsScanningServers(false);
  };

  // Logs & Telegram
  const clearLogs = () => {
    setLogs([]);
  };

  const updateTelegramConfig = (updates: Partial<TelegramConfig>) => {
    setTelegramConfig((prev) => ({ ...prev, ...updates }));
    addLog({
      module: "TELEGRAM",
      action: "ACTUALIZAR_CONFIG_TELEGRAM",
      severity: "INFO",
      details: "Configuración de integración con Telegram Bot actualizada",
    });
  };

  const sendTelegramTestMessage = async (): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch("/api/telegram/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          botToken: telegramConfig.botToken,
          chatId: telegramConfig.chatId,
          message: `🔔 *[SMARTANS IT Portal]*\n✅ Mensaje de prueba enviado exitosamente por *${currentUser.name}* (${currentUser.role}).\n⏰ Hora: ${new Date().toLocaleString()}`,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setTelegramConfig((prev) => ({
          ...prev,
          lastTestMessageAt: new Date().toISOString(),
          lastTestStatus: "SUCCESS",
        }));
        addLog({
          module: "TELEGRAM",
          action: "TEST_TELEGRAM_NOTIF",
          severity: "SUCCESS",
          details: "Notificación de prueba enviada con éxito a Telegram",
        });
        return { success: true, message: data.message || "Mensaje enviado a Telegram." };
      } else {
        setTelegramConfig((prev) => ({
          ...prev,
          lastTestMessageAt: new Date().toISOString(),
          lastTestStatus: "ERROR",
        }));
        return { success: false, message: data.error || "No se pudo entregar el mensaje." };
      }
    } catch {
      return { success: false, message: "Error al comunicarse con la API de Telegram." };
    }
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const toggleNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Global search computation
  const searchResults: GlobalSearchResult[] = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: GlobalSearchResult[] = [];

    // Tickets
    tickets.forEach((t) => {
      if (
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.assigneeName.toLowerCase().includes(q)
      ) {
        results.push({
          id: t.id,
          type: "TICKET",
          title: `${t.code}: ${t.title}`,
          subtitle: `Solicitud • ${t.category} • Asignado a: ${t.assigneeName}`,
          badge: t.status,
          tab: "tickets",
          item: t,
        });
      }
    });

    // Projects
    projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        results.push({
          id: p.id,
          type: "PROJECT",
          title: `${p.code}: ${p.name}`,
          subtitle: `Proyecto • ${p.category} • Progreso: ${p.progress}%`,
          badge: p.status,
          tab: "projects",
          item: p,
        });
      }
    });

    // DataBank
    databankDocs.forEach((d) => {
      if (d.title.toLowerCase().includes(q) || d.code.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q)) {
        results.push({
          id: d.id,
          type: "DATABANK",
          title: `${d.code}: ${d.title}`,
          subtitle: `Doc IT • ${d.category} • Por ${d.authorName}`,
          badge: d.status,
          tab: "databank",
          item: d,
        });
      }
    });

    // Stock
    stockAssets.forEach((a) => {
      if (
        a.name.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.serialNumber.toLowerCase().includes(q) ||
        a.brand.toLowerCase().includes(q)
      ) {
        results.push({
          id: a.id,
          type: "STOCK",
          title: `${a.code}: ${a.name}`,
          subtitle: `Inventario • S/N: ${a.serialNumber} • ${a.location}`,
          badge: a.status,
          tab: "stock",
          item: a,
        });
      }
    });

    // Servers
    servers.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.hostOrIp.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)) {
        results.push({
          id: s.id,
          type: "SERVER",
          title: `${s.code}: ${s.name}`,
          subtitle: `Servidor • Host: ${s.hostOrIp}:${s.port} (${s.protocol})`,
          badge: s.status,
          tab: "servers",
          item: s,
        });
      }
    });

    // Users
    users.forEach((u) => {
      if (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department.toLowerCase().includes(q)) {
        results.push({
          id: u.id,
          type: "USER",
          title: u.name,
          subtitle: `Usuario • ${u.role} • ${u.department}`,
          badge: u.status,
          tab: "users_roles",
          item: u,
        });
      }
    });

    return results.slice(0, 15);
  }, [searchQuery, tickets, projects, databankDocs, stockAssets, servers, users]);

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        login,
        quickLoginAs,
        logout,
        activeTab,
        setActiveTab,
        isSearchOpen,
        setIsSearchOpen,
        searchQuery,
        setSearchQuery,
        searchResults,
        users,
        addUser,
        updateUser,
        deleteUser,
        tickets,
        addTicket,
        updateTicket,
        deleteTicket,
        addTicketComment,
        projects,
        addProject,
        updateProject,
        deleteProject,
        toggleMilestone,
        addMilestone,
        updateMilestone,
        deleteMilestone,
        loadRoadmapTemplate,
        databankDocs,
        addDoc,
        updateDoc,
        deleteDoc,
        incrementDocViews,
        aiProfiles,
        activeAiProfile,
        setActiveAiProfile,
        addAiProfile,
        updateAiProfile,
        deleteAiProfile,
        aiChatHistory,
        sendAiMessage,
        clearAiChat,
        isAiLoading,
        stockAssets,
        addStockAsset,
        updateStockAsset,
        deleteStockAsset,
        servers,
        addServer,
        updateServer,
        deleteServer,
        pingServer,
        scanAllServers,
        isScanningServers,
        logs,
        addLog,
        clearLogs,
        telegramConfig,
        updateTelegramConfig,
        sendTelegramTestMessage,
        notifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        toggleNotificationRead,
        deleteNotification,
        clearAllNotifications,
        addNotification,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        theme,
        effectiveTheme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
