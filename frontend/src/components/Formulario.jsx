import React, { useState } from "react";

const API_BASE_URL = "http://127.0.0.1:8000";

export default function Formulario({ onAppointmentCreated }) {
  const [nomeCliente, setNomeCliente] = useState("");
  const [servico, setServico] = useState("Corte de Cabelo");
  const [data, setData] = useState("2026-05-25");
  const [horario, setHorario] = useState("09:00");
  
  // Estados para feedbacks visuais
  const [loading, setLoading] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensagemSucesso("");
    setMensagemErro("");

    const payload = {
      nome_cliente: nomeCliente.trim(),
      servico: servico,
      data: data,
      horario: horario // O FastAPI aceita o formato "HH:MM" diretamente e valida como Time
    };

    try {
      const response = await fetch(`${API_BASE_URL}/agendamentos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const dataResult = await response.json();

      if (response.status === 201 || response.ok) {
        // Sucesso
        setMensagemSucesso(`Agendamento de ${payload.nome_cliente} realizado com sucesso!`);
        setNomeCliente(""); // Limpa o nome do cliente
        
        // Dispara a atualização do painel
        if (onAppointmentCreated) {
          onAppointmentCreated(data);
        }
      } else if (response.status === 400) {
        // Horário ocupado
        setMensagemErro("Este horário já está reservado. Por favor, escolha outro.");
      } else {
        // Outros erros (ex: validação de formato)
        setMensagemErro(dataResult.detail || "Erro ao criar agendamento. Verifique os dados digitados.");
      }
    } catch (error) {
      setMensagemErro("Não foi possível conectar ao servidor. Verifique se o back-end está ativo.");
      console.error("Erro na requisição POST:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 p-6 md:p-8 transition-all hover:shadow-2xl hover:shadow-slate-200/50">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-violet-100 rounded-lg text-violet-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Novo Agendamento</h2>
          <p className="text-sm text-slate-500">Agende um serviço para seu cliente de forma rápida.</p>
        </div>
      </div>

      {/* Alertas de Feedback */}
      {mensagemSucesso && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start space-x-2 animate-fade-in">
          <svg className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-medium">{mensagemSucesso}</span>
        </div>
      )}

      {mensagemErro && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start space-x-2 animate-fade-in">
          <svg className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-medium">{mensagemErro}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Campo: Nome do Cliente */}
        <div>
          <label htmlFor="nome_cliente" className="block text-sm font-semibold text-slate-700 mb-2">
            Nome do Cliente
          </label>
          <input
            id="nome_cliente"
            type="text"
            required
            placeholder="Ex: Ruan Oliveira"
            value={nomeCliente}
            onChange={(e) => setNomeCliente(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-slate-800 placeholder-slate-400 bg-slate-50 focus:bg-white"
          />
        </div>

        {/* Campo: Serviço */}
        <div>
          <label htmlFor="servico" className="block text-sm font-semibold text-slate-700 mb-2">
            Serviço Selecionado
          </label>
          <select
            id="servico"
            value={servico}
            onChange={(e) => setServico(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-slate-800 bg-slate-50 focus:bg-white cursor-pointer"
          >
            <option value="Corte de Cabelo">Corte de Cabelo</option>
            <option value="Barba Completa">Barba Completa</option>
            <option value="Combo Cabelo e Barba">Combo Cabelo e Barba</option>
            <option value="Acabamento (Pezinho)">Acabamento (Pezinho)</option>
          </select>
        </div>

        {/* Grid de Data e Horário */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="data" className="block text-sm font-semibold text-slate-700 mb-2">
              Data do Serviço
            </label>
            <input
              id="data"
              type="date"
              required
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-slate-800 bg-slate-50 focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="horario" className="block text-sm font-semibold text-slate-700 mb-2">
              Horário
            </label>
            <input
              id="horario"
              type="time"
              required
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-slate-800 bg-slate-50 focus:bg-white"
            />
          </div>
        </div>

        {/* Botão de Envio */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:shadow-xl hover:shadow-indigo-200 transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Salvando Agendamento...</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Confirmar Agendamento</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
