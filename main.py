import pymysql
import pymysql.cursors
from datetime import date, time
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ==============================================================================
# 1. CONFIGURAÇÃO DE CONEXÃO COM O BANCO DE DADOS (MySQL / SQL Workbench)
# ==============================================================================

# Dicionário de configuração para conexão direta ao MySQL
DB_CONFIG = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "root",
    "database": "agendamento_barbearia",
    "cursorclass": pymysql.cursors.DictCursor  # Retorna as linhas do banco como dicionários Python (ex: {"id": 1, "nome": "Corte"})
}

def obter_conexao():
    """
    Retorna uma nova conexão ativa com o banco de dados MySQL agendamento_barbearia.
    """
    return pymysql.connect(**DB_CONFIG)


def formatar_horario_registro(reg):
    """
    O PyMySQL retorna campos do tipo TIME no MySQL como datetime.timedelta.
    Esta função converte esses objetos para datetime.time para que o Pydantic consiga validar corretamente.
    """
    if reg and "horario" in reg:
        from datetime import timedelta, time
        val = reg["horario"]
        if isinstance(val, timedelta):
            total_segundos = int(val.total_seconds())
            horas = total_segundos // 3600
            minutos = (total_segundos % 3600) // 60
            reg["horario"] = time(horas, minutos)
    return reg


# Helper para criptografar senha de forma simples (SHA256)
def hash_senha(senha: str) -> str:
    import hashlib
    return hashlib.sha256(senha.encode('utf-8')).hexdigest()


# ==============================================================================
# 2. ESQUEMAS DE VALIDAÇÃO DE DADOS (Pydantic)
# ==============================================================================

# Esquema para Login/Cadastro
class UsuarioBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, description="Nome de usuário")
    password: str = Field(..., min_length=4, max_length=50, description="Senha do usuário")

# Esquema para criação e retorno de Serviços
class ServicoBase(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100, description="Nome do tipo de serviço")


class ServicoResponse(ServicoBase):
    id: int


# Esquema para criação e retorno de Barbeiros
class BarbeiroBase(BaseModel):
    nome: str = Field(..., min_length=2, max_length=100, description="Nome do barbeiro")


class BarbeiroResponse(BarbeiroBase):
    id: int


# Esquema para criação de Agendamentos
class AgendamentoCreate(BaseModel):
    nome_cliente: str = Field(..., min_length=2, max_length=100, description="Nome completo do cliente")
    servico: str = Field(..., min_length=2, max_length=100, description="Nome do serviço selecionado")
    barbeiro: str = Field(..., min_length=2, max_length=100, description="Nome do barbeiro selecionado")
    data: date = Field(..., description="Data do agendamento (YYYY-MM-DD)")
    horario: time = Field(..., description="Horário do agendamento (HH:MM)")


# Esquema para retorno de Agendamentos (inclui o ID do banco)
class AgendamentoResponse(AgendamentoCreate):
    id: int = Field(..., description="ID único do agendamento no banco de dados")


# ==============================================================================
# 3. CONFIGURAÇÃO DA APLICAÇÃO FASTAPI & MIDDLEWARE CORS
# ==============================================================================

app = FastAPI(
    title="API de Agendamento - Barbearia",
    description="Backend acadêmico simplificado utilizando FastAPI e SQL Puro no MySQL.",
    version="1.2.0"
)

# Configuração de CORS - Essencial para permitir que seu frontend React
# consiga fazer requisições a esta API rodando em portas distintas no navegador.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite requisições de qualquer origem
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos os métodos HTTP (GET, POST, PUT, DELETE)
    allow_headers=["*"],  # Permite todos os cabeçalhos
)


# ==============================================================================
# 4. ROTAS / ENDPOINTS DA API (Comandos SQL Puros)
# ==============================================================================

# --- 4.1 ROTAS DE SERVIÇOS (Tabela 'servicos') ---

@app.get(
    "/servicos", 
    response_model=List[ServicoResponse],
    summary="Lista todos os tipos de serviços"
)
def listar_servicos():
    # Abre a conexão física com o banco de dados
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Query SQL Pura para selecionar todos os serviços em ordem alfabética
            cursor.execute("SELECT id, nome FROM servicos ORDER BY nome")
            return cursor.fetchall()
    finally:
        # Garante que a conexão seja fechada de forma segura para liberar recursos do banco
        conn.close()


@app.post(
    "/servicos", 
    response_model=ServicoResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Cadastra um novo tipo de serviço"
)
def criar_servico(servico: ServicoBase):
    nome_limpo = servico.nome.strip()
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Query SQL Pura para verificar se o serviço já está cadastrado
            cursor.execute("SELECT id FROM servicos WHERE nome = %s", (nome_limpo,))
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Serviço já cadastrado."
                )
            
            # Query SQL Pura para inserir o novo serviço no banco
            cursor.execute("INSERT INTO servicos (nome) VALUES (%s)", (nome_limpo,))
            conn.commit()  # Confirma a alteração no MySQL Workbench
            
            # Busca e retorna o serviço inserido com seu ID recém-gerado
            id_gerado = cursor.lastrowid
            cursor.execute("SELECT id, nome FROM servicos WHERE id = %s", (id_gerado,))
            return cursor.fetchone()
    finally:
        conn.close()


@app.put(
    "/servicos/{id}", 
    response_model=ServicoResponse,
    summary="Edita um tipo de serviço existente"
)
def editar_servico(id: int, servico: ServicoBase):
    nome_limpo = servico.nome.strip()
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM servicos WHERE id = %s", (id,))
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Serviço não encontrado."
                )
            cursor.execute("SELECT id FROM servicos WHERE nome = %s AND id != %s", (nome_limpo, id))
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Já existe outro serviço com este nome."
                )
            cursor.execute("UPDATE servicos SET nome = %s WHERE id = %s", (nome_limpo, id))
            conn.commit()
            cursor.execute("SELECT id, nome FROM servicos WHERE id = %s", (id,))
            return cursor.fetchone()
    finally:
        conn.close()


@app.delete(
    "/servicos/{id}", 
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Exclui um tipo de serviço existente"
)
def excluir_servico(id: int):
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM servicos WHERE id = %s", (id,))
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Serviço não encontrado."
                )
            cursor.execute("DELETE FROM servicos WHERE id = %s", (id,))
            conn.commit()
            return None
    finally:
        conn.close()


# --- 4.2 ROTAS DE BARBEIROS (Tabela 'barbeiros') ---

@app.get(
    "/barbeiros", 
    response_model=List[BarbeiroResponse],
    summary="Lista todos os barbeiros"
)
def listar_barbeiros():
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id, nome FROM barbeiros ORDER BY nome")
            return cursor.fetchall()
    finally:
        conn.close()


@app.post(
    "/barbeiros", 
    response_model=BarbeiroResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Cadastra um novo barbeiro"
)
def criar_barbeiro(barbeiro: BarbeiroBase):
    nome_limpo = barbeiro.nome.strip()
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM barbeiros WHERE nome = %s", (nome_limpo,))
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Barbeiro já cadastrado."
                )
            cursor.execute("INSERT INTO barbeiros (nome) VALUES (%s)", (nome_limpo,))
            conn.commit()
            id_gerado = cursor.lastrowid
            cursor.execute("SELECT id, nome FROM barbeiros WHERE id = %s", (id_gerado,))
            return cursor.fetchone()
    finally:
        conn.close()


@app.put(
    "/barbeiros/{id}", 
    response_model=BarbeiroResponse,
    summary="Edita um barbeiro existente"
)
def editar_barbeiro(id: int, barbeiro: BarbeiroBase):
    nome_limpo = barbeiro.nome.strip()
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM barbeiros WHERE id = %s", (id,))
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Barbeiro não encontrado."
                )
            cursor.execute("SELECT id FROM barbeiros WHERE nome = %s AND id != %s", (nome_limpo, id))
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Já existe outro barbeiro com este nome."
                )
            cursor.execute("UPDATE barbeiros SET nome = %s WHERE id = %s", (nome_limpo, id))
            conn.commit()
            cursor.execute("SELECT id, nome FROM barbeiros WHERE id = %s", (id,))
            return cursor.fetchone()
    finally:
        conn.close()


@app.delete(
    "/barbeiros/{id}", 
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Exclui um barbeiro existente"
)
def excluir_barbeiro(id: int):
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM barbeiros WHERE id = %s", (id,))
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Barbeiro não encontrado."
                )
            cursor.execute("DELETE FROM barbeiros WHERE id = %s", (id,))
            conn.commit()
            return None
    finally:
        conn.close()


# --- 4.3 ROTAS DE AGENDAMENTOS (Tabela 'agendamentos') ---

@app.get(
    "/agendamentos", 
    response_model=List[AgendamentoResponse],
    summary="Lista todos os agendamentos ou filtra por data"
)
def listar_agendamentos(data: Optional[date] = Query(None)):
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            if data:
                # Query SQL Pura filtrando por data e ordenando por horário com JOINs
                cursor.execute(
                    """
                    SELECT a.id, a.nome_cliente, s.nome AS servico, b.nome AS barbeiro, a.data, a.horario 
                    FROM agendamentos a
                    JOIN servicos s ON a.servico_id = s.id
                    JOIN barbeiros b ON a.barbeiro_id = b.id
                    WHERE a.data = %s 
                    ORDER BY a.horario
                    """,
                    (data,)
                )
            else:
                # Query SQL Pura para retornar a lista geral completa com JOINs
                cursor.execute(
                    """
                    SELECT a.id, a.nome_cliente, s.nome AS servico, b.nome AS barbeiro, a.data, a.horario 
                    FROM agendamentos a
                    JOIN servicos s ON a.servico_id = s.id
                    JOIN barbeiros b ON a.barbeiro_id = b.id
                    ORDER BY a.data, a.horario
                    """
                )
            return [formatar_horario_registro(r) for r in cursor.fetchall()]
    finally:
        conn.close()


@app.post(
    "/agendamentos", 
    response_model=AgendamentoResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Cria um novo agendamento"
)
def criar_agendamento(agendamento: AgendamentoCreate):
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Obter servico_id correspondente ao nome do serviço
            cursor.execute("SELECT id FROM servicos WHERE nome = %s", (agendamento.servico,))
            servico_reg = cursor.fetchone()
            if not servico_reg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Serviço '{agendamento.servico}' não encontrado no sistema."
                )
            servico_id = servico_reg["id"]

            # Obter barbeiro_id correspondente ao nome do barbeiro
            cursor.execute("SELECT id FROM barbeiros WHERE nome = %s", (agendamento.barbeiro,))
            barbeiro_reg = cursor.fetchone()
            if not barbeiro_reg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Barbeiro '{agendamento.barbeiro}' não encontrado no sistema."
                )
            barbeiro_id = barbeiro_reg["id"]

            # Query SQL Pura para validar se o barbeiro já possui um agendamento nesta data e horário
            cursor.execute(
                "SELECT id FROM agendamentos WHERE data = %s AND horario = %s AND barbeiro_id = %s",
                (agendamento.data, agendamento.horario, barbeiro_id)
            )
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"O barbeiro '{agendamento.barbeiro}' já possui um agendamento neste horário."
                )

            # Query SQL Pura para inserir o agendamento
            cursor.execute(
                "INSERT INTO agendamentos (nome_cliente, servico_id, barbeiro_id, data, horario) VALUES (%s, %s, %s, %s, %s)",
                (agendamento.nome_cliente, servico_id, barbeiro_id, agendamento.data, agendamento.horario)
            )
            conn.commit()  # Persiste os dados de agendamento no MySQL
            
            # Retorna o registro criado com o ID auto_increment gerado com JOINs
            id_gerado = cursor.lastrowid
            cursor.execute(
                """
                SELECT a.id, a.nome_cliente, s.nome AS servico, b.nome AS barbeiro, a.data, a.horario 
                FROM agendamentos a
                JOIN servicos s ON a.servico_id = s.id
                JOIN barbeiros b ON a.barbeiro_id = b.id
                WHERE a.id = %s
                """,
                (id_gerado,)
            )
            return formatar_horario_registro(cursor.fetchone())
    finally:
        conn.close()


@app.put(
    "/agendamentos/{id}", 
    response_model=AgendamentoResponse,
    summary="Edita um agendamento existente"
)
def editar_agendamento(id: int, agendamento: AgendamentoCreate):
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Query SQL Pura para verificar se o registro existe
            cursor.execute("SELECT id FROM agendamentos WHERE id = %s", (id,))
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Agendamento não encontrado."
                )

            # Obter servico_id correspondente ao nome do serviço
            cursor.execute("SELECT id FROM servicos WHERE nome = %s", (agendamento.servico,))
            servico_reg = cursor.fetchone()
            if not servico_reg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Serviço '{agendamento.servico}' não encontrado no sistema."
                )
            servico_id = servico_reg["id"]

            # Obter barbeiro_id correspondente ao nome do barbeiro
            cursor.execute("SELECT id FROM barbeiros WHERE nome = %s", (agendamento.barbeiro,))
            barbeiro_reg = cursor.fetchone()
            if not barbeiro_reg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Barbeiro '{agendamento.barbeiro}' não encontrado no sistema."
                )
            barbeiro_id = barbeiro_reg["id"]

            # Query SQL Pura para verificar se a nova data e horário geram conflitos com outros agendamentos do mesmo barbeiro
            cursor.execute(
                "SELECT id FROM agendamentos WHERE data = %s AND horario = %s AND barbeiro_id = %s AND id != %s",
                (agendamento.data, agendamento.horario, barbeiro_id, id)
            )
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"O barbeiro '{agendamento.barbeiro}' já possui um agendamento neste horário."
                )

            # Query SQL Pura para atualizar os dados do agendamento
            cursor.execute(
                "UPDATE agendamentos SET nome_cliente = %s, servico_id = %s, barbeiro_id = %s, data = %s, horario = %s WHERE id = %s",
                (agendamento.nome_cliente, servico_id, barbeiro_id, agendamento.data, agendamento.horario, id)
            )
            conn.commit()  # Confirma a atualização no MySQL
            
            # Retorna o registro editado atualizado com JOINs
            cursor.execute(
                """
                SELECT a.id, a.nome_cliente, s.nome AS servico, b.nome AS barbeiro, a.data, a.horario 
                FROM agendamentos a
                JOIN servicos s ON a.servico_id = s.id
                JOIN barbeiros b ON a.barbeiro_id = b.id
                WHERE a.id = %s
                """,
                (id,)
            )
            return formatar_horario_registro(cursor.fetchone())
    finally:
        conn.close()


@app.delete(
    "/agendamentos/{id}", 
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Exclui um agendamento existente"
)
def excluir_agendamento(id: int):
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Query SQL Pura para validar existência do registro
            cursor.execute("SELECT id FROM agendamentos WHERE id = %s", (id,))
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Agendamento não encontrado."
                )
            
            # Query SQL Pura para deletar o registro do banco
            cursor.execute("DELETE FROM agendamentos WHERE id = %s", (id,))
            conn.commit()  # Confirma a deleção física no MySQL
            return None
    finally:
        conn.close()


# --- 4.4 ROTAS DE AUTENTICAÇÃO (Tabela 'usuarios') ---

@app.post(
    "/registrar", 
    status_code=status.HTTP_201_CREATED,
    summary="Registra um novo usuário"
)
def registrar_usuario(usuario: UsuarioBase):
    username_limpo = usuario.username.strip().lower()
    senha_hash = hash_senha(usuario.password)
    
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Verifica se o usuário já existe
            cursor.execute("SELECT id FROM usuarios WHERE username = %s", (username_limpo,))
            if cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Este nome de usuário já está sendo utilizado."
                )
            
            # Insere o novo usuário
            cursor.execute(
                "INSERT INTO usuarios (username, password) VALUES (%s, %s)",
                (username_limpo, senha_hash)
            )
            conn.commit()
            return {"message": "Usuário registrado com sucesso!", "username": username_limpo}
    finally:
        conn.close()


@app.post(
    "/login", 
    summary="Autentica um usuário existente"
)
def login_usuario(usuario: UsuarioBase):
    username_limpo = usuario.username.strip().lower()
    senha_hash = hash_senha(usuario.password)
    
    conn = obter_conexao()
    try:
        with conn.cursor() as cursor:
            # Busca o usuário com username e senha correspondentes
            cursor.execute(
                "SELECT id FROM usuarios WHERE username = %s AND password = %s",
                (username_limpo, senha_hash)
            )
            if not cursor.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Usuário ou senha incorretos."
                )
            
            return {"status": "success", "username": username_limpo}
    finally:
        conn.close()


# ==============================================================================
# 5. INICIALIZAÇÃO PROGRAMÁTICA DO SERVIDOR
# ==============================================================================
if __name__ == "__main__":
    import uvicorn
    # Inicializa o Uvicorn apontando para a aplicação com reload automático ativo
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
