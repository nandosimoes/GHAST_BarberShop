from datetime import date, time
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, String, Date, Time
from sqlalchemy.orm import declarative_base, sessionmaker, Session

# ==============================================================================
# 1. CONFIGURAÇÃO DO BANCO DE DADOS (SQLAlchemy + SQLite)
# ==============================================================================

# Definição do local e nome do arquivo de banco de dados
DATABASE_URL = "sqlite:///database.db"

# Engine de conexão com o SQLite.
# connect_args={"check_same_thread": False} é necessário para o SQLite no FastAPI,
# pois o FastAPI pode processar requisições em múltiplas threads concorrentes.
engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)

# Configuração da fábrica de sessões do banco de dados
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Classe base para a criação dos modelos declarativos do SQLAlchemy
Base = declarative_base()


# ==============================================================================
# 2. MODELO DE BANCO DE DADOS (SQLAlchemy)
# ==============================================================================

class Agendamento(Base):
    """
    Modelo representativo da tabela 'agendamentos' no banco de dados SQLite.
    """
    __tablename__ = "agendamentos"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nome_cliente = Column(String, nullable=False)
    servico = Column(String, nullable=False)
    data = Column(Date, nullable=False)
    horario = Column(Time, nullable=False)


# Criação automática das tabelas no banco de dados SQLite caso ainda não existam.
# Isso garante que o arquivo 'database.db' seja gerado no primeiro boot da aplicação.
Base.metadata.create_all(bind=engine)


# ==============================================================================
# 3. ESQUEMAS DE VALIDAÇÃO (Pydantic)
# ==============================================================================

class AgendamentoCreate(BaseModel):
    """
    Esquema de validação dos dados de entrada (Request Body) ao criar um agendamento.
    Usa tipos nativos do Python (date e time) para garantir formatos corretos automáticos.
    """
    nome_cliente: str = Field(
        ..., 
        min_length=2, 
        max_length=100, 
        description="Nome completo do cliente",
        examples=["Gabriel Silva"]
    )
    servico: str = Field(
        ..., 
        min_length=2, 
        max_length=100, 
        description="Serviço a ser realizado (Ex: Corte Degradê, Barba)",
        examples=["Corte Degradê"]
    )
    data: date = Field(
        ..., 
        description="Data do agendamento (Formato: YYYY-MM-DD)",
        examples=["2026-05-25"]
    )
    horario: time = Field(
        ..., 
        description="Horário do agendamento (Formato: HH:MM ou HH:MM:SS)",
        examples=["14:30"]
    )


class AgendamentoResponse(AgendamentoCreate):
    """
    Esquema de dados de saída (Response Body) para retornar o agendamento cadastrado.
    Herda os campos de criação e inclui o ID gerado pelo banco.
    """
    id: int = Field(..., description="ID identificador único do agendamento no banco de dados")

    class Config:
        # Habilita a compatibilidade com instâncias de modelos do SQLAlchemy
        # (permite que o Pydantic leia dados de objetos do banco diretamente)
        from_attributes = True


# ==============================================================================
# 4. CONFIGURAÇÃO DA APLICAÇÃO FASTAPI & MIDDLEWARES
# ==============================================================================

app = FastAPI(
    title="API de Agendamento - Barbearia",
    description=(
        "Sistema de back-end simples para agendamento de serviços de barbearia. "
        "Desenvolvido com FastAPI, SQLite e SQLAlchemy para projeto de faculdade."
    ),
    version="1.0.0"
)

# Configuração do Middleware de CORS (Cross-Origin Resource Sharing)
# Permite que aplicações de outras origens (como um front-end em React rodando em localhost)
# façam requisições HTTP para a API sem serem bloqueadas pelo navegador.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite requisições de qualquer origem
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos os métodos HTTP (GET, POST, etc.)
    allow_headers=["*"],  # Permite todos os cabeçalhos HTTP
)


# ==============================================================================
# 5. INJEÇÃO DE DEPENDÊNCIA (Sessão do Banco de Dados)
# ==============================================================================

def get_db():
    """
    Dependência responsável por abrir e fechar a conexão com o banco de dados
    de maneira segura a cada ciclo de requisição/resposta (Request/Response lifecycle).
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==============================================================================
# 6. ROTAS / ENDPOINTS DA API
# ==============================================================================

@app.post(
    "/agendamentos", 
    response_model=AgendamentoResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Cria um novo agendamento",
    description="Cria um agendamento validando conflitos de data e horário."
)
def criar_agendamento(agendamento: AgendamentoCreate, db: Session = Depends(get_db)):
    """
    Endpoint para agendar um serviço.
    
    Regra Crucial: Valida se já existe algum cliente agendado exatamente para o mesmo
    dia (data) e no mesmo período (horário). Caso exista, retorna um Erro 400.
    """
    # Consulta no banco de dados por um registro idêntico em data e horário
    agendamento_existente = db.query(Agendamento).filter(
        Agendamento.data == agendamento.data,
        Agendamento.horario == agendamento.horario
    ).first()

    # Se encontrar, bloqueia e retorna erro HTTP 400
    if agendamento_existente:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Horário indisponível para esta data."
        )

    try:
        # Transforma o schema do Pydantic em modelo SQLAlchemy para persistência
        novo_agendamento = Agendamento(
            nome_cliente=agendamento.nome_cliente,
            servico=agendamento.servico,
            data=agendamento.data,
            horario=agendamento.horario
        )
        
        # Salva no banco de dados
        db.add(novo_agendamento)
        db.commit()
        db.refresh(novo_agendamento)  # Atualiza o objeto com o ID gerado pelo SQLite
        
        return novo_agendamento
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro interno no servidor ao tentar salvar o agendamento: {str(e)}"
        )


@app.get(
    "/agendamentos", 
    response_model=List[AgendamentoResponse],
    summary="Lista todos os agendamentos ou filtra por data",
    description="Obtém a lista de agendamentos. Se fornecida, filtra os agendamentos para um dia específico."
)
def listar_agendamentos(
    data: Optional[date] = Query(
        None, 
        description="Filtro opcional de data no formato YYYY-MM-DD para listar agendamentos do dia."
    ), 
    db: Session = Depends(get_db)
):
    """
    Endpoint para listar agendamentos.
    
    - Caso o parâmetro 'data' seja passado, filtra os agendamentos daquele dia.
    - Caso contrário, retorna todos os agendamentos registrados no sistema.
    """
    query = db.query(Agendamento)
    
    # Aplica o filtro de data se for informado na URL
    if data:
        query = query.filter(Agendamento.data == data)
        
    # Retorna os resultados ordenados por data e depois por horário para melhor legibilidade
    return query.order_by(Agendamento.data, Agendamento.horario).all()
