import React, { useState } from "react";
import Formulario from "./components/Formulario";
import Dashboard from "./components/Dashboard";
import BarbeirosCrud from "./components/BarbeirosCrud";
import ServicosCrud from "./components/ServicosCrud";
import Login, { GhastLogoSVG } from "./components/Login";

export default function App() {
  // Estado de Autenticação
  const [usuarioLogado, setUsuarioLogado] = useState(
    localStorage.getItem("usuarioBarbearia") || null
  );

  // Estado do Tema (Premium Light/Dark Mode)
  const [theme, setTheme] = useState(
    localStorage.getItem("ghastTheme") || "dark"
  );

  // Estado do Menu Lateral no Mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Estado das Abas (Menus): "agendamentos" | "barbeiros" | "servicos"
  const [activeTab, setActiveTab] = useState("agendamentos");

  // Estado compartilhado da data selecionada
  const [dataSelecionada, setDataSelecionada] = useState("2026-05-25");
  
  // Gatilho para notificar o Dashboard sobre novos agendamentos criados
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("ghastTheme", nextTheme);
  };

  const handleAppointmentCreated = (dataCriada) => {
    // Altera a data selecionada no painel para a data do agendamento recém-criado,
    // garantindo que o administrador veja o novo agendamento imediatamente na tela!
    setDataSelecionada(dataCriada);
    
    // Dispara a re-busca dos dados incrementando o gatilho
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleLogout = () => {
    localStorage.removeItem("usuarioBarbearia");
    setUsuarioLogado(null);
  };

  // Se o usuário não estiver logado, exibe apenas a tela de Login
  if (!usuarioLogado) {
    return <Login onLoginSuccess={(username) => setUsuarioLogado(username)} theme={theme} onThemeToggle={toggleTheme} />;
  }

  return (
    <div className={`min-h-screen ${theme === "light" ? "bg-zinc-50 text-zinc-900" : "bg-black text-zinc-100"} flex flex-col md:flex-row font-sans transition-colors duration-300`}>
      
      {/* Mobile Top Header */}
      <div className={`md:hidden flex items-center justify-between p-4 ${theme === "light" ? "bg-white border-b border-zinc-200/60 shadow-sm" : "bg-zinc-900 border-b border-zinc-950"} z-40 transition-all`}>
        <div className="flex items-center space-x-2">
          <div className={`p-1.5 ${theme === "light" ? "bg-zinc-100 text-zinc-900" : "bg-zinc-850 text-white"} rounded-lg`}>
            <GhastLogoSVG className="h-5 w-5" />
          </div>
          <span className={`font-black text-lg ${theme === "light" ? "text-zinc-900" : "text-white"}`}>GHAST</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`p-2 rounded-xl cursor-pointer ${theme === "light" ? "bg-zinc-100 text-zinc-800" : "bg-zinc-850 text-zinc-300"}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Background Overlay for Sidebar on Mobile drawer */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-xs animate-fade-in"
        ></div>
      )}

      {/* --- SIDEBAR PREMIUM VERTICAL --- */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 ${
        theme === "light" 
          ? "bg-white border-r border-zinc-200/60 shadow-lg text-zinc-900" 
          : "bg-zinc-900 text-zinc-350 border-r border-zinc-950/20 shadow-2xl"
      } transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col`}>
        
        {/* Top: Logo section (Sem o "Studio Scheduling") */}
        <div className={`p-6 flex items-center space-x-3 ${theme === "light" ? "border-b border-zinc-150" : "border-b border-zinc-800"}`}>
          <div className={`p-2 ${theme === "light" ? "bg-zinc-100 text-zinc-900" : "bg-zinc-850 text-white"} rounded-xl transition-transform duration-300`}>
            <GhastLogoSVG className="h-6 w-6" />
          </div>
          <span className={`font-black text-xl tracking-tight ${theme === "light" ? "text-zinc-900" : "text-white"}`}>
            GHAST
          </span>
        </div>

        {/* Middle: Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <button
            onClick={() => { setActiveTab("agendamentos"); setIsSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer border-none ${
              activeTab === "agendamentos"
                ? theme === "light" ? "bg-zinc-900 text-white shadow-md" : "bg-white text-black shadow-md"
                : theme === "light" ? "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" : "text-zinc-400 hover:bg-zinc-850 hover:text-white"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Agendamentos</span>
          </button>

          <button
            onClick={() => { setActiveTab("barbeiros"); setIsSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer border-none ${
              activeTab === "barbeiros"
                ? theme === "light" ? "bg-zinc-900 text-white shadow-md" : "bg-white text-black shadow-md"
                : theme === "light" ? "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" : "text-zinc-400 hover:bg-zinc-850 hover:text-white"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>Barbeiros</span>
          </button>

          <button
            onClick={() => { setActiveTab("servicos"); setIsSidebarOpen(false); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer border-none ${
              activeTab === "servicos"
                ? theme === "light" ? "bg-zinc-900 text-white shadow-md" : "bg-white text-black shadow-md"
                : theme === "light" ? "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" : "text-zinc-400 hover:bg-zinc-850 hover:text-white"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7h7m-7 0a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Serviços</span>
          </button>
        </nav>

        {/* Bottom Section: User badge, theme toggler, and logout button */}
        <div className={`p-4 space-y-4 ${theme === "light" ? "border-t border-zinc-150" : "border-t border-zinc-800"}`}>
          
          {/* User badge container */}
          <div className={`flex items-center space-x-3 p-2.5 rounded-xl ${theme === "light" ? "bg-zinc-100 text-zinc-800" : "bg-zinc-850 text-zinc-300"}`}>
            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${theme === "light" ? "bg-zinc-900 text-white" : "bg-white text-zinc-900"} uppercase`}>
              {usuarioLogado.substring(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[8px] text-zinc-500 font-bold uppercase tracking-wider">Logado como</span>
              <span className={`block text-xs font-bold capitalize truncate ${theme === "light" ? "text-zinc-900" : "text-white"}`}>{usuarioLogado}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            {/* Seletor de Tema (Premium Light/Dark Toggle) */}
            <button
              onClick={toggleTheme}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-all duration-300 border-none ${
                theme === "light"
                  ? "bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
                  : "bg-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white"
              }`}
              title={theme === "light" ? "Ativar Modo Escuro" : "Ativar Modo Claro"}
            >
              {theme === "light" ? (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                  <span>Escuro</span>
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                  <span>Claro</span>
                </>
              )}
            </button>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl text-xs font-extrabold border-none transition-all active:scale-95 cursor-pointer ${
                theme === "light" 
                  ? "bg-red-50 hover:bg-red-100 text-red-700" 
                  : "bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* --- RIGHT SIDE MAIN CONTENT AREA --- */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0 transition-all duration-300">
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
          
          {/* Welcome Banner / Breadcrumb */}
          <div className="mb-8 md:mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-6">
            <div className="text-left">
              <h1 className={`text-3xl font-black ${theme === "light" ? "text-zinc-900" : "text-white"} tracking-tight transition-colors`}>
                {activeTab === "agendamentos" && "Fila de Atendimento"}
                {activeTab === "barbeiros" && "Gerenciar Barbeiros"}
                {activeTab === "servicos" && "Gerenciar Serviços"}
              </h1>
              <p className={`${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mt-2 max-w-2xl text-sm transition-colors`}>
                {activeTab === "agendamentos" && "Gerencie novos agendamentos e acompanhe a fila de clientes do Studio em tempo real."}
                {activeTab === "barbeiros" && "Cadastre, edite e organize a equipe de barbeiros do Studio."}
                {activeTab === "servicos" && "Adicione, edite e customize os tipos de serviços de beleza do Studio."}
              </p>
            </div>
          </div>

          {/* Conditional Rendering inside Main Layout */}
          <div className="animate-fade-in">
            {activeTab === "agendamentos" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Coluna 1: Formulário do Cliente (4 colunas no desktop) */}
                <section className="lg:col-span-4 lg:sticky lg:top-8">
                  <Formulario onAppointmentCreated={handleAppointmentCreated} theme={theme} />
                </section>

                {/* Coluna 2: Painel de Agendamentos / Admin (8 colunas no desktop) */}
                <section className="lg:col-span-8">
                  <Dashboard 
                    dataSelecionada={dataSelecionada} 
                    setDataSelecionada={setDataSelecionada}
                    refreshTrigger={refreshTrigger}
                    theme={theme}
                  />
                </section>
              </div>
            )}

            {activeTab === "barbeiros" && <BarbeirosCrud theme={theme} />}

            {activeTab === "servicos" && <ServicosCrud theme={theme} />}
          </div>
        </main>

        {/* Footer */}
        <footer className={`${theme === "light" ? "bg-white border-t border-zinc-200/50 text-zinc-500" : "bg-zinc-950 border-t border-zinc-900 text-zinc-650"} py-6 text-xs mt-auto transition-all duration-300`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-center md:text-left font-medium">
              &copy; 2026 Ghast Studio. Todos os direitos reservados.
            </p>
            <div className="flex items-center space-x-6">
              <span className={`font-semibold ${theme === "light" ? "text-zinc-600" : "text-zinc-500"}`}>React + Vite + Tailwind</span>
              <span className={theme === "light" ? "text-zinc-200" : "text-zinc-800"}>|</span>
              <span className={`font-semibold ${theme === "light" ? "text-zinc-600" : "text-zinc-500"}`}>FastAPI + MySQL (SQL Workbench)</span>
            </div>
          </div>
        </footer>
      </div>

    </div>
  );
}
