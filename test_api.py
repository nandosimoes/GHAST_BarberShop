import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Importa a aplicação principal, o banco de dados e os modelos do arquivo main
from main import app, Base, get_db, Agendamento

# ==============================================================================
# CONFIGURAÇÃO DE BANCO DE DADOS DE TESTE ISOLADO
# ==============================================================================
TEST_DATABASE_URL = "sqlite:///test_database.db"

test_engine = create_engine(
    TEST_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

def override_get_db():
    """
    Função de substituição da dependência do banco de dados do FastAPI para
    garantir que todos os testes rodem no banco de testes separado.
    """
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()

# Sobrescreve a dependência na aplicação FastAPI
app.dependency_overrides[get_db] = override_get_db

# Inicializa o cliente de testes da aplicação
client = TestClient(app)

def setup_function():
    """Cria a estrutura de tabelas no banco de testes."""
    Base.metadata.create_all(bind=test_engine)

def teardown_function():
    """Destrói o banco de testes após a finalização."""
    Base.metadata.drop_all(bind=test_engine)
    if os.path.exists("test_database.db"):
        try:
            os.remove("test_database.db")
        except Exception:
            pass

def test_sistema_de_agendamentos():
    setup_function()
    try:
        print("\n" + "="*50)
        print("  INICIANDO SUÍTE DE TESTES DE INTEGRAÇÃO (FASTAPI + SQLITE) ")
        print("="*50)

        # ----------------------------------------------------------------------
        # Teste 1: Criar um agendamento válido
        # ----------------------------------------------------------------------
        print("\n[Teste 1] Criando primeiro agendamento válido...")
        payload = {
            "nome_cliente": "Felipe Rossi",
            "servico": "Corte de Cabelo e Barba",
            "data": "2026-05-25",
            "horario": "14:30"
        }
        response = client.post("/agendamentos", json=payload)
        assert response.status_code == 201, f"Erro esperado 201, obtido {response.status_code}"
        
        dados_retorno = response.json()
        assert dados_retorno["id"] is not None
        assert dados_retorno["nome_cliente"] == "Felipe Rossi"
        assert dados_retorno["servico"] == "Corte de Cabelo e Barba"
        assert dados_retorno["data"] == "2026-05-25"
        assert dados_retorno["horario"].startswith("14:30")
        print(" -> Sucesso! Agendamento criado perfeitamente.")

        # ----------------------------------------------------------------------
        # Teste 2: Regra Crucial - Conflito de data e hora (Erro 400)
        # ----------------------------------------------------------------------
        print("\n[Teste 2] Testando validação crucial de horário ocupado (duplicidade)...")
        payload_conflito = {
            "nome_cliente": "Maurício Souza",
            "servico": "Barba Completa",
            "data": "2026-05-25",
            "horario": "14:30"  # Exatamente a mesma data e horário do Teste 1
        }
        response_conflito = client.post("/agendamentos", json=payload_conflito)
        assert response_conflito.status_code == 400, f"Erro esperado 400, obtido {response_conflito.status_code}"
        
        dados_erro = response_conflito.json()
        assert dados_erro["detail"] == "Horário indisponível para esta data."
        print(f" -> Sucesso! Requisição bloqueada com Status 400.")
        print(f"    Mensagem de erro: '{dados_erro['detail']}'")

        # ----------------------------------------------------------------------
        # Teste 3: Criar outro agendamento em horário diferente no mesmo dia
        # ----------------------------------------------------------------------
        print("\n[Teste 3] Agendando no mesmo dia mas em horário diferente...")
        payload_outro_horario = {
            "nome_cliente": "Lucas Mendes",
            "servico": "Corte de Cabelo",
            "data": "2026-05-25",
            "horario": "16:00"  # Mesmo dia, mas 16:00 (sem conflito)
        }
        response_outro = client.post("/agendamentos", json=payload_outro_horario)
        assert response_outro.status_code == 201, f"Erro esperado 201, obtido {response_outro.status_code}"
        print(" -> Sucesso! Novo agendamento no mesmo dia permitido.")

        # ----------------------------------------------------------------------
        # Teste 4: Listagem geral de agendamentos
        # ----------------------------------------------------------------------
        print("\n[Teste 4] Listando todos os agendamentos cadastrados...")
        response_lista = client.get("/agendamentos")
        assert response_lista.status_code == 200
        lista_completa = response_lista.json()
        assert len(lista_completa) == 2, f"Esperado 2 agendamentos cadastrados, obtido {len(lista_completa)}"
        print(f" -> Sucesso! Encontrados {len(lista_completa)} agendamentos cadastrados.")

        # ----------------------------------------------------------------------
        # Teste 5: Listagem filtrada por data
        # ----------------------------------------------------------------------
        print("\n[Teste 5] Testando a rota GET filtrando pela data '2026-05-25'...")
        response_filtrado = client.get("/agendamentos?data=2026-05-25")
        assert response_filtrado.status_code == 200
        lista_filtrada = response_filtrado.json()
        assert len(lista_filtrada) == 2
        print(f" -> Sucesso! Retornados os {len(lista_filtrada)} agendamentos do dia 25/05/2026.")

        print("\n[Teste 5.1] Testando a rota GET filtrando por uma data vazia ('2026-05-26')...")
        response_filtrado_vazio = client.get("/agendamentos?data=2026-05-26")
        assert response_filtrado_vazio.status_code == 200
        lista_filtrada_vazia = response_filtrado_vazio.json()
        assert len(lista_filtrada_vazia) == 0
        print(" -> Sucesso! Retornou lista vazia como esperado.")

        print("\n" + "="*50)
        print("   TODOS OS TESTES DE INTEGRACAO PASSARAM COM SUCESSO! ")
        print("="*50 + "\n")
        
    finally:
        teardown_function()

if __name__ == "__main__":
    test_sistema_de_agendamentos()
