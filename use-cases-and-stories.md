# Documentação de Use Cases e Histórias

## Visão Geral

Aplicação de Quiz para turmas de Inglês. Usuários podem se registrar (aluno ou professor), professores gerenciam módulos e questões, e alunos respondem quizzes por módulo. Autenticação via JWT; rotas protegidas exigem Bearer Token.

## Papéis

- Aluno: registra, autentica, lista módulos, vê questões (sem gabarito), envia respostas, consulta suas respostas.
- Professor: registra, autentica, cria/edita/remove módulos e questões, consulta gabarito por módulo.

## Regras de Negócio

- Registro exige nome, e-mail único e senha mínima de 8 caracteres.
- Professores e alunos têm perfis distintos; `isTeacher` é inferido do papel (role `professor`).
- Listagem de questões para aluno não expõe quais opções são corretas.
- Gabarito completo somente para professor.
- Envio de respostas é realizado em lote por módulo.

## Histórias de Usuário

1) Autenticação
- Como usuário, quero fazer login com e-mail e senha para receber um token JWT e acessar rotas protegidas.
- Critérios de aceitação:
  - Dado credenciais válidas, retorna `{ access_token }` e status 200.
  - Dado credenciais inválidas, retorna 401 com mensagem adequada.

2) Registro de Aluno
- Como aluno, quero criar uma conta para acessar o sistema e responder quizzes.
- Critérios de aceitação:
  - Dado nome, e-mail (único) e senha válida, cria usuário com role `aluno`.
  - E-mail duplicado retorna 409 (conflito).

3) Registro de Professor
- Como professor, quero criar uma conta para administrar conteúdo (módulos e questões).
- Critérios de aceitação:
  - Dado nome, e-mail (único) e senha válida, cria usuário com role `professor`.

4) Gestão de Módulos (Professor)
- Como professor, quero criar, atualizar, listar e remover módulos para organizar quizzes por tema.
- Critérios de aceitação:
  - Somente usuário com role `professor` acessa criação/edição/remoção.
  - Listagem é pública para usuários autenticados.

5) Gestão de Questões (Professor)
- Como professor, quero cadastrar questões com opções de resposta e marcar a correta.
- Critérios de aceitação:
  - Cada questão pertence a um módulo.
  - Deve haver uma ou mais opções, e ao menos uma correta.
  - Atualizações e remoções somente por professor.

6) Visualização de Questões (Aluno)
- Como aluno, quero ver as questões de um módulo para responder ao quiz.
- Critérios de aceitação:
  - Não exibir `isCorrect` para o aluno.
  - Paginação por `page` e `limit`.

7) Envio das Respostas (Aluno)
- Como aluno, quero enviar minhas respostas de um módulo para serem registradas.
- Critérios de aceitação:
  - Envio em lote (array de `{ questionId, optionId }`).
  - Associa as respostas ao usuário autenticado.

8) Consultar Minhas Respostas (Aluno)
- Como aluno, quero consultar minhas respostas enviadas para acompanhar meu progresso.
- Critérios de aceitação:
  - Retorna respostas associadas ao `req.user`.

9) Consultar Gabarito (Professor)
- Como professor, quero ver o gabarito de um módulo para auditoria/correção.
- Critérios de aceitação:
  - Exibe quais opções são corretas.

## Casos de Uso e Fluxos

UC-01: Login
- Ator: Usuário (Aluno/Professor)
- Fluxo principal:
  1. Envia e-mail e senha.
  2. Sistema valida credenciais e retorna JWT.
- Fluxos alternativos:
  - Credenciais inválidas → 401.

UC-02: Registrar Aluno
- Ator: Visitante
- Fluxo principal: Envia nome, e-mail, senha → cria aluno.
- Alternativo: E-mail em uso → 409.

UC-03: Registrar Professor
- Ator: Visitante (hoje público)
- Fluxo principal: Envia nome, e-mail, senha → cria professor.

UC-04: CRUD de Módulos (Professor)
- Ator: Professor (JWT)
- Fluxo principal: Criar/Editar/Remover módulos com título; Listar módulos.
- Regras: Somente professor pode criar/editar/remover.

UC-05: CRUD de Questões (Professor)
- Ator: Professor (JWT)
- Fluxo principal: Criar questão (texto, módulo, opções com `isCorrect`), atualizar e remover.
- Regras: Ao menos uma opção correta; pertence a um módulo.

UC-06: Listar Questões do Módulo (Aluno)
- Ator: Aluno (JWT)
- Fluxo principal: Informa `moduleId`, recebe questões paginadas sem gabarito.

UC-07: Enviar Respostas do Módulo (Aluno)
- Ator: Aluno (JWT)
- Fluxo principal: Envia array `{ questionId, optionId }` para o `moduleId`.

UC-08: Minhas Respostas (Aluno)
- Ator: Aluno (JWT)
- Fluxo principal: Consulta respostas associadas ao próprio usuário.

UC-09: Gabarito por Módulo (Professor)
- Ator: Professor (JWT)
- Fluxo principal: Consulta questões com indicação de `isCorrect`.

## Mapeamento para Endpoints

- Autenticação
  - POST `/auth/login` → UC-01
  - POST `/auth/register/student` → UC-02
  - POST `/auth/register/admin/professor/create` → UC-03

- Módulos
  - POST `/modules` (professor) → UC-04 (criar)
  - PATCH `/modules/:id` (professor) → UC-04 (editar)
  - DELETE `/modules/:id` (professor) → UC-04 (remover)
  - GET `/modules` → UC-04 (listar)
  - GET `/modules/:id` → UC-04 (detalhe)

- Questões
  - POST `/questions` (professor) → UC-05 (criar)
  - PUT `/questions/:id` (professor) → UC-05 (atualizar)
  - DELETE `/questions/:id` (professor) → UC-05 (remover)
  - GET `/questions/module/:moduleId` (aluno) → UC-06
  - GET `/questions/module/:moduleId/gabarito` (professor) → UC-09
  - GET `/questions/:id` → detalhe de questão

- Respostas do Aluno
  - POST `/student-answers/module/:moduleId` (aluno) → UC-07
  - GET `/student-answers/me` (aluno) → UC-08

## Exemplos de Payloads

- Login
```json
POST /auth/login
{
  "email": "alice@example.com",
  "password": "senhaSegura123"
}
```

- Registrar Aluno
```json
POST /auth/register/student
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "senhaSegura123"
}
```

- Criar Módulo (Professor)
```json
POST /modules
{
  "title": "Simple Present"
}
```

- Criar Questão (Professor)
```json
POST /questions
{
  "text": "Choose the correct sentence",
  "moduleId": 1,
  "options": [
    { "text": "He go to school.", "isCorrect": false },
    { "text": "He goes to school.", "isCorrect": true }
  ]
}
```

- Listar Questões do Módulo (Aluno)
```
GET /questions/module/1?page=1&limit=3
Authorization: Bearer <JWT>
```

- Enviar Respostas (Aluno)
```json
POST /student-answers/module/1
Authorization: Bearer <JWT>
[
  { "questionId": "<uuid-q1>", "optionId": "<uuid-o1>" },
  { "questionId": "<uuid-q2>", "optionId": "<uuid-o3>" }
]

