# 👻 GHAST Studio — Sistema de Agendamento Premium 🪒💈

O **Ghast Studio** é um sistema completo e de alta performance de agendamentos online para barbearias e estúdios de beleza. O projeto é composto por uma API robusta e veloz em **FastAPI (Python)** no back-end e uma interface web minimalista, responsiva e de altíssimo luxo desenvolvida em **React (Vite + Tailwind CSS)** no front-end.

Toda a plataforma adota uma identidade visual monocromática (preto, cinzas e branco) com foco em tipografia moderna, profundidade tridimensional e ausência de contornos ásperos, entregando uma experiência de usuário premium tanto no modo claro quanto no modo escuro.


---

## 🌟 Diferenciais e Funcionalidades Visuais

### 1. Navegação Lateral Moderna (Sidebar Navigation)
* **Design Focado:** Eliminamos cabeçalhos horizontais volumosos em favor de uma **Sidebar Vertical** fixa (`w-64`) elegante.
* **Tudo em um só lugar:** O logotipo oficial, abas de navegação principal (Agendamentos, Barbeiros, Serviços), informações do usuário autenticado, alternador de temas e botão de logout estão integrados de forma limpa.
* **Gaveta Responsiva Mobile:** Em dispositivos móveis, a barra se recolhe automaticamente e pode ser acessada por meio de um menu de gaveta (*drawer*) fluido com efeito de desfoque de fundo (*backdrop-blur*).

### 2. Sistema Monocromático de Light & Dark Theme
* **Tema Escuro Profundo:** Baseado em tons de preto puro (`#000000`) e cinzas carvão (`#18181b`), simulando painéis digitais de luxo.
* **Tema Claro Premium:** Construído com branco-neve, cinzas acetinados e off-white (`bg-zinc-50`), garantindo legibilidade e elegância sob luz natural.
* **Seletor Sun/Moon Inteligente:** Um botão interativo com ícones reativos permite a troca de tema instantaneamente com persistência no `localStorage`.
* **Favicon SVG Adaptativo:** O logo do estúdio na aba do navegador muda automaticamente de cor (branco ou cinza-escuro) dependendo do tema do sistema operacional/navegador do usuário.

### 3. Remoção Completa de Bordas (Border-free Glassmorphism)
* Redesenhamos cartões de KPIs, modais, tabelas e formulários para remover bordas brancas e cinzas marcantes. A separação dos componentes agora ocorre de forma orgânica através de sombras sofisticadas, profundidade de fundo e contrastes harmônicos.

### 4. Gestão Completa de Barbearia (Admin & Client)
* **Fila de Atendimento:** Painel interativo para visualizar agendamentos por data, atualizar status e remover marcações.
* **Formulário Dinâmico:** Agendamento rápido de clientes com validação inteligente contra conflitos de horários ocupados.
* **CRUD de Barbeiros:** Cadastro, edição e visualização da equipe de profissionais da casa.
* **CRUD de Serviços:** Configuração do catálogo de serviços oferecidos com nome, preços e especificações.

---

## 🛠️ Tecnologias Utilizadas

### Back-end (Python)
* **FastAPI:** Framework web assíncrono de alto desempenho.
* **SQLAlchemy:** ORM potente para mapeamento relacional e transações seguras.
* **MySQL:** Banco de dados relacional (gerenciável via SQL Workbench).
* **Pydantic:** Validação robusta de payloads de requisição e tipos de dados.
* **Uvicorn:** Servidor ASGI para produção e desenvolvimento.

### Front-end (React)
* **React 18 & Vite:** Tooling ultra-rápido para desenvolvimento moderno de aplicações Single Page.
* **Tailwind CSS:** Framework utilitário para estilização e design system premium adaptativo.
* **SVG de Alta Fidelidade:** Integração nativa do logotipo do fantasma do **Ghast Studio** com renderização vetorial cristalina.

---

# 🗃️ Documentação FIGMA (Métodos ágeis)

LINK DOCUMENTAÇÂO FIGMA: https://www.figma.com/proto/PX6Y6V0qNwkXcOBg9WOrrg/Ghast?node-id=3-12&viewport=266%2C395%2C0.16&t=IDFSb09jXlWvBj1N-1&scaling=contain&content-scaling=fixed&page-id=0%3A1

---

# 🗃️ Documentação MIRO (Métodos ágeis)

LINK DOCUMENTAÇÂO MIRO: https://miro.com/welcomeonboard/QXZ4cG45OXZjSjZBbGJlZUhPandNMEhrVkpvNEZaWUc5ZmcvWXB6S3dPMGdmWkFjQ29RYS9jOEZGbVlDNDh3ZW51MHBYQnpZQ09uWTVpRVBKWUNHOFp3Q3VuSVppc2Y0SzNLUm9VdVI3NGNKdndjNEJHMHpGeVdTdUlMU1hQUzVQdGo1ZEV3bUdPQWRZUHQzSGl6V2NBPT0hdjE=?share_link_id=341634507381

---

## ⚙️ Configuração e Execução do Sistema

Siga o passo a passo para rodar tanto o servidor de banco de dados quanto as aplicações back-end e front-end na sua máquina local:

### 1. Banco de Dados MySQL
A conexão está configurada no arquivo `main.py` com as credenciais padrão do MySQL local:
* **Host:** `localhost`
* **Porta:** `3306`
* **Usuário:** `root`
* **Senha:** `1!Acesso#9` (codificada na string de conexão como `1!Acesso%239` devido ao caractere `#`)
* **Base de Dados:** `agendamento_barbearia`

**Passo a passo no MySQL Workbench:**
1. Abra o **MySQL Workbench** e conecte-se à sua instância local.
2. Acesse **File -> Open SQL Script...** e abra o arquivo `schema.sql` (localizado na raiz deste repositório).
3. Pressione `Ctrl + Shift + Enter` ou clique no botão do **raio** para executar o script. Isso criará o banco e as tabelas necessárias de forma limpa.

---

### 2. Executando o Back-end (FastAPI)
Abra uma janela de terminal na raiz do projeto e siga as instruções:

1. **Instale as dependências exigidas:**
   ```bash
   pip install -r requirements.txt
   ```
2. **Inicie o servidor local:**
   ```bash
   python main.py
   ```
   * O servidor FastAPI estará ativo em: **`http://127.0.0.1:8000`**
   * Acesse a documentação visual interativa (Swagger UI) para testar os endpoints em: **`http://127.0.0.1:8000/docs`**

---

### 3. Executando o Front-end (React + Vite)
Abra outra janela de terminal na pasta `/frontend` e siga as instruções:

1. **Instale as dependências do Node.js:**
   ```bash
   npm install
   ```
2. **Inicie o servidor de desenvolvimento Vite:**
   ```bash
   npm run dev
   ```
   * O front-end abrirá automaticamente ou poderá ser acessado em: **`http://localhost:5173`**
   * Para compilar o pacote estático otimizado de produção, execute: `npm run build`

---

## 📡 Endpoints Principais da API

* **`POST /registrar`:** Cria uma nova conta administrativa.
* **`POST /login`:** Autentica e inicia uma sessão administrativa segura.
* **`GET /agendamentos?data=YYYY-MM-DD`:** Retorna todos os agendamentos cadastrados para o dia escolhido.
* **`POST /agendamentos`:** Cadastra um novo agendamento na fila.
* **`PUT /agendamentos/{id}`:** Modifica dados de uma reserva existente por ID.
* **`DELETE /agendamentos/{id}`:** Cancela um agendamento.
* **`GET /barbeiros` & `POST /barbeiros`:** Gerencia a equipe de barbeiros do estúdio.
* **`GET /servicos` & `POST /servicos`:** Gerencia o cardápio de serviços oferecidos.

---

## 👥 Créditos e Autores
Sistema desenhado e desenvolvido como projeto acadêmico de alta fidelidade para automação de barbearias e salões de beleza de alto padrão.
