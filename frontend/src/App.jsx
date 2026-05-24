import React, { useState } from "react";
import Formulario from "./components/Formulario";
import Dashboard from "./components/Dashboard";

export default function App() {
  // Estado compartilhado da data selecionada
  const [dataSelecionada, setDataSelecionada] = useState("2026-05-25");
  
  // Gatilho para notificar o Dashboard sobre novos agendamentos criados
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleAppointmentCreated = (dataCriada) => {
    // Altera a data selecionada no painel para a data do agendamento recém-criado,
    // garantindo que o administrador veja o novo agendamento imediatamente na tela!
    setDataSelecionada(dataCriada);
    
    // Dispara a re-busca dos dados incrementando o gatilho
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-height-screen bg-slate-50 flex flex-col font-sans">
      
      {/* 1. Header / Navbar Premium */}
      <header className="bg-slate-900 text-white shadow-xl shadow-slate-900/10 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 group">
            {/* Logo Barbearia */}
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-xl text-slate-950 font-bold transition-transform group-hover:rotate-12 duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7h7m-7 0a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-amber-400 bg-clip-text text-transparent">
                CORTES & BARBAS
              </span>
              <span className="block text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">
                Barber scheduling
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="hidden md:inline-flex items-center space-x-1.5 py-1 px-3 rounded-full text-xs font-semibold bg-slate-800 text-amber-400 border border-slate-700">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              <span>API Conectada (Local)</span>
            </span>
          </div>
        </div>
      </header>

      {/* 2. Conteúdo Principal */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        
        {/* Banner de Boas-vindas */}
        <div className="mb-8 md:mb-10 text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Fila de Atendimento
          </h1>
          <p className="text-slate-500 mt-2 max-w-2xl">
            Gerencie novos agendamentos e acompanhe a fila de clientes da sua barbearia de forma organizada, ágil e visual.
          </p>
        </div>

        {/* Layout do Grid Principal (SPA responsiva de duas colunas) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Coluna 1: Formulário do Cliente (4 colunas no desktop) */}
          <section className="lg:col-span-4 lg:sticky lg:top-24">
            <Formulario onAppointmentCreated={handleAppointmentCreated} />
          </section>

          {/* Coluna 2: Painel de Agendamentos / Admin (8 colunas no desktop) */}
          <section className="lg:col-span-8">
            <Dashboard 
              dataSelecionada={dataSelecionada} 
              setDataSelecionada={setDataSelecionada}
              refreshTrigger={refreshTrigger}
            />
          </section>

        </div>
      </main>

      {/* 3. Footer de Apresentação Acadêmica */}
      <footer className="bg-white border-t border-slate-250 py-6 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-center md:text-left font-medium">
            &copy; 2026 Cortes & Barbas Barbearia. Desenvolvido para Projeto de Faculdade.
          </p>
          <div className="flex items-center space-x-6">
            <span className="font-semibold text-slate-500">React + Vite + Tailwind</span>
            <span className="text-slate-350">|</span>
            <span className="font-semibold text-slate-500">FastAPI + SQLite</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
