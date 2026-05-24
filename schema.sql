-- ==============================================================================
-- SCHEMA DO BANCO DE DADOS - SISTEMA DE AGENDAMENTO (SQLITE)
-- ==============================================================================
-- Este arquivo descreve a estrutura física (DDL) da tabela 'agendamentos'
-- gerada automaticamente pelo SQLAlchemy no arquivo database.db.
-- Útil para fins acadêmicos, documentação e importações manuais.

CREATE TABLE IF NOT EXISTS agendamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_cliente VARCHAR(100) NOT NULL,
    servico VARCHAR(100) NOT NULL,
    data DATE NOT NULL,
    horario TIME NOT NULL
);

-- Índices recomendados para acelerar a busca e validação de conflitos
-- (Buscas que filtram por data e horário combinados)
CREATE INDEX IF NOT EXISTS idx_agendamentos_data_horario 
ON agendamentos (data, horario);

-- Índice opcional para buscas filtradas apenas por dia específico
CREATE INDEX IF NOT EXISTS idx_agendamentos_data 
ON agendamentos (data);
