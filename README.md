# UtiliStore — Módulo Clientes

## Sobre o projeto

O UtiliStore é um projeto acadêmico de marketplace. Este módulo é responsável pelo cadastro, autenticação e gerenciamento de contas de clientes, integrando o frontend a uma API REST conectada ao banco de dados MySQL.

## Tecnologias utilizadas

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express
- MySQL
- mysql2
- JWT (JSON Web Token)
- bcryptjs
- dotenv
- CORS

## Funcionalidades

- Cadastro de clientes.
- Login utilizando e-mail ou telefone.
- Autenticação por token JWT.
- Consulta dos dados do cliente autenticado.
- Atualização de nome, e-mail e telefone.
- Edição da biografia do perfil.
- Alteração de senha mediante confirmação da senha atual.
- Exclusão da própria conta mediante confirmação de senha.
- Validação de CPF, e-mail, telefone e senha.
- Verificação de duplicidade de informações.
- Proteção das rotas privadas.

O cadastro de vendedores e as funcionalidades administrativas não fazem parte do escopo atual. Produtos, pedidos e carrinho possuem caráter demonstrativo.

## Instalação e configuração

### 1. Pré-requisitos

Antes de iniciar, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/)
- [MySQL Workbench](https://dev.mysql.com/downloads/workbench/) (recomendado).
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/) (recomendado).
- Extensão Live Server para o Visual Studio Code.

O [Postman](https://www.postman.com/downloads/) também pode ser utilizado para realizar testes diretamente na API.

### 2. Clonagem do repositório

Clone o repositório utilizando o terminal:

```bash
git clone -b api-login-integrada https://github.com/NelmarBarrosMalko/utilistore.git
```

Entre na pasta do projeto:

```bash
cd utilistore
```

### 3. Instalação das dependências

Entre na pasta do backend:

```bash
cd api-clientes
```

Execute:

```bash
npm install
```

Esse comando instalará todas as dependências necessárias para executar a API, conforme definido no arquivo `package.json`.

A pasta `node_modules` será criada automaticamente e não é disponibilizada no repositório.

### 4. Configuração das variáveis de ambiente

Na pasta `api-clientes`, crie um arquivo chamado `.env`, utilizando o arquivo `.env.example` como modelo.

Exemplo de configuração para execução local:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_mysql
DB_NAME=utilistore
DB_PORT=3306

DB_SSL=false
DB_SSL_CA=

JWT_SECRET=sua_chave_secreta
JWT_EXPIRES_IN=2h

PORT=3000

FRONTEND_URL=http://localhost:5500
```

Descrição das variáveis:

| Variável | Descrição |
|---|---|
| `DB_HOST` | Endereço do servidor MySQL. |
| `DB_USER` | Usuário utilizado para acessar o MySQL. |
| `DB_PASSWORD` | Senha do usuário MySQL. |
| `DB_NAME` | Nome do banco de dados. |
| `DB_PORT` | Porta de conexão com o MySQL. |
| `DB_SSL` | Habilita ou desabilita a conexão SSL/TLS. |
| `DB_SSL_CA` | Certificado CA utilizado na validação TLS, quando necessário. |
| `JWT_SECRET` | Chave secreta utilizada para assinar e validar tokens JWT. |
| `JWT_EXPIRES_IN` | Tempo de validade dos tokens. |
| `PORT` | Porta de execução da API. |
| `FRONTEND_URL` | Origem do frontend permitida pela configuração de CORS. |

Adapte os valores conforme as configurações do seu ambiente.

Para gerar uma chave JWT forte, execute:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copie o resultado e utilize-o como valor de `JWT_SECRET`.

**Importante:**

- O arquivo `.env` contém informações privadas e não deve ser enviado ao GitHub.
- O arquivo `.env.example` deve conter apenas valores ilustrativos.
- A senha do MySQL e a chave JWT são informações independentes.
- Para execução local, o SSL pode permanecer desabilitado. Em conexões remotas, recomenda-se utilizar TLS com validação do certificado.

### 5. Configuração do banco de dados

Inicie o servidor MySQL e abra o MySQL Workbench.

Localize o seguinte arquivo no projeto:

```text
api-clientes/src/database/schema.sql
```

No MySQL Workbench:

1. Abra sua conexão local com o MySQL.
2. Selecione `File > Open SQL Script`.
3. Abra o arquivo `schema.sql`.
4. Execute o script completo.
5. Atualize o painel de schemas.

O script é responsável pela criação do banco `utilistore` e da estrutura necessária para o módulo de clientes.

Para verificar a estrutura criada, execute:

```sql
USE utilistore;

SHOW TABLES;

DESCRIBE clientes;
```

**Atenção ao utilizar bancos existentes:**

- Não execute a migration antiga.
- O script atualizado adiciona o CPF caso esteja ausente e preserva colunas e registros existentes.
- O script não converte automaticamente tipos de dados nem corrige índices antigos.
- Colunas antigas obrigatórias sem valores padrão podem exigir adaptações.
- Faça backup antes de realizar alterações manuais em bancos existentes.

Recomenda-se utilizar um banco novo para testar a estrutura limpa do projeto.

### 6. Inicialização da API

Após concluir as configurações, entre na pasta `api-clientes` e execute:

```bash
npm start
```

Alternativamente, execute:

```bash
node server.js
```

Por padrão, a API estará disponível em:

```text
http://localhost:3000
```

Para verificar se o servidor está funcionando, acesse esse endereço pelo navegador.

O retorno esperado é:

```json
{
    "message": "API do Marketplace funcionando!"
}
```

Esse retorno confirma que o servidor Express está em execução. Para verificar a comunicação com o MySQL, realize uma operação de cadastro ou autenticação.

### 7. Inicialização do frontend

Com a API em execução:

1. Abra o projeto no Visual Studio Code.
2. Localize o arquivo `utilistore/index.html`.
3. Clique com o botão direito sobre o arquivo.
4. Selecione `Open with Live Server`.
5. Confira o endereço aberto no navegador.

O endereço do frontend deve corresponder à origem configurada na variável `FRONTEND_URL` do arquivo `.env`.

Exemplo:

```env
FRONTEND_URL=http://127.0.0.1:5500
```

Caso o Live Server utilize outra porta ou endereço, atualize a variável e reinicie a API.

Certifique-se também de que as requisições JavaScript do frontend apontem para o endereço correto da API local.

### 8. Utilização do sistema

Após iniciar o frontend e o backend:

1. Acesse a página de cadastro.
2. Cadastre um cliente utilizando dados fictícios.
3. Realize o login com e-mail ou telefone.
4. Acesse o dashboard.
5. Utilize as opções de Perfil ou Configurações para gerenciar a conta.

Não é necessário inserir clientes manualmente no banco para utilizar o sistema, pois o cadastro está integrado à API.

## Rotas da API

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/` | Verifica o funcionamento da API. | Não |
| POST | `/api/clientes` | Cadastra um cliente. | Não |
| POST | `/api/auth/login` | Autentica um cliente. | Não |
| GET | `/api/auth/me` | Consulta os dados do cliente autenticado. | JWT |
| PUT | `/api/clientes/me` | Atualiza os dados do perfil. | JWT |
| PUT | `/api/clientes/me/senha` | Altera a senha da conta. | JWT |
| DELETE | `/api/clientes/me` | Exclui a própria conta. | JWT |

### Parâmetros das requisições

| Operação | Campos |
|---|---|
| Cadastro | `nome`, `cpf`, `email`, `telefone`, `senha` |
| Login | `login` (e-mail ou telefone), `senha` |
| Atualização do perfil | `nome`, `email`, `telefone`, `biografia` (opcional) |
| Alteração de senha | `senhaAtual`, `novaSenha` |
| Exclusão da conta | `senha` |

### Autenticação

As rotas privadas exigem um token JWT válido no cabeçalho `Authorization`, utilizando o seguinte formato:

```text
Authorization: Bearer TOKEN
```

O token é retornado pela API após a realização de um login válido.

### Códigos de resposta HTTP

| Código | Descrição |
|---|---|
| 200 OK | Operação realizada com sucesso. |
| 201 Created | Cliente cadastrado com sucesso. |
| 204 No Content | Senha alterada ou conta excluída com sucesso. |
| 400 Bad Request | Dados inválidos ou incompletos. |
| 401 Unauthorized | Credenciais ou token inválidos, ausentes ou expirados. |
| 404 Not Found | Recurso não encontrado. |
| 409 Conflict | Conflito de dados ou duplicidade. |
| 500 Internal Server Error | Erro interno do servidor. |

## Segurança e regras de negócio

- O ID do cliente autenticado é obtido exclusivamente pelo token JWT.
- O cliente pode consultar, atualizar e excluir apenas a própria conta.
- O CPF não pode ser alterado após o cadastro.
- A biografia é opcional e possui limite de 200 caracteres.
- As senhas são armazenadas como hashes gerados pelo bcrypt.
- Novas senhas devem possuir pelo menos oito caracteres, incluindo letras e números, respeitando o limite de 72 bytes.
- A alteração de senha exige a confirmação da senha atual.
- A exclusão da conta exige a confirmação da senha.
- O cadastro verifica a duplicidade de CPF, e-mail e telefone.
- O módulo aceita apenas contas de clientes.
- Não existem rotas administrativas neste módulo.

Os tokens já emitidos expiram conforme a variável `JWT_EXPIRES_IN`. A alteração da senha não revoga automaticamente os tokens emitidos anteriormente.

## Testes manuais sugeridos

### Cadastro

- Cadastro com dados válidos.
- Cadastro com campos obrigatórios ausentes.
- Cadastro com CPF inválido.
- Cadastro com CPF, e-mail ou telefone duplicado.
- Tentativa de cadastro como vendedor.

### Autenticação

- Login utilizando e-mail.
- Login utilizando telefone.
- Login com senha incorreta.
- Login com cliente inexistente.
- Consulta do perfil sem token.
- Consulta com token inválido ou expirado.

### Gerenciamento do perfil

- Consulta dos dados do cliente autenticado.
- Atualização de nome, e-mail e telefone.
- Atualização da biografia.
- Biografia acima de 200 caracteres.
- Tentativa de alteração do CPF.
- Tentativa de atualização utilizando o ID de outro cliente no corpo da requisição.

### Alteração de senha

- Alteração com senha atual incorreta.
- Alteração com nova senha inválida.
- Alteração com dados válidos.
- Login utilizando a senha antiga.
- Login utilizando a nova senha.

### Exclusão da conta

- Exclusão com senha incorreta.
- Exclusão sem confirmação de senha.
- Exclusão com senha correta.
- Tentativa de login após a exclusão.
- Tentativa de consulta do perfil após a exclusão.

Utilize exclusivamente dados fictícios em um banco destinado aos testes.

## Validação do projeto

O backend passou por verificações de sintaxe JavaScript utilizando `node --check`.

Também foram realizados testes manuais da API em ambiente remoto, incluindo comunicação com o MySQL, cadastro, autenticação, geração e validação de tokens JWT, atualização do perfil, edição da biografia e exclusão de conta.

A validação integral dos cenários de segurança e da integração pelo navegador deve ser realizada conforme o ambiente utilizado.

## Solução de problemas

| Problema | Possível solução |
|---|---|
| `Cannot find module` | Execute `npm install` dentro de `api-clientes`. |
| `ECONNREFUSED` | Verifique se o MySQL está em execução e se a porta está correta. |
| `Access denied for user` | Confira o usuário e a senha do MySQL no `.env`. |
| `Unknown database` | Execute o arquivo `schema.sql`. |
| `EADDRINUSE` | Verifique se a porta da API já está sendo utilizada. |
| Erro de CORS | Confira a variável `FRONTEND_URL` e reinicie a API. |
| Erro na geração do JWT | Verifique se `JWT_SECRET` está configurado. |
| `401 Unauthorized` | Confira as credenciais ou o token JWT utilizado. |
| `404 Not Found` | Confira a URL e o método HTTP da requisição. |

## Observações

- Esta branch é destinada ao desenvolvimento e à execução local do UtiliStore.
- As configurações específicas de hospedagem devem ser mantidas separadamente.
- A pasta `node_modules` deve ser gerada localmente.
- Credenciais, chaves secretas e arquivos `.env` não devem ser publicados no repositório.
- O projeto possui finalidade acadêmica e encontra-se em desenvolvimento.
