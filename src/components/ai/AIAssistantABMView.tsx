import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { AIAssistantProfile, AIChatMessage } from "../../types";
import {
  Sparkles,
  Bot,
  Send,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  Cpu,
  Terminal,
  FileCode2,
  Sliders,
  CheckCircle2,
  User,
  Shield,
  Layers,
  HelpCircle,
  X,
} from "lucide-react";

export const AIAssistantABMView: React.FC = () => {
  const {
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
    currentUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"CHAT" | "ABM_PROFILES">("CHAT");
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Profile modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<AIAssistantProfile | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "Bot",
    systemInstruction: "",
    model: "gemini-2.5-flash",
    temperature: 0.7,
    specialty: "SOPORTE_GENERAL" as AIAssistantProfile["specialty"],
  });

  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [aiChatHistory, isAiLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isAiLoading) return;
    const text = inputText;
    setInputText("");
    await sendAiMessage(text);
  };

  const handleOpenCreateModal = () => {
    setEditingProfile(null);
    setFormData({
      name: "",
      description: "",
      icon: "Bot",
      systemInstruction:
        "Eres un asistente de inteligencia artificial para el equipo de IT de SMARTANS. Responde de manera clara y profesional.",
      model: "gemini-2.5-flash",
      temperature: 0.7,
      specialty: "SOPORTE_GENERAL",
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: AIAssistantProfile) => {
    setEditingProfile(p);
    setFormData({
      name: p.name,
      description: p.description,
      icon: p.icon,
      systemInstruction: p.systemInstruction,
      model: p.model,
      temperature: p.temperature,
      specialty: p.specialty,
    });
    setIsModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProfile) {
      updateAiProfile(editingProfile.id, {
        name: formData.name,
        description: formData.description,
        icon: formData.icon,
        systemInstruction: formData.systemInstruction,
        model: formData.model,
        temperature: formData.temperature,
        specialty: formData.specialty,
      });
    } else {
      addAiProfile({
        name: formData.name,
        description: formData.description,
        icon: formData.icon,
        systemInstruction: formData.systemInstruction,
        model: formData.model,
        temperature: formData.temperature,
        isDefault: false,
        specialty: formData.specialty,
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <span>Asistente de IA & Gestión de Agentes Especializados</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Interacción en vivo con Gemini 2.5 Flash y ABM de perfiles de IA con system instructions corporativas
          </p>
        </div>

        {/* View Switcher: Chat vs ABM Profiles */}
        <div className="flex items-center gap-2 bg-slate-200 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab("CHAT")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "CHAT"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Chat en Vivo
          </button>
          <button
            onClick={() => setActiveTab("ABM_PROFILES")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "ABM_PROFILES"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Configurar Perfiles (ABM)
          </button>
        </div>
      </div>

      {activeTab === "CHAT" ? (
        /* CHAT VIEW WITH PROFILE SELECTOR */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Profiles Sidebar Selector */}
          <div className="lg:col-span-1 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Agente Activo</span>
              <span className="text-[10px] text-indigo-600 font-bold font-mono">
                {activeAiProfile.model}
              </span>
            </div>

            <div className="space-y-2">
              {aiProfiles.map((profile) => {
                const isSelected = activeAiProfile.id === profile.id;
                return (
                  <div
                    key={profile.id}
                    onClick={() => setActiveAiProfile(profile)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50/80 border-indigo-300 shadow-sm ring-1 ring-indigo-400"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`p-2 rounded-xl text-white ${
                          isSelected ? "bg-indigo-600" : "bg-slate-700"
                        }`}
                      >
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {profile.name}
                        </div>
                        <div className="text-[10px] text-slate-500 line-clamp-1">
                          {profile.description}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={clearAiChat}
              className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-4"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Limpiar Historial de Chat</span>
            </button>
          </div>

          {/* Chat Messages and Input Area */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[600px] overflow-hidden">
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600 text-white">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <span>{activeAiProfile.name}</span>
                    <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-100 text-indigo-700 font-bold font-mono">
                      {activeAiProfile.model}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">{activeAiProfile.description}</div>
                </div>
              </div>
            </div>

            {/* Chat Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
              {aiChatHistory.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold ${
                        isUser ? "bg-slate-900" : "bg-indigo-600 shadow-sm shadow-indigo-600/30"
                      }`}
                    >
                      {isUser ? currentUser.name[0] : <Bot className="w-4 h-4" />}
                    </div>

                    <div
                      className={`max-w-[80%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                        isUser
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-white border border-slate-200 text-slate-800 shadow-sm"
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                      <div
                        className={`text-[9px] mt-1.5 font-mono ${
                          isUser ? "text-slate-400 text-right" : "text-slate-400"
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isAiLoading && (
                <div className="flex items-center gap-2 text-slate-500 text-xs p-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
                  <span className="font-semibold">{activeAiProfile.name} está pensando...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Pregúntale a ${activeAiProfile.name} sobre servidores, tickets o código...`}
                disabled={isAiLoading}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isAiLoading}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs transition-all shadow-md shadow-indigo-600/20 cursor-pointer disabled:opacity-40 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* ABM PROFILES VIEW */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Perfiles de Agentes Configurados</h3>
            {isSuperAdmin && (
              <button
                onClick={handleOpenCreateModal}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Perfil de Asistente</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiProfiles.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                        <Bot className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-900 text-xs">{p.name}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono">
                      {p.model}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">{p.description}</p>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-slate-400">System Instruction</div>
                    <p className="text-[11px] text-slate-700 font-mono line-clamp-3">
                      {p.systemInstruction}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 font-medium">
                    Temp: {p.temperature}
                  </span>

                  <div className="flex items-center gap-1">
                    {isSuperAdmin && (
                      <>
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                          title="Editar Perfil"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {!p.isDefault && (
                          <button
                            onClick={() => deleteAiProfile(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Eliminar Perfil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE / EDIT PROFILE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                <span>
                  {editingProfile ? `Editar Perfil: ${editingProfile.name}` : "Nuevo Perfil de Asistente de IA"}
                </span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nombre del Perfil</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Asistente de Bases de Datos & SQL"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Descripción Breve</label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Ej: Optimización de consultas, migración y diseño de esquemas"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Modelo de Gemini</label>
                  <select
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                  >
                    <option value="gemini-2.5-flash">gemini-2.5-flash (Ultrarrápido & Preciso)</option>
                    <option value="gemini-2.5-pro">gemini-2.5-pro (Razonamiento Complejo)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Temperatura ({formData.temperature})
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  System Instruction / Prompt Base del Modelo
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.systemInstruction}
                  onChange={(e) => setFormData({ ...formData, systemInstruction: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-md cursor-pointer"
                >
                  Guardar Perfil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
