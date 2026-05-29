import React, { useState, useEffect, useCallback } from "react";

const API_BASE_URL = "http://localhost:8000";

export default function Dashboard({ dataSelecionada, setDataSelecionada, refreshTrigger, theme = "dark" }) {
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  // Estados para Edição e Exclusão
  const [agendamentoEditando, setAgendamentoEditando] = useState(null);
  const [listaServicos, setListaServicos] = useState([]);
  const [listaBarbeiros, setListaBarbeiros] = useState([]);
  const [editNome, setEditNome] = useState("");
  const [editServico, setEditServico] = useState("");
  const [editBarbeiro, setEditBarbeiro] = useState("");
  const [editData, setEditData] = useState("");
  const [editHorario, setEditHorario] = useState("");
  
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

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

  // Carrega serviços e barbeiros disponíveis para o dropdown do Modal de Edição
  const buscarServicosEBarbeiros = async () => {
    try {
      const [resServicos, resBarbeiros] = await Promise.all([
        fetch(`${API_BASE_URL}/servicos`),
        fetch(`${API_BASE_URL}/barbeiros`)
      ]);
      
      if (resServicos.ok) {
        const dados = await resServicos.json();
        setListaServicos(dados);
      }
      if (resBarbeiros.ok) {
        const dados = await resBarbeiros.json();
        setListaBarbeiros(dados);
      }
    } catch (error) {
      console.error("Erro ao carregar serviços/barbeiros:", error);
    }
  };

  // Busca toda vez que a data selecionada ou o gatilho de atualização externa mudar
  useEffect(() => {
    buscarAgendamentos(dataSelecionada);
    buscarServicosEBarbeiros();
  }, [dataSelecionada, refreshTrigger, buscarAgendamentos]);

  // Cálculos rápidos para as estatísticas do dia (Metrics Dashboard)
  const totalAgendamentos = agendamentos.length;
  const totalCortes = agendamentos.filter(a => a.servico.toLowerCase().includes("corte")).length;
  const totalBarbas = agendamentos.filter(a => a.servico.toLowerCase().includes("barba")).length;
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

  // Exclui um agendamento
  const handleExcluir = async (id, nomeCliente) => {
    if (!window.confirm(`Deseja realmente excluir o agendamento de "${nomeCliente}"?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/agendamentos/${id}`, {
        method: "DELETE",
      });

      if (response.ok || response.status === 204) {
        setMensagemSucesso("Agendamento excluído com sucesso!");
        buscarAgendamentos(dataSelecionada);
        setTimeout(() => setMensagemSucesso(""), 4000);
      } else {
        alert("Erro ao excluir agendamento.");
      }
    } catch (error) {
      console.error("Erro ao excluir:", error);
      alert("Não foi possível conectar ao servidor.");
    }
  };

  // Prepara o modal para edição
  const iniciarEdicao = (agendamento) => {
    setAgendamentoEditando(agendamento);
    setEditNome(agendamento.nome_cliente);
    setEditServico(agendamento.servico);
    setEditBarbeiro(agendamento.barbeiro);
    setEditData(agendamento.data);
    setEditHorario(formatarHorario(agendamento.horario));
    setMensagemErro("");
  };

  // Envia as alterações da edição
  const handleSalvarEdicao = async (e) => {
    e.preventDefault();
    setLoadingEdit(true);
    setMensagemErro("");

    const payload = {
      nome_cliente: editNome.trim(),
      servico: editServico,
      barbeiro: editBarbeiro,
      data: editData,
      horario: editHorario
    };

    try {
      const response = await fetch(`${API_BASE_URL}/agendamentos/${agendamentoEditando.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok) {
        setMensagemSucesso(`Agendamento de ${editNome} atualizado com sucesso!`);
        setAgendamentoEditando(null); // Fecha modal
        buscarAgendamentos(dataSelecionada); // Recarrega fila
        setTimeout(() => setMensagemSucesso(""), 4000);
      } else {
        setMensagemErro(result.detail || "Erro ao editar agendamento. Verifique os dados.");
      }
    } catch (error) {
      setMensagemErro("Erro de comunicação com o servidor.");
    } finally {
      setLoadingEdit(false);
    }
  };

  return (
    <div className={`space-y-6 ${theme === "light" ? "text-zinc-900" : "text-zinc-100"}`}>
      {/* Mensagens de Sucesso (Sem Bordas) */}
      {mensagemSucesso && (
        <div className={`p-4 rounded-xl ${theme === "light" ? "bg-zinc-100 text-zinc-700" : "bg-zinc-900 text-zinc-300"} flex items-start space-x-2 animate-fade-in text-xs font-semibold border-none`}>
          <svg className="h-5 w-5 text-zinc-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-semibold">{mensagemSucesso}</span>
        </div>
      )}

      {/* 1. Header do Painel e Filtro de Data */}
      <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 text-zinc-900 shadow-md" : "bg-zinc-900/40 text-zinc-100"} rounded-3xl p-6 transition-all shadow-2xl flex flex-col md:flex-row md:items-center md:justify-between gap-4 duration-300`}>
        <div>
          <h2 className="text-xl font-bold flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${theme === "light" ? "text-zinc-650" : "text-zinc-300"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className={`tracking-tight ${theme === "light" ? "text-zinc-900" : "text-white"}`}>Painel do Administrador</span>
          </h2>
          <p className={`text-xs ${theme === "light" ? "text-zinc-500" : "text-zinc-550"} mt-1`}>Gerencie a fila de clientes da barbearia em tempo real.</p>
        </div>

        <div className="flex items-center space-x-3 self-start md:self-center">
          <label htmlFor="data_seletor" className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Filtrar Data:
          </label>
          <input
            id="data_seletor"
            type="date"
            value={dataSelecionada}
            onChange={(e) => setDataSelecionada(e.target.value)}
            className={`px-4 py-2 ${theme === "light" ? "bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200" : "bg-zinc-950/60 focus:bg-zinc-950 text-white border-none"} rounded-xl focus:outline-none text-xs font-semibold cursor-pointer transition-all`}
          />
        </div>
      </div>

      {/* 2. Cartões de Estatísticas / Métricas Monocromáticos (Sem Bordas) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total */}
        <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 shadow-md text-zinc-900" : "bg-zinc-900/60 text-white"} rounded-3xl p-4 shadow-xl hover:scale-102 transition-all duration-350`}>
          <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Total de Clientes</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className={`text-3xl font-black ${theme === "light" ? "text-zinc-900" : "text-white"}`}>{totalAgendamentos}</span>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">agendados</span>
          </div>
        </div>

        {/* Cortes */}
        <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 shadow-md text-zinc-900" : "bg-zinc-900/40 text-white"} rounded-3xl p-4 shadow-xl hover:scale-102 transition-all duration-350`}>
          <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Cortes de Cabelo</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className={`text-3xl font-black ${theme === "light" ? "text-zinc-900" : "text-white"}`}>{totalCortes}</span>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">hoje</span>
          </div>
        </div>

        {/* Barbas */}
        <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 shadow-md text-zinc-900" : "bg-zinc-900/40 text-white"} rounded-3xl p-4 shadow-xl hover:scale-102 transition-all duration-350`}>
          <p className="text-[10px] text-zinc-555 font-bold uppercase tracking-wider">Serviços de Barba</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className={`text-3xl font-black ${theme === "light" ? "text-zinc-900" : "text-white"}`}>{totalBarbas}</span>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">hoje</span>
          </div>
        </div>

        {/* Outros */}
        <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 shadow-md text-zinc-900" : "bg-zinc-900/40 text-white"} rounded-3xl p-4 shadow-xl hover:scale-102 transition-all duration-350`}>
          <p className="text-[10px] text-zinc-555 font-bold uppercase tracking-wider">Outros Serviços</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className={`text-3xl font-black ${theme === "light" ? "text-zinc-900" : "text-white"}`}>{outrosServicos}</span>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">hoje</span>
          </div>
        </div>
      </div>

      {/* 3. Tabela de Agendamentos (Tema Escuro, Sem Bordas) */}
      <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 shadow-lg text-zinc-900" : "bg-zinc-900/40 text-zinc-100"} rounded-3xl overflow-hidden p-6 shadow-2xl transition-all duration-300`}>
        <h3 className={`text-lg font-bold ${theme === "light" ? "text-zinc-900" : "text-white"} mb-4 tracking-tight`}>Agenda do Dia</h3>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <svg className="animate-spin h-10 w-10 text-zinc-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className={`text-xs font-semibold ${theme === "light" ? "text-zinc-500" : "text-zinc-600"}`}>Buscando dados no servidor...</p>
          </div>
        ) : erro ? (
          <div className={`p-8 rounded-2xl ${theme === "light" ? "bg-zinc-100" : "bg-zinc-950"} text-zinc-500 text-center space-y-3`}>
            <svg className="h-10 w-10 text-zinc-700 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-sm font-medium">{erro}</p>
          </div>
        ) : agendamentos.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl ${theme === "light" ? "bg-zinc-50" : "bg-zinc-950/20"}`}>
            <div className={`p-4 ${theme === "light" ? "bg-zinc-100 text-zinc-500" : "bg-zinc-950 text-zinc-500"} rounded-full mb-4`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h4 className={`text-base font-bold ${theme === "light" ? "text-zinc-800" : "text-zinc-300"}`}>Nenhum agendamento para este dia</h4>
            <p className={`text-xs ${theme === "light" ? "text-zinc-450" : "text-zinc-600"} max-w-sm mt-1`}>
              Todos os horários estão livres! Agende com o formulário ao lado.
            </p>
          </div>
        ) : (
          /* Tabela Responsiva de Agendamentos (Sem Bordas) */
          <div className={`overflow-x-auto rounded-2xl ${theme === "light" ? "bg-zinc-50/50" : "bg-zinc-950/30"}`}>
            <table className="w-full text-left border-collapse border-none">
              <thead>
                <tr className={`${theme === "light" ? "bg-zinc-100 text-zinc-600" : "bg-zinc-950/60 text-zinc-500"} text-[10px] font-bold uppercase tracking-wider border-none`}>
                  <th className="px-6 py-4">Horário</th>
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Serviço</th>
                  <th className="px-6 py-4">Barbeiro</th>
                  <th className="px-6 py-4">Ações</th>
                </tr>
              </thead>
              <tbody className={theme === "light" ? "text-zinc-800" : "text-zinc-300"}>
                {agendamentos.map((agendamento) => (
                  <tr 
                    key={agendamento.id} 
                    className={`hover:${theme === "light" ? "bg-zinc-100/50" : "bg-zinc-950/40"} transition-colors group`}
                  >
                    {/* Horário */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`flex items-center space-x-2 font-bold text-xs ${theme === "light" ? "text-zinc-900 bg-zinc-100" : "text-white bg-zinc-950"} py-1.5 px-3 rounded-lg w-max shadow-inner`}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-zinc-650" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{formatarHorario(agendamento.horario)}</span>
                      </div>
                    </td>

                    {/* Cliente */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-semibold ${theme === "light" ? "text-zinc-900 group-hover:text-zinc-800" : "text-white group-hover:text-zinc-350"} transition-colors`}>
                        {agendamento.nome_cliente}
                      </div>
                    </td>

                    {/* Serviço */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm ${theme === "light" ? "text-zinc-600 font-medium" : "text-zinc-400 font-medium"}`}>
                        {agendamento.servico}
                      </div>
                    </td>

                    {/* Barbeiro */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`flex items-center space-x-1.5 text-xs font-bold ${theme === "light" ? "text-zinc-700 bg-zinc-100" : "text-zinc-300 bg-zinc-950"} py-1 px-2.5 rounded-lg w-max shadow-sm`}>
                        <span className="w-1.5 h-1.5 bg-zinc-550 rounded-full"></span>
                        <span>{agendamento.barbeiro}</span>
                      </div>
                    </td>

                    {/* Ações: Editar / Excluir */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => iniciarEdicao(agendamento)}
                          className={`${theme === "light" ? "text-zinc-700 hover:text-zinc-900" : "text-zinc-400 hover:text-white"} transition-colors font-bold text-xs cursor-pointer border-none bg-transparent`}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleExcluir(agendamento.id, agendamento.nome_cliente)}
                          className={`${theme === "light" ? "text-red-700 hover:text-red-800" : "text-zinc-650 hover:text-zinc-300"} transition-colors font-bold text-xs cursor-pointer border-none bg-transparent`}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- MODAL GLASSMORPHIC DE EDIÇÃO (Sem Bordas) --- */}
      {agendamentoEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
          <div className={`${theme === "light" ? "bg-white text-zinc-900" : "bg-zinc-900 text-white"} rounded-3xl max-w-md w-full shadow-2xl overflow-hidden relative border-none`}>
            <div className={`px-6 py-4 ${theme === "light" ? "bg-zinc-100 text-zinc-900" : "bg-zinc-950 text-white"} flex justify-between items-center border-none`}>
              <h3 className="font-extrabold text-lg">Editar Agendamento</h3>
              <button 
                onClick={() => setAgendamentoEditando(null)}
                className={`${theme === "light" ? "text-zinc-500 hover:text-zinc-900" : "text-zinc-500 hover:text-white"} transition-colors cursor-pointer border-none bg-transparent`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSalvarEdicao} className="p-6 space-y-4">
              {mensagemErro && (
                <div className={`p-3.5 rounded-xl ${theme === "light" ? "bg-zinc-100 text-zinc-700" : "bg-zinc-950 text-zinc-500"} text-xs font-semibold`}>
                  {mensagemErro}
                </div>
              )}

              {/* Nome do Cliente */}
              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-1.5`}>
                  Nome do Cliente
                </label>
                <input
                  type="text"
                  required
                  value={editNome}
                  onChange={(e) => setEditNome(e.target.value)}
                  className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-3.5 py-2.5 bg-zinc-950/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm border-none"}
                />
              </div>

              {/* Serviço */}
              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-1.5`}>
                  Serviço Selecionado
                </label>
                {listaServicos.length === 0 ? (
                  <input
                    type="text"
                    required
                    value={editServico}
                    onChange={(e) => setEditServico(e.target.value)}
                    className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-3.5 py-2.5 bg-zinc-950/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm border-none"}
                  />
                ) : (
                  <select
                    value={editServico}
                    onChange={(e) => setEditServico(e.target.value)}
                    className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm cursor-pointer" : "w-full px-3.5 py-2.5 bg-zinc-955/60 focus:bg-zinc-955 bg-zinc-950 text-white rounded-xl focus:outline-none text-sm cursor-pointer border-none"}
                  >
                    {listaServicos.map((serv) => (
                      <option key={serv.id} value={serv.nome} className={theme === "light" ? "bg-white text-zinc-900" : "bg-zinc-900 text-white"}>
                        {serv.nome}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Barbeiro */}
              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-1.5`}>
                  Barbeiro Selecionado
                </label>
                {listaBarbeiros.length === 0 ? (
                  <input
                    type="text"
                    required
                    value={editBarbeiro}
                    onChange={(e) => setEditBarbeiro(e.target.value)}
                    className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-3.5 py-2.5 bg-zinc-955/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm border-none"}
                  />
                ) : (
                  <select
                    value={editBarbeiro}
                    onChange={(e) => setEditBarbeiro(e.target.value)}
                    className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm cursor-pointer" : "w-full px-3.5 py-2.5 bg-zinc-955/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm cursor-pointer border-none"}
                  >
                    {listaBarbeiros.map((barb) => (
                      <option key={barb.id} value={barb.nome} className={theme === "light" ? "bg-white text-zinc-900" : "bg-zinc-900 text-white"}>
                        {barb.nome}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Grid Data & Hora */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-1.5`}>
                    Data
                  </label>
                  <input
                    type="date"
                    required
                    value={editData}
                    onChange={(e) => setEditData(e.target.value)}
                    className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-3.5 py-2.5 bg-zinc-950/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm border-none"}
                  />
                </div>

                <div>
                  <label className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-1.5`}>
                    Horário
                  </label>
                  <input
                    type="time"
                    required
                    value={editHorario}
                    onChange={(e) => setEditHorario(e.target.value)}
                    className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-3.5 py-2.5 bg-zinc-950/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm border-none"}
                  />
                </div>
              </div>

              {/* Botões de Ação */}
              <div className={`flex items-center justify-end space-x-3 pt-4 border-t ${theme === "light" ? "border-zinc-200" : "border-zinc-950"}`}>
                <button
                  type="button"
                  onClick={() => setAgendamentoEditando(null)}
                  className={`px-4 py-2 text-xs font-bold ${theme === "light" ? "text-zinc-500 hover:text-zinc-900" : "text-zinc-550 hover:text-white"} transition-colors cursor-pointer bg-transparent border-none`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loadingEdit}
                  className={`px-4 py-2 ${theme === "light" ? "bg-zinc-900 hover:bg-zinc-800 text-white" : "bg-white hover:bg-zinc-200 text-black"} font-extrabold text-xs rounded-xl transition-colors disabled:opacity-50 cursor-pointer border-none`}
                >
                  {loadingEdit ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
