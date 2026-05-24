import React, { useState, useEffect, useCallback } from "react";

const API_BASE_URL = "http://127.0.0.1:8000";

export default function Dashboard({ dataSelecionada, setDataSelecionada, refreshTrigger }) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  // Função para buscar agendamentos na API
  const buscarAgendamentos = useCallback(async (dataFiltro) => {
    setLoading(true);
    setErro("");
    try {
      const response = await fetch(`${API_BASE_URL}/agendamentos?data=${dataFiltro}`);
      if (!response.ok) {
        throw new Error("Erro de comunicação com a API do servidor.");
      }
      const data = await response.json();
      setAgendamentos(data);
    } catch (error) {
      setErro("Erro ao carregar dados. Certifique-se de que o back-end está ativo.");
      console.error("Erro na rota GET /agendamentos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Busca toda vez que a data selecionada ou o gatilho de atualização externa mudar
  useEffect(() => {
    buscarAgendamentos(dataSelecionada);
  }, [dataSelecionada, refreshTrigger, buscarAgendamentos]);

  // Cálculos rápidos para as estatísticas do dia (Metrics Dashboard)
  const totalAgendamentos = agendamentos.length;
  const totalCortes = agendamentos.filter(a => a.servico.includes("Corte")).length;
  const totalBarbas = agendamentos.filter(a => a.servico.includes("Barba")).length;
  const outrosServicos = totalAgendamentos - totalCortes - totalBarbas;

  // Formata o horário do banco (ex: "14:30:00") para exibição mais limpa ("14:30")
  const formatarHorario = (strHorario) => {
    if (!strHorario) return "";
    const partes = strHorario.split(":");
    if (partes.length >= 2) {
      return `${partes[0]}:${partes[1]}`;
    }
    return strHorario;
  };

  return (
    <div className="space-y-6">
      {/* 1. Header do Painel e Filtro de Data */}
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 p-6 transition-all hover:shadow-2xl hover:shadow-slate-200/50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Painel do Administrador</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">Gerencie a fila de clientes da barbearia em tempo real.</p>
        </div>

        <div className="flex items-center space-x-3 self-start md:self-center">
          <label htmlFor="data_seletor" className="text-sm font-semibold text-slate-600">
            Filtrar Data:
          </label>
          <input
            id="data_seletor"
            type="date"
            value={dataSelecionada}
            onChange={(e) => setDataSelecionada(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-800 font-medium bg-slate-50 focus:bg-white cursor-pointer transition-all"
          />
        </div>
      </div>

      {/* 2. Cartões de Estatísticas / Métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total */}
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-4 text-white shadow-lg shadow-indigo-100 hover:scale-102 transition-all duration-300">
          <p className="text-xs text-indigo-100 font-medium uppercase tracking-wider">Total de Clientes</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-extrabold">{totalAgendamentos}</span>
            <span className="text-xs text-indigo-150">agendados</span>
          </div>
        </div>

        {/* Cortes */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-100 hover:scale-102 transition-all duration-300">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Cortes de Cabelo</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-800">{totalCortes}</span>
            <span className="text-xs text-slate-400">hoje</span>
          </div>
        </div>

        {/* Barbas */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-100 hover:scale-102 transition-all duration-300">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Serviços de Barba</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-800">{totalBarbas}</span>
            <span className="text-xs text-slate-400">hoje</span>
          </div>
        </div>

        {/* Outros */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-100 hover:scale-102 transition-all duration-300">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Outros Serviços</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-800">{outrosServicos}</span>
            <span className="text-xs text-slate-400">hoje</span>
          </div>
        </div>
      </div>

      {/* 3. Tabela / Grid de Agendamentos */}
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 overflow-hidden p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Agenda do Dia</h3>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <svg className="animate-spin h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-sm font-semibold text-slate-500">Buscando dados no servidor...</p>
          </div>
        ) : erro ? (
          <div className="p-8 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-center space-y-3">
            <svg className="h-10 w-10 text-rose-500 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-sm font-medium">{erro}</p>
          </div>
        ) : agendamentos.length === 0 ? (
          // Estado Vazio (Empty State)
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
            <div className="p-4 bg-indigo-50 text-indigo-500 rounded-full mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h4 className="text-base font-bold text-slate-700">Nenhum agendamento para este dia</h4>
            <p className="text-sm text-slate-400 max-w-sm mt-1">
              Todos os horários estão disponíveis! Use o formulário ao lado para preencher a fila.
            </p>
          </div>
        ) : (
          /* Tabela Responsiva de Agendamentos */
          <div className="overflow-x-auto rounded-xl border border-slate-150">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Horário</th>
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Serviço</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agendamentos.map((agendamento) => (
                  <tr 
                    key={agendamento.id} 
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    {/* Horário */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2 text-indigo-600 font-bold text-sm bg-indigo-50 py-1.5 px-3 rounded-lg w-max shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{formatarHorario(agendamento.horario)}</span>
                      </div>
                    </td>

                    {/* Cliente */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                        {agendamento.nome_cliente}
                      </div>
                    </td>

                    {/* Serviço */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-600">
                        {agendamento.servico}
                      </div>
                    </td>

                    {/* Status Falso de "Confirmado" para fins de fidelização do UI */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center space-x-1 py-1 px-2.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                        <span>Confirmado</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
