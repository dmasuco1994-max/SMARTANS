# SMARTANS - Portal Integral de Operaciones & IT Enterprise

Plataforma unificada y moderna para la gestión operativa, soporte técnico por tickets, seguimiento de proyectos, base de conocimientos (DataBank), inventario de activos de hardware y monitoreo de infraestructura con IA integrada.

---

## 🚀 Publicación Rápida en GitHub Pages

El repositorio ya cuenta con la configuración de rutas relativas (`base: './'`) y el flujo automatizado de **GitHub Actions** (`.github/workflows/deploy.yml`).

### Pasos para publicar:

1. **Subir el código a tu repositorio de GitHub**:
   ```bash
   git init
   git add .
   git commit -m "feat: SMARTANS IT Enterprise Portal v1.0"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
   git push -u origin main
   ```

2. **Activar GitHub Pages en el repositorio**:
   - Dirígete a tu repositorio en GitHub.
   - Ve a **Settings** > **Pages** (en el menú lateral izquierdo).
   - En la sección **Build and deployment** > **Source**, selecciona **GitHub Actions**.
   - ¡Listo! En cuanto hagas push a la rama `main`, la acción compilará y publicará tu aplicación automáticamente en:
     `https://<TU-USUARIO>.github.io/<TU-REPOSITORIO>/`

---

## 💻 Ejecución Local

### Prerrequisitos
- Node.js 18+ o Node.js 20+
- npm, pnpm o bun

### Instalación y arranque
```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

### Compilación para Producción
```bash
npm run build
```
Generará los archivos estáticos optimizados listos para desplegar en la carpeta `/dist`.

---

## 🔐 Cuentas de Prueba / Acceso Rápido (Demo)

El portal cuenta con autenticación rápida de 1-clic y control de acceso basado en roles (RBAC):

| Rol | Correo | Clave | Permisos |
| :--- | :--- | :--- | :--- |
| **Super Admin (ROOT)** | `admin@smartans.io` | `smartans2026` | Acceso total: Creación de tickets, ABM de proyectos, edición de DataBank, inventario de stock, ping a servidores y gestión de usuarios. |
| **Director / Líder** | `director@smartans.io` | `smartans2026` | Dashboard ejecutivo, métricas SLA, supervisión de proyectos y reportes presupuestarios. |
| **Usuario General** | `usuario@smartans.io` | `smartans2026` | Creación y seguimiento de solicitudes/tickets propios, consulta de DataBank y estado de servicios. |

---

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons, Canvas Confetti.
- **Backend / Servidor**: Express con soporte Vite Middleware y compilación `esbuild` para Node.js.
- **Inteligencia Artificial**: Google Gemini API SDK (`@google/genai`) para asistencia técnica inteligente en tickets y databank.
- **Animaciones**: Canvas interactivo 60fps con constelaciones cuánticas y barrido vectorial en el inicio de sesión.
- **Modos de Visualización**: Soporte completo para Modo Claro, Modo Oscuro y Automático con persistencia en `localStorage`.
