# Back-end: Sistema de Agendamento de Barbearia 🪒💈

Este repositório contém o back-end completo de um sistema de agendamentos para barbearia, desenvolvido em Python para um projeto acadêmico. A aplicação utiliza **FastAPI** para o servidor e rotas da API, **SQLite** como banco de dados relacional local e **SQLAlchemy** como ORM.

## 🛠️ Tecnologias Utilizadas

- **Linguagem:** Python 3.10+
- **Framework Web:** FastAPI (documentação interativa nativa via Swagger UI)
- **Banco de Dados:** SQLite (arquivo local `database.db` criado automaticamente)
- **ORM:** SQLAlchemy (mapeamento objeto-relacional e gerenciamento de transações)
- **Validação de Dados:** Pydantic (validação forte de tipos e formatos em tempo de execução)

---

## 🚀 Como Executar o Projeto

Siga os passos abaixo para preparar o ambiente virtual, instalar as dependências e iniciar o servidor de desenvolvimento local.

### 1. Criar o Ambiente Virtual (Recomendado)

No terminal, navegue até a pasta do projeto `agendamento_servico` e execute o comando correspondente ao seu sistema operacional:

**No Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**No Linux/macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
```

---

### 2. Instalar as Dependências

Com o ambiente virtual ativo, instale as bibliotecas necessárias listadas em `requirements.txt`:

```bash
pip install -r requirements.txt
```

---

### 3. Iniciar o Servidor FastAPI

Execute o comando a seguir para iniciar o servidor local com recarregamento automático (recarrega a API toda vez que você salvar o código):

```bash
uvicorn main:app --reload
```

Após rodar o comando, o servidor estará ativo em: **`http://127.0.0.1:8000`**
E um arquivo chamado **`database.db`** será gerado automaticamente na raiz do projeto contendo a tabela de agendamentos.

---

## 📖 Documentação Interativa (Swagger UI)

O FastAPI fornece uma documentação visual e interativa automática. Com o servidor rodando, abra o seu navegador de preferência e acesse:

👉 **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

Nesta página, você pode testar diretamente o envio de requisições POST e GET, visualizar schemas e validar retornos da API em tempo real!

---

## 📡 Endpoints da API

### 1. Criar um Agendamento
- **Método:** `POST`
- **Rota:** `/agendamentos`
- **Cabeçalho:** `Content-Type: application/json`
- **Corpo da Requisição (JSON):**
```json
{
  "nome_cliente": "Ruan Oliveira",
  "servico": "Corte de Cabelo e Barba",
  "data": "2026-05-25",
  "horario": "14:30"
}
```

#### 🛡️ Regra de Negócio Crucial:
Se você tentar enviar um novo agendamento com a **mesma data e o mesmo horário** de um agendamento já existente, a API bloqueará a criação e retornará um **erro HTTP 400 (Bad Request)**:
```json
{
  "detail": "Horário indisponível para esta data."
}
```

---

### 2. Listar Agendamentos
- **Método:** `GET`
- **Rota:** `/agendamentos`
- **Parâmetro Opcional (Query Parameter):** `data` (no formato `YYYY-MM-DD`)

- **Exemplo 1 - Listar tudo (sem filtros):**
  `GET http://127.0.0.1:8000/agendamentos`

- **Exemplo 2 - Listar apenas os agendamentos do dia 25/05/2026:**
  `GET http://127.0.0.1:8000/agendamentos?data=2026-05-25`

---

## 🌱 Povoando o Banco de Dados com Dados Fictícios (Seed)

Para facilitar os testes no seu front-end React, fornecemos um script chamado `seed.py` para popular o banco de dados `database.db` com 5 agendamentos fictícios distribuídos para o dia **25/05/2026**.

Com o ambiente virtual ativado, execute o seguinte comando no terminal:

```bash
python seed.py
```

Isso cadastrará automaticamente os seguintes horários de exemplo:
- **09:00** - Carlos Eduardo (Corte de Cabelo)
- **10:00** - Rodrigo Souza (Barba Completa)
- **11:30** - Gustavo Lima (Combo Cabelo e Barba)
- **14:00** - Marcelo Vieira (Corte de Cabelo)
- **16:00** - Thiago Santos (Acabamento)

O script possui verificação de conflitos inteligente e não inserirá duplicatas caso seja rodado mais de uma vez.

---

## 🧪 Testando via cURL (Exemplos no Terminal)

Se quiser testar os endpoints diretamente usando o terminal (com o servidor rodando), você pode utilizar os comandos cURL abaixo:

### Criar Agendamento (Sucesso):
```bash
curl -X 'POST' \
  'http://127.0.0.1:8000/agendamentos' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "nome_cliente": "Ruan Oliveira",
  "servico": "Corte de Cabelo",
  "data": "2026-05-25",
  "horario": "15:00"
}'
```

### Criar Agendamento Conflitante (Erro 400):
Execute o mesmo comando acima pela segunda vez. A API deve retornar:
```json
{"detail":"Horário indisponível para esta data."}
```

### Listar com Filtro de Data:
```bash
curl -X 'GET' 'http://127.0.0.1:8000/agendamentos?data=2026-05-25' -H 'accept: application/json'
```
