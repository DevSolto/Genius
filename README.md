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

2) Instale as dependências
- Com npm:
  - `npm install`
- Com pnpm:
  - `pnpm install`

3) Inicie o app com o mock interno (opcional)
1. Garanta que o arquivo `.env.local` contenha a linha `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/mock`.
2. Execute `pnpm dev` para iniciar o servidor de desenvolvimento (porta padrão `3000`).
3. Acesse `http://localhost:3000` no navegador; o mock responderá em `http://localhost:3000/api/mock/*`.

> Caso prefira usar outro gerenciador de pacotes, substitua `pnpm dev` por `npm run dev` ou equivalente.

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

## Usuários seed do mock

| Papel      | Nome             | E-mail                              | Senha       |
|------------|------------------|-------------------------------------|-------------|
| Professora | Marina Souza     | `marina.professora@example.com`     | `professor` |
| Aluno      | Lucas Almeida    | `lucas.aluno@example.com`           | `aluno`     |

> Todas as senhas possuem pelo menos 8 caracteres para refletir a validação do mock (`professor`, `aluno`).

## Endpoints mock disponíveis

Todos os endpoints estão sob `http://localhost:3000/api/mock` quando o mock interno está habilitado.

| Método | Caminho                                               | Descrição                                                                                   | Regras de acesso |
|--------|-------------------------------------------------------|----------------------------------------------------------------------------------------------|------------------|
| `POST` | `/auth/login`                                         | Autentica usuário seed ou cadastrado, retornando `access_token`.                             | Público          |
| `POST` | `/auth/register/student`                              | Cadastra novo aluno com validação mínima de senha.                                           | Público          |
| `GET`  | `/modules`                                            | Lista módulos com contagem de perguntas.                                                     | Público          |
| `POST` | `/modules`                                            | Cria módulo vinculado ao professor autenticado.                                              | Requer token de professor |
| `GET`  | `/modules/:id`                                        | Busca módulo por ID com total de perguntas.                                                  | Público          |
| `DELETE` | `/modules/:id`                                      | Remove módulo e perguntas relacionadas.                                                      | Requer token de professor |
| `POST` | `/questions`                                          | Cria pergunta; a primeira alternativa enviada é marcada como correta no mock.               | Requer token de professor |
| `DELETE` | `/questions/:id`                                    | Exclui pergunta e respostas ligadas.                                                         | Requer token de professor |
| `POST` | `/student-answers/module/:moduleId`                   | Registra respostas do aluno para um módulo, substituindo envios anteriores.                  | Requer token (aluno ou professor) |
| `GET`  | `/student-answers/me`                                 | Lista respostas do aluno autenticado (com perguntas e alternativas).                         | Requer token     |
| `GET`  | `/student-answers/module/:moduleId/stats`             | Retorna acertos/erros por pergunta para o módulo informado.                                  | Requer token de professor |
| `GET`  | `/student-answers/admin/module/:moduleId/stats`       | Alias administrativo que delega para o endpoint de estatísticas anterior.                    | Requer token de professor |

## Roteiro manual sugerido

1. **Login como professora**
   1. Acesse `/login` e entre com `marina.professora@example.com` / `professor`.
   2. Confirme a presença do menu de ações para professores na página inicial.
2. **Criar módulo**
   1. Clique em “Criar módulo”, informe um título e confirme.
   2. Verifique se o novo módulo aparece na lista com contagem de perguntas igual a `0`.
3. **Adicionar pergunta ao módulo**
   1. Entre no módulo recém-criado, clique em “Adicionar pergunta”.
   2. Informe enunciado e alternativas (garantindo ao menos uma correta) e salve.
   3. Observe a listagem atualizada com badge de gabarito.
4. **Remover pergunta e módulo**
   1. Use o menu de contexto da pergunta para excluí-la; valide o toast e a remoção da lista.
   2. Retorne à home, abra o menu do módulo e selecione “Excluir módulo”; confirme.
5. **Login como aluno**
   1. Faça logout, acesse `/login` e entre com `lucas.aluno@example.com` / `aluno`.
   2. Verifique que botões de criação não são exibidos.
6. **Responder quiz**
   1. Escolha um módulo existente (ex.: “Simple Present Essentials”).
   2. Responda todas as perguntas e clique em “Enviar respostas”.
   3. Aguarde o redirecionamento para a página de revisão do módulo.
7. **Revisar respostas**
   1. Na revisão, confirme visualmente os acertos/erros e, se desejar, acesse “Minhas respostas”.
   2. No histórico, cheque se o envio recente aparece com data/hora e status de correção.
8. **Checar estatísticas como professora**
   1. Faça logout e login novamente como `marina.professora@example.com` / `professor`.
   2. Abra o módulo respondido pelo aluno e confirme a contagem de acertos/erros em cada pergunta.
   3. (Opcional) Consulte `student-answers/module/:moduleId/stats` via ferramentas como `curl` para validar os números crus.

## Notas

- O cookie `access_token` não é HttpOnly (adequado para MVP). Em produção, prefira cookies HttpOnly e rotas intermediárias server-side.
- O cadastro de professor foi removido da UI; a role de professor é inferida via claim no JWT (`isTeacher`).
