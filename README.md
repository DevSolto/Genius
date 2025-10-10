# Genius – Quiz de Inglês (Frontend)

Aplicação web para prática de inglês por módulos. Professores administram módulos e perguntas; alunos respondem quizzes e revisam suas respostas. Integra com uma API própria (OpenAPI em `docs-json.json`) e usa JWT em cookie para autenticação.

## Propósito

- Centralizar módulos de estudo e quizzes para turmas de inglês.
- Dar autonomia ao professor para criar/remover módulos e perguntas.
- Permitir que alunos joguem, enviem respostas e revisem o que acertaram/erraram.

## Funcionalidades

- Autenticação: login e cadastro de aluno (cadastro de professor não disponível na UI).
- Módulos: listar módulos; professor cria e remove módulos pela interface.
- Perguntas: professor cria e exclui perguntas; visualização com gabarito para professor.
- Estatísticas: professor vê contagem de acertos/erros por pergunta no módulo.
- Quiz do aluno: seleção de alternativas, envio ao final e redirecionamento para revisão.
- Minhas respostas: páginas para revisar respostas por módulo e geral.

## Tecnologias

- Next.js 14 (App Router) e React 18
- TypeScript, Tailwind CSS
- Radix UI (Dialog, Menubar), Lucide Icons
- React Hook Form + Zod (forms e validação)
- Sonner (toasts)

## Como rodar

1) Configure o ambiente
- Copie `.env.example` para `.env.local` e ajuste:
  - `NEXT_PUBLIC_API_BASE_URL` (ex.: `http://localhost:3333` ou URL de produção). Para ativar o backend mock interno, use `http://localhost:3000/api/mock`.

2) Instale e rode
- Com npm:
  - `npm install`
  - `npm run dev`
- Com pnpm:
  - `pnpm install`
  - `pnpm dev`

Acesse `http://localhost:3000`.

## Fluxos e telas

- Home (`/`): grid de módulos com criação (professor) e navegação inteligente para revisão do aluno.
- Módulo (`/modules/[id]`):
  - Professor: lista com gabarito, criação/remoção de perguntas e badges de acertos/erros por pergunta.
  - Aluno: joga o quiz e envia respostas; se já respondeu, acessa a revisão.
- Minhas respostas (`/student-answers/me`): lista de respostas do aluno.
- Respostas por módulo (`/student-answers/module/[moduleId]`): revisão detalhada.
- Autenticação (`/login`, `/register`): login e cadastro de aluno.

## Integração com a API

- Variável `NEXT_PUBLIC_API_BASE_URL` define a base.
- Endpoints utilizados (exemplos):
  - `POST /auth/login`, `POST /auth/register/student`
  - `GET /modules`, `POST /modules`, `DELETE /modules/:id`
  - `GET /questions/module/:moduleId` e `/gabarito` (professor)
  - `POST /questions`, `DELETE /questions/:id`
  - `POST /student-answers/module/:moduleId`, `GET /student-answers/me`
  - Endpoint de estatísticas por pergunta pode variar; o frontend tenta opções comuns (ver `app/modules/[id]/page.tsx`).

### Fallback de API mock interna

- Quando `NEXT_PUBLIC_API_BASE_URL` aponta para `http://localhost:3000/api/mock`, o frontend usa um backend mock servido pelo próprio Next.js. Isso permite explorar a UI sem depender da API oficial.
- Como ativar:
  1. Defina `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/mock` no `.env.local` (ou `.env`).
  2. Rode `pnpm dev` (ou `npm run dev`). O mock responde pelas rotas `http://localhost:3000/api/mock/*`.
- Limitações conhecidas:
  - Conteúdo e autenticação são simulados; não há persistência real nem integração com banco de dados.
  - O comportamento pode divergir da API oficial (status e payloads simplificados). Use apenas para prototipagem/local.

## Estrutura do projeto

- `app/page.tsx`: Home com grid de módulos.
- `app/modules/[id]/page.tsx`: Página do módulo (aluno/professor, gabarito e estatísticas).
- `app/student-answers/*`: Páginas de revisão de respostas.
- `app/login` e `app/register`: Autenticação.
- `components/*`: UI de quiz, diálogos (adicionar/remover), menu, etc.
- `lib/api.ts`: utilitários de base da API.
- `docs-json.json`: OpenAPI da API alvo.

## Notas

- O cookie `access_token` não é HttpOnly (adequado para MVP). Em produção, prefira cookies HttpOnly e rotas intermediárias server-side.
- O cadastro de professor foi removido da UI; a role de professor é inferida via claim no JWT (`isTeacher`).
