import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  AlertTriangle,
  Clock,
  Sun,
  Moon,
  Shield,
  Check,
} from "lucide-react";
import { User } from "../../types";
import { FuturisticBackgroundCanvas } from "./FuturisticBackgroundCanvas";

export const LoginView: React.FC = () => {
  const { login, quickLoginAs, users, effectiveTheme, toggleTheme } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Security Lockout Defense
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      const ok = login(email, password);
      setIsLoading(false);
      if (!ok) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);

        if (nextAttempts >= 4) {
          setLockoutSeconds(30);
          setError("Acceso bloqueado por seguridad: Espere 30s");
        } else {
          setError(`Credenciales inválidas (${nextAttempts}/4)`);
        }
      } else {
        setFailedAttempts(0);
      }
    }, 400);
  };

  const handleSelectQuickUser = (user: User) => {
    setSelectedUser(user);
    setEmail(user.email);
    setPassword("smartans2026");
    setError(null);
  };

  return (
    <div className="min-h-screen w-full bg-[#07090e] text-slate-100 flex flex-col justify-between items-center relative overflow-hidden font-sans select-none px-4 py-6 sm:py-8">
      {/* Interactive Cyber Constellation & Laser Matrix Animation */}
      <FuturisticBackgroundCanvas />

      {/* Ultra-subtle ambient aurora glow layers */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-cyan-500/10 via-blue-600/5 to-transparent rounded-full blur-[130px] pointer-events-none animate-pulse" />
      <div className="absolute -bottom-20 -left-20 w-[350px] h-[350px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-[350px] h-[350px] bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Floating Minimal Bar */}
      <header className="w-full max-w-4xl flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-mono text-slate-400 tracking-wider">SMARTANS CORE</span>
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all cursor-pointer"
          title="Cambiar tema visual"
          aria-label="Cambiar tema"
        >
          {effectiveTheme === "dark" ? (
            <Moon className="w-4 h-4 text-amber-300" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </button>
      </header>

      {/* Centered Minimalist Monolith Card */}
      <main className="w-full max-w-sm z-10 my-auto">
        <div className="bg-[#0e121b]/90 border border-white/[0.08] rounded-3xl p-7 sm:p-8 shadow-2xl backdrop-blur-2xl">
          {/* Minimal Brand Emblem */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-blue-500/10 to-transparent border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.15)] mb-3 relative group">
              <span className="font-mono font-bold text-lg tracking-wider">S</span>
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping opacity-60" />
            </div>

            <h1 className="text-xl font-bold tracking-tight text-white">
              SMARTANS
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 tracking-wide">
              Portal de Operaciones IT
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div
              className={`mb-5 p-3 rounded-xl text-xs flex items-center justify-center gap-2 border text-center transition-all ${
                lockoutSeconds > 0
                  ? "bg-rose-950/40 border-rose-500/30 text-rose-300"
                  : "bg-rose-500/10 border-rose-500/20 text-rose-300"
              }`}
            >
              {lockoutSeconds > 0 ? (
                <Clock className="w-3.5 h-3.5 text-rose-400 animate-spin shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              )}
              <span>
                {error}{" "}
                {lockoutSeconds > 0 && <strong>({lockoutSeconds}s)</strong>}
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  type="email"
                  required
                  disabled={lockoutSeconds > 0}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@smartans.io"
                  className="w-full pl-10 pr-3.5 py-3 bg-[#07090e] border border-white/[0.08] rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/40 transition-all disabled:opacity-50 font-mono"
                />
              </div>
            </div>

            <div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  disabled={lockoutSeconds > 0}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  className="w-full pl-10 pr-10 py-3 bg-[#07090e] border border-white/[0.08] rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/40 transition-all disabled:opacity-50 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || lockoutSeconds > 0}
              className="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold tracking-wide rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_25px_rgba(6,182,212,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Accediendo...</span>
                </span>
              ) : lockoutSeconds > 0 ? (
                <span>Bloqueado ({lockoutSeconds}s)</span>
              ) : (
                <>
                  <span>Ingresar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Minimal Demo Profile Fast Switch */}
          <div className="mt-6 pt-5 border-t border-white/[0.06]">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3 px-1">
              <span>Perfiles Demo</span>
              <span className="text-[10px] text-cyan-400 font-mono">1-Click</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {users.slice(0, 3).map((user) => {
                const isSelected = selectedUser?.id === user.id;
                const roleLabel =
                  user.role === "SUPER_ADMIN"
                    ? "Admin"
                    : user.role === "DIRECTOR"
                    ? "Director"
                    : "Usuario";

                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      handleSelectQuickUser(user);
                      // Double-click/direct login option if needed
                      quickLoginAs(user);
                    }}
                    className={`p-2 rounded-xl text-center transition-all border cursor-pointer flex flex-col items-center gap-1.5 ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                        : "bg-white/[0.02] hover:bg-white/[0.06] border-white/[0.06] hover:border-white/[0.15]"
                    }`}
                    title={`Acceder como ${user.name} (${roleLabel})`}
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-white/10"
                    />
                    <div className="text-[11px] font-semibold text-slate-200 truncate w-full">
                      {user.name.split(" ")[0]}
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 px-1 py-0.2 rounded bg-white/[0.04]">
                      {roleLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Ultra Minimal Footer */}
      <footer className="w-full max-w-sm flex items-center justify-between text-[11px] text-slate-500 font-mono z-10 px-2">
        <div className="flex items-center gap-1.5">
          <Shield className="w-3 h-3 text-emerald-400" />
          <span>TLS 1.3 • RBAC</span>
        </div>
        <span>v3.4 Enterprise</span>
      </footer>
    </div>
  );
};
