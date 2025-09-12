# Quiz de Inglês (Frontend)

Frontend em Next.js para um app de quiz (alunos e professores) integrado a uma API própria. O app usa JWT em cookie para autenticação e consome endpoints REST documentados em `docs-json.json`.

## Como rodar

1. Copie `.env.example` para `.env.local` e ajuste:
   - `NEXT_PUBLIC_API_BASE_URL`: URL base da sua API (ex.: `http://localhost:3333`).
2. Instale dependências e rode o servidor de desenvolvimento:

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Fluxos principais

- Autenticação: `/login` e `/register` consomem `POST /auth/login` e `POST /auth/register/...`. O token JWT vai para o cookie `access_token` (não‑HttpOnly, uso apenas demo) e o `middleware.ts` protege rotas privadas.
- Módulos (Home `/`): lista módulos via `GET /modules`; professor pode criar módulos (UI) e ver contagem de perguntas.
- Perguntas do módulo: página `/modules/[id]`.
  - Professor: vê perguntas com gabarito, cria e exclui perguntas (`POST /questions`, `DELETE /questions/:id`).
  - Aluno: joga o quiz com feedback; ao concluir, envia respostas para `POST /student-answers/module/:moduleId`.
- Respostas do aluno: `/student-answers/me` e `/student-answers/module/[moduleId]` (consulta gabarito quando permitido ou faz fallback para lista sem gabarito).

## Estrutura

- `app/page.tsx`: Home com grid de módulos.
- `app/modules/[id]/page.tsx`: Página do módulo (professor/aluno).
- `app/student-answers/*`: Páginas para visualizar respostas.
- `components/*`: UI de perguntas, diálogos de adicionar/remoção, player do quiz, grid de módulos e menu do usuário.
- `lib/api.ts`: Utilitários para base da API.
- `docs-json.json`: Esquema OpenAPI da API alvo.

## Observações

- Defina `NEXT_PUBLIC_API_BASE_URL` no ambiente (dev e produção). O app não usa mais Open Trivia DB nem a rota `/api/quiz` interna.
- O cookie de token não é HttpOnly (adequado para MVP). Para produção, prefira fluxo com cookie HttpOnly + rotas server‑side intermediárias.

## Ideias pós‑MVP

- Edição de pergunta/módulo; painel de desempenho (professor).
- Melhorias de acessibilidade e estados de carregamento.
