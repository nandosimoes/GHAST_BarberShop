import React, { useState, useEffect } from "react";

const API_BASE_URL = "http://localhost:8000";

export default function BarbeirosCrud({ theme = "dark" }) {
  const [barbeiros, setBarbeiros] = useState([]);
  const [novoNome, setNovoNome] = useState("");
  const [editingBarbeiro, setEditingBarbeiro] = useState(null);
  const [editNome, setEditNome] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  const carregarBarbeiros = async () => {
    setLoading(true);
    setMensagemErro("");
    try {
      const response = await fetch(`${API_BASE_URL}/barbeiros`);
      if (response.ok) {
        const dados = await response.json();
        setBarbeiros(dados);
      } else {
        setMensagemErro("Erro ao carregar barbeiros.");
      }
    } catch (error) {
      setMensagemErro("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarBarbeiros();
  }, []);

  const handleCriar = async (e) => {
    e.preventDefault();
    if (!novoNome.trim()) return;

    setLoadingAction(true);
    setMensagemErro("");
    setMensagemSucesso("");

    try {
      const response = await fetch(`${API_BASE_URL}/barbeiros`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome: novoNome.trim() }),
      });

      const result = await response.json();

      if (response.ok) {
        setNovoNome("");
        setMensagemSucesso(`Barbeiro "${result.nome}" adicionado com sucesso!`);
        carregarBarbeiros();
        setTimeout(() => setMensagemSucesso(""), 4000);
      } else {
        setMensagemErro(result.detail || "Erro ao adicionar barbeiro.");
      }
    } catch (error) {
      setMensagemErro("Erro ao conectar com o servidor.");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleExcluir = async (id, nome) => {
    if (!window.confirm(`Deseja realmente excluir o barbeiro "${nome}"?`)) {
      return;
    }

    setLoadingAction(true);
    setMensagemErro("");
    setMensagemSucesso("");

    try {
      const response = await fetch(`${API_BASE_URL}/barbeiros/${id}`, {
        method: "DELETE",
      });

      if (response.ok || response.status === 204) {
        setMensagemSucesso(`Barbeiro "${nome}" excluído com sucesso!`);
        carregarBarbeiros();
        setTimeout(() => setMensagemSucesso(""), 4000);
      } else {
        const result = await response.json();
        setMensagemErro(result.detail || "Erro ao excluir barbeiro.");
      }
    } catch (error) {
      setMensagemErro("Erro ao conectar com o servidor.");
    } finally {
      setLoadingAction(false);
    }
  };

  const iniciarEdicao = (barbeiro) => {
    setEditingBarbeiro(barbeiro);
    setEditNome(barbeiro.nome);
    setMensagemErro("");
  };

  const handleSalvarEdicao = async (e) => {
    e.preventDefault();
    if (!editNome.trim()) return;

    setLoadingAction(true);
    setMensagemErro("");
    setMensagemSucesso("");

    try {
      const response = await fetch(`${API_BASE_URL}/barbeiros/${editingBarbeiro.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome: editNome.trim() }),
      });

      const result = await response.json();

      if (response.ok) {
        setEditingBarbeiro(null);
        setMensagemSucesso("Barbeiro atualizado com sucesso!");
        carregarBarbeiros();
        setTimeout(() => setMensagemSucesso(""), 4000);
      } else {
        setMensagemErro(result.detail || "Erro ao atualizar barbeiro.");
      }
    } catch (error) {
      setMensagemErro("Erro ao conectar com o servidor.");
    } finally {
      setLoadingAction(false);
    }
  };

  return (
    <div className={`space-y-6 ${theme === "light" ? "text-zinc-900" : "text-zinc-100"}`}>
      {/* Feedbacks Monocromáticos */}
      {mensagemSucesso && (
        <div className={`p-4 rounded-xl ${theme === "light" ? "bg-zinc-100 text-zinc-700" : "bg-zinc-900 text-zinc-300"} flex items-start space-x-2 animate-fade-in text-xs font-semibold border-none`}>
          <svg className="h-5 w-5 text-zinc-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-semibold">{mensagemSucesso}</span>
        </div>
      )}

      {mensagemErro && (
        <div className={`p-4 rounded-xl ${theme === "light" ? "bg-red-50 text-red-700" : "bg-zinc-950 text-zinc-450"} flex items-start space-x-2 animate-fade-in text-xs font-semibold border-none`}>
          <svg className="h-5 w-5 text-zinc-650 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-semibold">{mensagemErro}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lado Esquerdo: Formulário de Adicionar */}
        <div className={`lg:col-span-4 ${theme === "light" ? "bg-white border border-zinc-200/80 shadow-lg text-zinc-900" : "bg-zinc-900/60 text-zinc-100"} rounded-3xl p-6 shadow-2xl border-none`}>
          <div className="flex items-center space-x-3 mb-6">
            <div className={`p-3 ${theme === "light" ? "bg-zinc-100 text-zinc-800" : "bg-zinc-850 text-zinc-100"} rounded-xl shadow-inner border-none`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <div>
              <h2 className={`text-xl font-bold ${theme === "light" ? "text-zinc-900" : "text-white"} tracking-tight`}>Novo Barbeiro</h2>
              <p className={`text-xs ${theme === "light" ? "text-zinc-500" : "text-zinc-550"}`}>Cadastre um novo profissional na equipe.</p>
            </div>
          </div>

          <form onSubmit={handleCriar} className="space-y-4">
            <div>
              <label htmlFor="nome_barbeiro" className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-2`}>
                Nome do Barbeiro
              </label>
              <input
                id="nome_barbeiro"
                type="text"
                required
                placeholder="Ex: Carlos Magno"
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                className={theme === "light" ? "w-full px-4 py-3 bg-zinc-100 focus:bg-white text-zinc-900 placeholder-zinc-400 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-4 py-3 bg-zinc-950/60 focus:bg-zinc-950 text-white placeholder-zinc-700 text-sm border-none"}
              />
            </div>

            <button
              type="submit"
              disabled={loadingAction || !novoNome.trim()}
              className={`w-full py-3 ${theme === "light" ? "bg-zinc-900 hover:bg-zinc-800 text-white" : "bg-white hover:bg-zinc-200 text-black"} font-extrabold rounded-xl shadow-lg transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 cursor-pointer text-sm border-none`}
            >
              {loadingAction ? "Salvando..." : "Cadastrar Barbeiro"}
            </button>
          </form>
        </div>

        {/* Lado Direito: Listagem de Barbeiros */}
        <div className={`lg:col-span-8 ${theme === "light" ? "bg-white border border-zinc-200/80 shadow-lg text-zinc-900" : "bg-zinc-900/60 text-zinc-100"} rounded-3xl p-6 shadow-2xl border-none`}>
          <h3 className={`text-lg font-bold ${theme === "light" ? "text-zinc-900" : "text-white"} mb-4 tracking-tight`}>Profissionais da Equipe</h3>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <svg className="animate-spin h-10 w-10 text-zinc-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <p className={`text-xs font-semibold ${theme === "light" ? "text-zinc-500" : "text-zinc-650"}`}>Buscando profissionais...</p>
            </div>
          ) : barbeiros.length === 0 ? (
            <div className={`flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl ${theme === "light" ? "bg-zinc-50" : "bg-zinc-950/20"} border-none`}>
              <p className={`text-xs ${theme === "light" ? "text-zinc-500 font-medium" : "text-zinc-600 font-medium"}`}>Nenhum barbeiro cadastrado no momento.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {barbeiros.map((barbeiro) => (
                <div
                  key={barbeiro.id}
                  className={`p-4 rounded-xl ${theme === "light" ? "bg-zinc-50 border border-zinc-100 hover:bg-zinc-100/50" : "bg-zinc-950/40 hover:bg-zinc-900/40"} shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between group border-none`}
                >
                  <div className="flex items-center space-x-3">
                    {/* Avatar do Barbeiro Monocromático */}
                    <div className={`h-10 w-10 rounded-full bg-gradient-to-tr ${theme === "light" ? "from-zinc-100 to-zinc-200 text-zinc-800" : "from-zinc-800 to-zinc-900 text-white"} font-extrabold flex items-center justify-center text-sm shadow-inner uppercase border-none`}>
                      {barbeiro.nome.substring(0, 2)}
                    </div>
                    <div>
                      <h4 className={`font-bold ${theme === "light" ? "text-zinc-900" : "text-white"} text-sm transition-colors`}>
                        {barbeiro.nome}
                      </h4>
                      <span className={`text-[9px] ${theme === "light" ? "text-zinc-400" : "text-zinc-500"} font-bold uppercase tracking-wider`}>
                        Barbeiro Oficial
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => iniciarEdicao(barbeiro)}
                      className={`p-2 ${theme === "light" ? "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100" : "text-zinc-500 hover:text-white hover:bg-zinc-900"} rounded-lg transition-colors cursor-pointer border-none bg-transparent`}
                      title="Editar"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleExcluir(barbeiro.id, barbeiro.nome)}
                      className={`p-2 ${theme === "light" ? "text-red-500 hover:text-red-700 hover:bg-red-50" : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"} rounded-lg transition-colors cursor-pointer border-none bg-transparent`}
                      title="Excluir"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Edição */}
      {editingBarbeiro && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs animate-fade-in">
          <div className={`${theme === "light" ? "bg-white text-zinc-900" : "bg-zinc-900 text-white"} rounded-3xl max-w-md w-full shadow-2xl overflow-hidden relative border-none`}>
            <div className={`px-6 py-4 ${theme === "light" ? "bg-zinc-100 text-zinc-900" : "bg-zinc-950 text-white"} flex justify-between items-center border-none`}>
              <h3 className="font-extrabold text-lg">Editar Barbeiro</h3>
              <button
                onClick={() => setEditingBarbeiro(null)}
                className={`${theme === "light" ? "text-zinc-500 hover:text-zinc-900" : "text-zinc-500 hover:text-white"} transition-colors cursor-pointer border-none bg-transparent`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSalvarEdicao} className="p-6 space-y-4">
              <div>
                <label className={`block text-[10px] font-bold uppercase tracking-wider ${theme === "light" ? "text-zinc-500" : "text-zinc-500"} mb-1.5`}>
                  Nome do Barbeiro
                </label>
                <input
                  type="text"
                  required
                  value={editNome}
                  onChange={(e) => setEditNome(e.target.value)}
                  className={theme === "light" ? "w-full px-3.5 py-2.5 bg-zinc-100 focus:bg-white text-zinc-900 border border-zinc-200 focus:border-zinc-300 rounded-xl focus:outline-none transition-all text-sm" : "w-full px-3.5 py-2.5 bg-zinc-950/60 focus:bg-zinc-950 text-white rounded-xl focus:outline-none text-sm border-none"}
                />
              </div>

              <div className={`flex items-center justify-end space-x-3 pt-4 border-t ${theme === "light" ? "border-zinc-200" : "border-zinc-950"}`}>
                <button
                  type="button"
                  onClick={() => setEditingBarbeiro(null)}
                  className={`px-4 py-2 text-xs font-bold ${theme === "light" ? "text-zinc-500 hover:text-zinc-900" : "text-zinc-550 hover:text-white"} transition-colors cursor-pointer bg-transparent border-none`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loadingAction || !editNome.trim()}
                  className={`px-4 py-2 ${theme === "light" ? "bg-zinc-900 hover:bg-zinc-800 text-white" : "bg-white hover:bg-zinc-200 text-black"} font-extrabold text-xs rounded-xl transition-colors disabled:opacity-50 cursor-pointer border-none`}
                >
                  {loadingAction ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
