export const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "Genius Mock API",
    description:
      "Documentação Swagger das rotas mock utilizadas pela aplicação Genius para desenvolvimento e testes.",
    version: "1.0.0",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Servidor local",
    },
  ],
  tags: [
    { name: "Autenticação" },
    { name: "Módulos" },
    { name: "Perguntas" },
    { name: "Respostas dos Estudantes" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          message: {
            type: "string",
            example: "Descrição do erro.",
          },
        },
        required: ["message"],
      },
      LoginRequest: {
        type: "object",
        properties: {
          email: {
            type: "string",
            format: "email",
            example: "aluno@example.com",
          },
          password: {
            type: "string",
            example: "senhaSegura123",
          },
        },
        required: ["email", "password"],
      },
      LoginResponse: {
        type: "object",
        properties: {
          access_token: {
            type: "string",
            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
          },
        },
        required: ["access_token"],
      },
      RegisterStudentRequest: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "Maria da Silva",
          },
          email: {
            type: "string",
            format: "email",
            example: "maria@example.com",
          },
          password: {
            type: "string",
            minLength: 8,
            example: "senhaForte123",
          },
        },
        required: ["name", "email", "password"],
      },
      Module: {
        type: "object",
        properties: {
          id: {
            type: "integer",
            example: 1,
          },
          title: {
            type: "string",
            example: "Introdução ao Inglês",
          },
          questionCount: {
            type: "integer",
            example: 10,
          },
        },
        required: ["id", "title", "questionCount"],
      },
      CreateModuleRequest: {
        type: "object",
        properties: {
          title: {
            type: "string",
            example: "Gramática Básica",
          },
        },
        required: ["title"],
      },
      QuestionOption: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "op-1",
          },
          text: {
            type: "string",
            example: "Alternativa A",
          },
          isCorrect: {
            type: "boolean",
            example: true,
          },
        },
        required: ["id", "text"],
      },
      Question: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "q-1",
          },
          text: {
            type: "string",
            example: "Qual é a tradução de 'apple'?",
          },
          moduleId: {
            type: "integer",
            example: 1,
          },
          options: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  example: "op-1",
                },
                text: {
                  type: "string",
                  example: "Maçã",
                },
                isCorrect: {
                  type: "boolean",
                  example: false,
                },
              },
              required: ["id", "text"],
            },
          },
        },
        required: ["id", "text", "moduleId", "options"],
      },
      CreateQuestionRequest: {
        type: "object",
        properties: {
          text: {
            type: "string",
            example: "Qual é a tradução de 'book'?",
          },
          moduleId: {
            type: "integer",
            example: 1,
          },
          options: {
            type: "array",
            description:
              "Alternativas em que a primeira opção é considerada correta. Cada item deve conter o texto da alternativa.",
            items: {
              type: "object",
              properties: {
                text: {
                  type: "string",
                  example: "Livro",
                },
              },
              required: ["text"],
            },
            minItems: 1,
          },
        },
        required: ["text", "moduleId", "options"],
      },
      QuestionListItem: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "q-1",
          },
          text: {
            type: "string",
            example: "Qual é a tradução de 'pen'?",
          },
          options: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  example: "op-1",
                },
                text: {
                  type: "string",
                  example: "Caneta",
                },
              },
              required: ["id", "text"],
            },
          },
        },
        required: ["id", "text", "options"],
      },
      QuestionListResponse: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: { $ref: "#/components/schemas/QuestionListItem" },
          },
          page: {
            type: "integer",
            example: 1,
          },
          limit: {
            type: "integer",
            example: 50,
          },
          total: {
            type: "integer",
            example: 10,
          },
          module: {
            type: "object",
            properties: {
              id: { type: "integer", example: 1 },
              title: { type: "string", example: "Vocabulário Básico" },
            },
            required: ["id", "title"],
          },
        },
        required: ["items", "page", "limit", "total", "module"],
      },
      QuestionAnswerKeyResponse: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string", example: "q-1" },
                text: { type: "string", example: "Qual é a tradução de 'house'?" },
                options: {
                  type: "array",
                  items: { $ref: "#/components/schemas/QuestionOption" },
                },
              },
              required: ["id", "text", "options"],
            },
          },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 50 },
          total: { type: "integer", example: 10 },
          module: {
            type: "object",
            properties: {
              id: { type: "integer", example: 1 },
              title: { type: "string", example: "Vocabulário Básico" },
            },
            required: ["id", "title"],
          },
        },
        required: ["items", "page", "limit", "total", "module"],
      },
      SubmitAnswerItem: {
        type: "object",
        properties: {
          questionId: {
            type: "string",
            example: "q-1",
          },
          optionId: {
            type: "string",
            example: "op-2",
          },
        },
        required: ["questionId", "optionId"],
      },
      SubmitAnswersRequest: {
        type: "object",
        properties: {
          answers: {
            type: "array",
            minItems: 1,
            items: { $ref: "#/components/schemas/SubmitAnswerItem" },
          },
        },
        required: ["answers"],
      },
      StudentAnswer: {
        type: "object",
        properties: {
          id: { type: "string", example: "ans-1" },
          moduleId: { type: "integer", example: 1 },
          questionId: { type: "string", example: "q-1" },
          optionId: { type: "string", example: "op-2" },
          isCorrect: { type: "boolean", example: true },
          submittedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-15T12:30:00.000Z",
          },
          question: {
            type: "object",
            properties: {
              id: { type: "string", example: "q-1" },
              text: { type: "string", example: "Qual é a tradução de 'dog'?" },
              options: {
                type: "array",
                items: { $ref: "#/components/schemas/QuestionOption" },
              },
            },
            required: ["id", "text", "options"],
          },
        },
        required: [
          "id",
          "moduleId",
          "questionId",
          "optionId",
          "isCorrect",
          "submittedAt",
          "question",
        ],
      },
      ModuleStatsItem: {
        type: "object",
        properties: {
          questionId: {
            type: "string",
            example: "q-1",
          },
          correct: {
            type: "integer",
            example: 8,
          },
          incorrect: {
            type: "integer",
            example: 2,
          },
        },
        required: ["questionId", "correct", "incorrect"],
      },
    },
  },
  paths: {
    "/api/mock/auth/login": {
      post: {
        tags: ["Autenticação"],
        summary: "Realizar login de usuário",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Login realizado com sucesso.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginResponse" },
              },
            },
          },
          "400": {
            description: "Payload inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Credenciais inválidas.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/auth/register/student": {
      post: {
        tags: ["Autenticação"],
        summary: "Cadastrar estudante",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterStudentRequest" },
            },
          },
        },
        responses: {
          "201": {
            description: "Estudante cadastrado com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    id: { type: "integer", example: 1 },
                    name: { type: "string", example: "Maria da Silva" },
                    email: {
                      type: "string",
                      format: "email",
                      example: "maria@example.com",
                    },
                    createdAt: {
                      type: "string",
                      format: "date-time",
                      example: "2024-01-15T12:30:00.000Z",
                    },
                    role: { type: "string", example: "student" },
                  },
                  required: ["id", "name", "email", "createdAt", "role"],
                },
              },
            },
          },
          "400": {
            description: "Dados inválidos.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "409": {
            description: "E-mail já cadastrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/modules": {
      get: {
        tags: ["Módulos"],
        summary: "Listar módulos disponíveis",
        responses: {
          "200": {
            description: "Lista de módulos retornada com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Module" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Módulos"],
        summary: "Criar novo módulo",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateModuleRequest" },
            },
          },
        },
        responses: {
          "201": {
            description: "Módulo criado com sucesso.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Module" },
              },
            },
          },
          "400": {
            description: "Dados inválidos.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Usuário sem permissão.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/modules/{id}": {
      get: {
        tags: ["Módulos"],
        summary: "Obter um módulo pelo ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador numérico do módulo.",
          },
        ],
        responses: {
          "200": {
            description: "Módulo encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Module" },
              },
            },
          },
          "400": {
            description: "ID inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Módulos"],
        summary: "Remover um módulo",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador numérico do módulo.",
          },
        ],
        responses: {
          "200": {
            description: "Módulo removido com sucesso.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Module" },
              },
            },
          },
          "400": {
            description: "ID inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Usuário sem permissão.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/questions": {
      post: {
        tags: ["Perguntas"],
        summary: "Criar nova pergunta",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateQuestionRequest" },
            },
          },
        },
        responses: {
          "201": {
            description: "Pergunta criada com sucesso.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Question" },
              },
            },
          },
          "400": {
            description: "Dados inválidos.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Usuário sem permissão ou token inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/questions/{id}": {
      delete: {
        tags: ["Perguntas"],
        summary: "Remover pergunta",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Identificador da pergunta.",
          },
        ],
        responses: {
          "200": {
            description: "Pergunta removida com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    id: { type: "string", example: "q-1" },
                    text: { type: "string", example: "Qual é a tradução de 'cat'?" },
                    moduleId: { type: "integer", example: 1 },
                  },
                  required: ["id", "text", "moduleId"],
                },
              },
            },
          },
          "400": {
            description: "ID inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Usuário sem permissão ou token inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Pergunta não encontrada.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/questions/module/{moduleId}": {
      get: {
        tags: ["Perguntas"],
        summary: "Listar perguntas de um módulo",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "moduleId",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador do módulo.",
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
            description: "Número da página para paginação.",
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, default: 50 },
            description: "Quantidade máxima de itens por página.",
          },
        ],
        responses: {
          "200": {
            description: "Perguntas retornadas com sucesso.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/QuestionListResponse" },
              },
            },
          },
          "400": {
            description: "Módulo ou parâmetros inválidos.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Token inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/questions/module/{moduleId}/gabarito": {
      get: {
        tags: ["Perguntas"],
        summary: "Consultar gabarito das perguntas de um módulo",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "moduleId",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador do módulo.",
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
            description: "Número da página para paginação.",
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, default: 50 },
            description: "Quantidade máxima de itens por página.",
          },
        ],
        responses: {
          "200": {
            description: "Gabarito retornado com sucesso.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/QuestionAnswerKeyResponse" },
              },
            },
          },
          "400": {
            description: "Módulo ou parâmetros inválidos.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Token inválido ou usuário sem permissão.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/student-answers/me": {
      get: {
        tags: ["Respostas dos Estudantes"],
        summary: "Listar respostas do estudante autenticado",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Respostas retornadas com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/StudentAnswer" },
                },
              },
            },
          },
          "400": {
            description: "Usuário inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado ou inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/student-answers/module/{moduleId}": {
      post: {
        tags: ["Respostas dos Estudantes"],
        summary: "Registrar respostas de um estudante para um módulo",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "moduleId",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador do módulo.",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SubmitAnswersRequest" },
            },
          },
        },
        responses: {
          "201": {
            description: "Respostas registradas com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/StudentAnswer" },
                },
              },
            },
          },
          "400": {
            description: "Dados inválidos.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado ou inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/student-answers/module/{moduleId}/stats": {
      get: {
        tags: ["Respostas dos Estudantes"],
        summary: "Consultar estatísticas de respostas por módulo",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "moduleId",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador do módulo.",
          },
        ],
        responses: {
          "200": {
            description: "Estatísticas calculadas com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ModuleStatsItem" },
                },
              },
            },
          },
          "400": {
            description: "Módulo inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado ou inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Usuário sem permissão.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/mock/student-answers/admin/module/{moduleId}/stats": {
      get: {
        tags: ["Respostas dos Estudantes"],
        summary: "Consultar estatísticas administrativas de respostas por módulo",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "moduleId",
            in: "path",
            required: true,
            schema: { type: "integer" },
            description: "Identificador do módulo.",
          },
        ],
        responses: {
          "200": {
            description: "Estatísticas calculadas com sucesso.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ModuleStatsItem" },
                },
              },
            },
          },
          "400": {
            description: "Módulo inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Token não informado ou inválido.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "403": {
            description: "Usuário sem permissão.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": {
            description: "Módulo não encontrado.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
} as const;
