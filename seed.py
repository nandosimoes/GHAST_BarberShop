from datetime import date, time
from main import SessionLocal, Agendamento

def popular_banco():
    # Lista de 5 agendamentos fictícios com horários, clientes e serviços variados
    dados_agendamentos = [
        {
            "nome_cliente": "Carlos Eduardo",
            "servico": "Corte de Cabelo",
            "horario": time(9, 0, 0)
        },
        {
            "nome_cliente": "Rodrigo Souza",
            "servico": "Barba Completa",
            "horario": time(10, 0, 0)
        },
        {
            "nome_cliente": "Gustavo Lima",
            "servico": "Combo Cabelo e Barba",
            "horario": time(11, 30, 0)
        },
        {
            "nome_cliente": "Marcelo Vieira",
            "servico": "Corte de Cabelo",
            "horario": time(14, 0, 0)
        },
        {
            "nome_cliente": "Thiago Santos",
            "servico": "Acabamento (Pezinho)",
            "horario": time(16, 0, 0)
        }
    ]

    # Data comum exigida para os agendamentos fictícios (25/05/2026)
    data_comum = date(2026, 5, 25)

    # Abre a sessão do banco de dados SQLAlchemy
    db = SessionLocal()
    try:
        print("\n" + "="*50)
        print("  POVOANDO BANCO DE DADOS (database.db) COM DADOS FICTÍCIOS  ")
        print("="*50)

        agendamentos_criados = 0

        for item in dados_agendamentos:
            # Verifica se já existe um agendamento para a mesma data e horário para evitar duplicidades
            conflito = db.query(Agendamento).filter(
                Agendamento.data == data_comum,
                Agendamento.horario == item["horario"]
            ).first()

            if not conflito:
                novo_agendamento = Agendamento(
                    nome_cliente=item["nome_cliente"],
                    servico=item["servico"],
                    data=data_comum,
                    horario=item["horario"]
                )
                db.add(novo_agendamento)
                agendamentos_criados += 1
                print(f" -> Criando agendamento: {item['nome_cliente']} | {item['servico']} | 25/05/2026 às {item['horario'].strftime('%H:%M')}")
            else:
                print(f" -> [Ignorado] Horário {item['horario'].strftime('%H:%M')} já ocupado por '{conflito.nome_cliente}'")

        # Comita as alterações para persistir os registros no SQLite
        db.commit()

        print("="*50)
        print(f" SUCESSO: {agendamentos_criados} agendamentos inseridos com sucesso!")
        print("="*50 + "\n")

    except Exception as e:
        db.rollback()
        print(f"ERRO ao popular o banco de dados: {str(e)}")
    finally:
        db.close()

if __name__ == "__main__":
    popular_banco()
