export type UserRole = "SUPER_ADMIN" | "DIRECTOR" | "USUARIO";

export interface Permission {
  id: string;
  name: string;
  category: "USUARIOS" | "SOLICITUDES" | "PROYECTOS" | "DATABANK" | "ASISTENTE_IA" | "STOCK" | "SERVIDORES" | "LOGS" | "NOTIFICACIONES" | "DIRECCION";
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  department: string;
  status: "ONLINE" | "IN_MEETING" | "FOCUS" | "AWAY" | "OFFLINE";
  phone?: string;
  assignedTicketsCount: number;
  resolvedTicketsCount: number;
  skills: string[];
  createdAt: string;
}

export type TicketStatus =
  | "NUEVA"
  | "POR_INICIAR"
  | "EN_CURSO"
  | "EN_CALIDAD"
  | "RESUELTO"
  | "CANCELADO";

export type TicketPriority = "CRITICA" | "ALTA" | "MEDIA" | "BAJA";

export type TicketCategory =
  | "Hardware & Equipos"
  | "Redes & Conectividad"
  | "Servidores & Cloud"
  | "Desarrollo & ERP"
  | "Cuentas & Accesos"
  | "Seguridad & Antivirus"
  | "Impresoras & Periféricos"
  | "Correo & Comunicaciones";

export interface TicketComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
  isInternal?: boolean;
}

export interface TicketAttachment {
  id: string;
  name: string;
  size: string;
  url: string;
  type: string;
}

export interface Ticket {
  id: string;
  code: string; // e.g. TCK-101
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  requesterAvatar: string;
  assigneeId: string;
  assigneeName: string;
  assigneeAvatar: string;
  projectId?: string;
  projectName?: string;
  estimatedHours: number;
  loggedHours: number;
  comments: TicketComment[];
  attachments: TicketAttachment[];
  tags: string[];
  dueDate: string;
  createdAt: string;
  resolvedAt?: string;
  updatedAt: string;
}

export type ProjectStatus =
  | "PLANIFICACION"
  | "EN_DESARROLLO"
  | "EN_PRUEBAS"
  | "EN_PRODUCCION"
  | "MANTENIMIENTO"
  | "PAUSADO";

export type ProjectCategory =
  | "Desarrollo / Core API"
  | "Integración ERP / SAP"
  | "Agente de Voz & IA"
  | "Infraestructura & Cloud"
  | "App Mobile & Portal Web"
  | "Ciberseguridad & Redes";

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
  description?: string;
  phase?: string;
  assigneeName?: string;
  deliverables?: string[];
  status?: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
}

export interface Project {
  id: string;
  code: string; // e.g. PRJ-01
  name: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  progress: number; // 0-100
  leaderId: string;
  leaderName: string;
  leaderAvatar: string;
  teamMemberIds: string[];
  budgetTotal: number;
  budgetUsed: number;
  startDate: string;
  targetDate: string;
  techStack: string[];
  milestones: ProjectMilestone[];
  gitRepo?: string;
  updatedAt: string;
}

export type DocCategory =
  | "Servidores & Infraestructura"
  | "Redes & VPN"
  | "Procedimientos & Runbooks"
  | "Credenciales & Accesos"
  | "Arquitectura de Software"
  | "Manuales & Guías de Usuario"
  | "Políticas de Seguridad IT";

export interface DataBankDoc {
  id: string;
  code: string; // e.g. DOC-01
  title: string;
  category: DocCategory;
  summary: string;
  content: string; // Markdown or rich text
  authorId: string;
  authorName: string;
  authorAvatar: string;
  version: string;
  status: "PUBLICADO" | "BORRADOR" | "EN_REVISION" | "OBSOLETO";
  tags: string[];
  views: number;
  relatedServerId?: string;
  relatedProjectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIAssistantProfile {
  id: string;
  name: string;
  description: string;
  icon: string;
  systemInstruction: string;
  model: string;
  temperature: number;
  isDefault: boolean;
  specialty: "SOPORTE_GENERAL" | "DIAGNOSTICO_REDES" | "DESARROLLO_SQL" | "RUNBOOKS_IT" | "REPORTES_DIRECCION";
}

export interface AIChatMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  text: string;
  timestamp: string;
  profileId?: string;
  category?: string;
}

export type AssetCategory =
  | "Notebooks & Laptops"
  | "Servidores & Racks"
  | "Monitores & Pantallas"
  | "Switches, Routers & APs"
  | "Periféricos & Accesorios"
  | "Impresoras & Escáneres"
  | "Licencias & Software"
  | "Teléfonos & Celulares Corporativos";

export type AssetStatus =
  | "EN_USO"
  | "DISPONIBLE_STOCK"
  | "EN_MANTENIMIENTO"
  | "DADO_DE_BAJA"
  | "RESERVADO";

export interface StockAsset {
  id: string;
  code: string; // e.g. STK-LAP-042
  name: string;
  brand: string;
  model: string;
  serialNumber: string;
  category: AssetCategory;
  status: AssetStatus;
  assignedUserId?: string;
  assignedUserName?: string;
  assignedUserAvatar?: string;
  department: string;
  location: "Oficina Central" | "Sucursal Norte" | "Depósito Principal" | "Remoto / Home Office" | "Datacenter";
  purchaseDate: string;
  warrantyExpiry: string;
  costUSD: number;
  specs: string; // e.g. "Core i7 13th Gen, 32GB RAM, 1TB NVMe"
  notes?: string;
  qrCodeUrl?: string;
  updatedAt: string;
}

export type ServerProtocol = "HTTP" | "HTTPS" | "TCP_PING" | "DNS" | "DATABASE";
export type ServerStatus = "OPERATIVO" | "DEGRADADO" | "CAIDO" | "MANTENIMIENTO";

export interface ServerIncident {
  id: string;
  timestamp: string;
  title: string;
  resolved: boolean;
  resolvedAt?: string;
  durationMinutes?: number;
}

export interface ServerService {
  id: string;
  code: string; // e.g. SRV-01
  name: string;
  hostOrIp: string;
  port: number;
  protocol: ServerProtocol;
  status: ServerStatus;
  latencyMs: number;
  uptimePercent24h: number;
  uptimePercent30d: number;
  lastCheckedAt: string;
  location: string; // e.g. "Datacenter Buenos Aires" or "AWS us-east-1"
  checkIntervalSeconds: number;
  incidents: ServerIncident[];
  isCritical: boolean;
  sslCertDaysRemaining?: number;
  notes?: string;
}

export interface PlatformLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: "USUARIOS" | "SOLICITUDES" | "PROYECTOS" | "DATABANK" | "ASISTENTE_IA" | "STOCK" | "SERVIDORES" | "TELEGRAM" | "AUTENTICACION" | "SISTEMA";
  severity: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  details: string;
  ipAddress: string;
}

export interface TelegramConfig {
  enabled: boolean;
  botToken: string;
  chatId: string;
  botUsername: string;
  notifyOnCriticalTicket: boolean;
  notifyOnServerDown: boolean;
  notifyOnProjectMilestone: boolean;
  notifyOnPlatformAlerts: boolean;
  lastTestMessageAt?: string;
  lastTestStatus?: "SUCCESS" | "ERROR";
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "TICKET" | "SERVER" | "PROJECT" | "STOCK" | "SECURITY" | "TELEGRAM" | "SYSTEM";
  priority: "CRITICAL" | "HIGH" | "NORMAL";
  timestamp: string;
  read: boolean;
  linkTab?: string;
  itemId?: string;
}

export type NavTab =
  | "dashboard" // Panel de Dirección
  | "tickets" // ABM Solicitudes / Tickets
  | "projects" // ABM Proyectos
  | "databank" // ABM DataBank IT Docs
  | "ai_assistant" // ABM Asistente de IA
  | "stock" // Stock e Inventario
  | "servers" // Monitor de Servicios / Servidores
  | "users_roles" // ABM Usuarios y Roles
  | "logs" // Logs de la Plataforma
  | "telegram_settings"; // Notificaciones & Telegram

export type ThemeMode = "light" | "dark" | "system";
