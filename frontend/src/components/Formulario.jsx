import React, { useState, useEffect } from "react";

const API_BASE_URL = "http://localhost:8000";

export default function Formulario({ onAppointmentCreated, theme = "dark" }) {
  const [nomeCliente, setNomeCliente] = useState("");
  const [servico, setServico] = useState("");
  const [barbeiro, setBarbeiro] = useState("");
  const [data, setData] = useState("2026-05-25");
  const [horario, setHorario] = useState("09:00");
  
  // Listagem dinâmica de serviços e barbeiros
  const [listaServicos, setListaServicos] = useState([]);
  const [listaBarbeiros, setListaBarbeiros] = useState([]);
  const [novoServicoNome, setNovoServicoNome] = useState("");
  const [mostrarNovoServicoInput, setMostrarNovoServicoInput] = useState(false);

  // Estados para feedbacks visuais
  const [loading, setLoading] = useState(false);
  const [loadingServico, setLoadingServico] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  // Busca os serviços no backend ao carregar o componente
  const carregarServicos = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/servicos`);
      if (response.ok) {
        const dados = await response.json();
        setListaServicos(dados);
        if (dados.length > 0) {
          setServico(dados[0].nome);
        } else {
          setServico("");
        }
      }
    } catch (error) {
      console.error("Erro ao carregar serviços:", error);
    }
  };

  // Busca os barbeiros no backend ao carregar o componente
  const carregarBarbeiros = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/barbeiros`);
      if (response.ok) {
        const dados = await response.json();
        setListaBarbeiros(dados);
        if (dados.length > 0) {
          setBarbeiro(dados[0].nome);
        } else {
          setBarbeiro("");
        }
      }
    } catch (error) {
      console.error("Erro ao carregar barbeiros:", error);
    }
  };

  useEffect(() => {
    carregarServicos();
    carregarBarbeiros();
  }, []);

  // Cadastra um novo serviço em tempo real
  const handleCriarServico = async (e) => {
    e.preventDefault();
    if (!novoServicoNome.trim()) return;

    setLoadingServico(true);
    setMensagemErro("");
    try {
      const response = await fetch(`${API_BASE_URL}/servicos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome: novoServicoNome.trim() }),
      });

      const result = await response.json();
      if (response.ok) {
        setNovoServicoNome("");
        setMostrarNovoServicoInput(false);
        // Atualiza a lista e seleciona o serviço criado
        const novaLista = [...listaServicos, result].sort((a, b) => a.nome.localeCompare(b.nome));
        setListaServicos(novaLista);
        setServico(result.nome);
        setMensagemSucesso(`Serviço "${result.nome}" adicionado com sucesso!`);
      } else {
        setMensagemErro(result.detail || "Erro ao adicionar serviço.");
      }
    } catch (error) {
      setMensagemErro("Não foi possível conectar ao servidor para adicionar o serviço.");
    } finally {
      setLoadingServico(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!servico) {
      setMensagemErro("Por favor, adicione e selecione um tipo de serviço primeiro.");
      return;
    }
    if (!barbeiro) {
      setMensagemErro("Por favor, adicione e selecione um barbeiro primeiro.");
      return;
    }

    setLoading(true);
    setMensagemSucesso("");
    setMensagemErro("");

    const payload = {
      nome_cliente: nomeCliente.trim(),
      servico: servico,
      barbeiro: barbeiro,
      data: data,
      horario: horario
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
        setMensagemSucesso(`Agendamento de ${payload.nome_cliente} realizado com sucesso!`);
        setNomeCliente("");
        if (onAppointmentCreated) {
          onAppointmentCreated(data);
        }
      } else if (response.status === 400) {
        setMensagemErro(dataResult.detail || "Este horário já está reservado. Por favor, escolha outro.");
      } else {
        setMensagemErro(dataResult.detail || "Erro ao criar agendamento.");
      }
    } catch (error) {
      setMensagemErro("Não foi possível conectar ao servidor. Verifique se o back-end está ativo.");
      console.error("Erro na requisição POST:", error);
    } finally {
      setLoading(false);
    }
  };

  // Classes responsivas e coerentes para entradas em Light e Dark mode
  const inputClass = theme === "light" 
    ? "w-full px-4 py-3 bg-zinc-100 focus:bg-white text-zinc-900 placeholder-zinc-450 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" 
    : "w-full px-4 py-3 bg-zinc-950/60 focus:bg-zinc-950 text-white placeholder-zinc-700 rounded-xl focus:outline-none transition-all text-sm border-none";

  return (
    <div className={`${theme === "light" ? "bg-white border border-zinc-200/80 shadow-lg text-zinc-900" : "bg-zinc-900/40 text-zinc-100"} rounded-3xl p-6 md:p-8 shadow-2xl relative transition-all duration-300`}>
      <div className="flex items-center space-x-3 mb-6">
        <div className={`p-3 ${theme === "light" ? "bg-zinc-100 text-zinc-800" : "bg-zinc-955 bg-zinc-950 text-zinc-100"} rounded-xl shadow-inner`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <div>
          <h2 className={`text-xl font-bold ${theme === "light" ? "text-zinc-900" : "text-white"} tracking-tight`}>Novo Agendamento</h2>
          <p className={`text-xs ${theme === "light" ? "text-zinc-500" : "text-zinc-550"}`}>Agende um serviço para seu cliente de forma rápida.</p>
        </div>
      </div>

      {/* Alertas de Feedback Monocromáticos (Sem Bordas) */}
      {mensagemSucesso && (
        <div className={`mb-6 p-4 rounded-xl ${theme === "light" ? "bg-zinc-100 text-zinc-700" : "bg-zinc-950 text-zinc-400"} flex items-start space-x-2 animate-fade-in text-xs font-semibold border-none`}>
          <svg className="h-4 w-4 text-zinc-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{mensagemSucesso}</span>
        </div>
      )}

      {mensagemErro && (
        <div className={`mb-6 p-4 rounded-xl ${theme === "light" ? "bg-zinc-100 text-zinc-650" : "bg-zinc-950 text-zinc-500"} flex items-start space-x-2 animate-fade-in text-xs font-semibold border-none`}>
          <svg className="h-4 w-4 text-zinc-650 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{mensagemErro}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Campo: Nome do Cliente */}
        <div>
          <label htmlFor="nome_cliente" className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-2`}>
            Nome do Cliente
          </label>
          <input
            id="nome_cliente"
            type="text"
            required
            placeholder="Ex: Ruan Oliveira"
            value={nomeCliente}
            onChange={(e) => setNomeCliente(e.target.value)}
            className={inputClass}
          />
        </div>

        {/* Campo: Serviço */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="servico" className={`text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"}`}>
              Serviço Selecionado
            </label>
            <button
              type="button"
              onClick={() => setMostrarNovoServicoInput(!mostrarNovoServicoInput)}
              className={`text-[10px] font-bold ${theme === "light" ? "text-zinc-500 hover:text-zinc-900" : "text-zinc-500 hover:text-zinc-350"} transition-colors flex items-center space-x-1 cursor-pointer`}
            >
              <span>{mostrarNovoServicoInput ? "Cancelar" : "+ Adicionar Serviço"}</span>
            </button>
          </div>

          {/* Form Widget para Cadastrar Novo Serviço */}
          {mostrarNovoServicoInput && (
            <div className={`mb-3 p-3 ${theme === "light" ? "bg-zinc-50 border border-zinc-200/80" : "bg-zinc-950/80"} rounded-xl flex items-center space-x-2 animate-fade-in`}>
              <input
                type="text"
                placeholder="Ex: Pigmento"
                value={novoServicoNome}
                onChange={(e) => setNovoServicoNome(e.target.value)}
                className={`flex-grow px-3 py-1.5 ${theme === "light" ? "bg-zinc-100 focus:bg-white text-zinc-900 placeholder-zinc-400 border border-zinc-200" : "bg-black text-white placeholder-zinc-750 focus:bg-zinc-950"} rounded-lg text-sm focus:outline-none border-none`}
              />
              <button
                type="button"
                onClick={handleCriarServico}
                disabled={loadingServico || !novoServicoNome.trim()}
                className={`px-3 py-1.5 ${theme === "light" ? "bg-zinc-900 hover:bg-zinc-800 text-white" : "bg-white hover:bg-zinc-200 text-black"} font-bold text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer border-none`}
              >
                {loadingServico ? "..." : "Adicionar"}
              </button>
            </div>
          )}

          {listaServicos.length === 0 ? (
            <div className={`w-full px-4 py-3 rounded-xl ${theme === "light" ? "text-zinc-400 bg-zinc-100" : "text-zinc-600 bg-zinc-950/40"} text-xs font-semibold text-center`}>
              Nenhum serviço cadastrado. Cadastre um clicando em "+ Adicionar Serviço" acima!
            </div>
          ) : (
            <select
              id="servico"
              value={servico}
              onChange={(e) => setServico(e.target.value)}
              className={inputClass}
            >
              {listaServicos.map((serv) => (
                <option key={serv.id} value={serv.nome} className={theme === "light" ? "bg-white text-zinc-900" : "bg-zinc-900 text-white"}>
                  {serv.nome}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Campo: Barbeiro */}
        <div>
          <label htmlFor="barbeiro" className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-2`}>
            Barbeiro Selecionado
          </label>
          {listaBarbeiros.length === 0 ? (
            <div className={`w-full px-4 py-3 rounded-xl ${theme === "light" ? "text-zinc-400 bg-zinc-100" : "text-zinc-650 bg-zinc-950/40"} text-xs font-semibold text-center`}>
              Nenhum barbeiro cadastrado. Cadastre um barbeiro primeiro na aba de Gerenciamento!
            </div>
          ) : (
            <select
              id="barbeiro"
              value={barbeiro}
              onChange={(e) => setBarbeiro(e.target.value)}
              className={inputClass}
            >
              {listaBarbeiros.map((barb) => (
                <option key={barb.id} value={barb.nome} className={theme === "light" ? "bg-white text-zinc-900" : "bg-zinc-900 text-white"}>
                  {barb.nome}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Grid de Data e Horário */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="data" className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-2`}>
              Data do Serviço
            </label>
            <input
              id="data"
              type="date"
              required
              value={data}
              onChange={(e) => setData(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="horario" className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-2`}>
              Horário
            </label>
            <input
              id="horario"
              type="time"
              required
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Botão de Envio */}
        <button
          type="submit"
          disabled={loading || listaServicos.length === 0 || listaBarbeiros.length === 0}
          className={`w-full py-3.5 ${theme === "light" ? "bg-zinc-900 hover:bg-zinc-800 text-white" : "bg-white hover:bg-zinc-200 text-black"} font-extrabold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2 cursor-pointer text-sm border-none`}
        >
          {loading ? (
            <>
              <svg className={`animate-spin h-5 w-5 ${theme === "light" ? "text-white" : "text-black"}`} fill="none" viewBox="0 0 24 24">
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
