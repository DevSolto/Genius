# Quiz de Inglês (Frontend)

Um frontend simples em Next.js para um app de quiz, pensado para a disciplina de inglês. Por padrão consome a API pública Open Trivia DB, mas você pode apontar para uma API externa própria via variável de ambiente.

## Como rodar

1. Copie `.env.example` para `.env.local` e ajuste se quiser usar uma API própria:
   - `QUIZ_API_URL` (opcional): URL base que retorne perguntas. Se não definido, usa Open Trivia DB.
2. Instale dependências e rode o dev server:

```bash
npm install
npm run dev
```

Acesse em `http://localhost:3000`.

## Endpoints

- `GET /api/quiz?amount=10&difficulty=easy&category=17&type=multiple`
  - Por padrão faz proxy para `https://opentdb.com/api.php`.
  - Se `QUIZ_API_URL` estiver definido, repassa os mesmos parâmetros para sua API.
  - Se a sua API já devolver `{ questions: QuizQuestion[] }`, o app usará diretamente. Caso contrário, tenta mapear como se fosse o formato do Open Trivia DB.

## Estrutura

- `app/page.tsx`: Tela principal do quiz (seletor de parâmetros, perguntas, pontuação).
- `app/api/quiz/route.ts`: Rota server-side que busca as perguntas na API externa/OpenTDB.
- `components/QuestionCard.tsx`: Cartão de pergunta com UI das alternativas.
- `lib/quiz.ts`: Tipos e utilitários (shuffle e decode de HTML entities).
- `app/globals.css`: Estilos globais simples.

## Notas

- O UI decodifica entidades HTML da OpenTDB para exibir corretamente acentos e símbolos.
- Evitamos CORS no browser usando a rota `/api/quiz` no servidor Next.
- Você pode iniciar com configurações padrão (qualquer dificuldade/categoria) e ajustar na UI.

## Próximos passos (ideias)

- Adicionar tela de resultados com resumo das perguntas certas/erradas.
- Suporte a categorias nomeadas (listar e escolher pelo nome ao invés do ID).
- Persistir progresso/pontuação no `localStorage`.
- Internacionalização da UI (pt-BR/en-US).
