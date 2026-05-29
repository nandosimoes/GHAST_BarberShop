-- ==============================================================================
-- SCHEMA DO BANCO DE DADOS - SISTEMA DE AGENDAMENTO (MYSQL / SQL WORKBENCH)
-- ==============================================================================
-- Este arquivo descreve a estrutura física (DDL) completa do banco de dados.
-- Pode ser executado diretamente no MySQL Workbench para criar a base e as tabelas.

-- 1. Criação do Banco de Dados
CREATE DATABASE IF NOT EXISTS agendamento_barbearia 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Seleção do Banco de Dados para uso
USE agendamento_barbearia;

-- 3. Tabela para gerenciar os tipos de serviços disponíveis
CREATE TABLE IF NOT EXISTS servicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) UNIQUE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabela para gerenciar os barbeiros cadastrados
CREATE TABLE IF NOT EXISTS barbeiros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) UNIQUE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabela para gerenciar os agendamentos realizados
CREATE TABLE IF NOT EXISTS agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_cliente VARCHAR(100) NOT NULL,
    servico VARCHAR(100) NOT NULL,
    barbeiro VARCHAR(100) NOT NULL DEFAULT 'Qualquer Barbeiro',
    data DATE NOT NULL,
    horario TIME NOT NULL,
    
    -- Índices para otimização de busca e validações de conflitos de horários
    INDEX idx_agendamentos_data_horario (data, horario),
    INDEX idx_agendamentos_data (data)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabela para gerenciar os usuários cadastrados (Autenticação simples)
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(256) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
