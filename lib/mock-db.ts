export type MockUser = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: "student" | "professor";
  isTeacher: boolean;
  createdAt: string;
};

export type MockModule = {
  id: number;
  title: string;
  createdBy: number;
  questionIds: string[];
  createdAt: string;
};

export type MockAnswerOption = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type MockQuestion = {
  id: string;
  text: string;
  moduleId: number;
  options: MockAnswerOption[];
  createdBy: number;
  createdAt: string;
};

export type MockStudentAnswer = {
  id: string;
  studentId: number;
  moduleId: number;
  questionId: string;
  optionId: string;
  isCorrect: boolean;
  submittedAt: string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashPassword(password: string): string {
  return `$2b$10$${password}`;
}

export function verifyPassword(password: string, passwordHash: string): boolean {
  return hashPassword(password) === passwordHash;
}

type CloneFunction = <T>(value: T) => T;

const structuredCloneFn: CloneFunction | undefined =
  typeof (globalThis as any).structuredClone === "function"
    ? (value) => (globalThis as any).structuredClone(value)
    : undefined;

function clone<T>(value: T): T {
  if (structuredCloneFn) {
    return structuredCloneFn(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

let userIdCounter = 1;
let moduleIdCounter = 1;
let questionIdCounter = 1;
let answerOptionIdCounter = 1;
let studentAnswerIdCounter = 1;

export function generateUserId(): number {
  return userIdCounter++;
}

export function generateModuleId(): number {
  return moduleIdCounter++;
}

export function generateQuestionId(): string {
  return `q-${questionIdCounter++}`;
}

export function generateAnswerOptionId(): string {
  return `op-${answerOptionIdCounter++}`;
}

export function generateStudentAnswerId(): string {
  return `ans-${studentAnswerIdCounter++}`;
}

const users: MockUser[] = [];
const modules: MockModule[] = [];
const questions: MockQuestion[] = [];
const studentAnswers: MockStudentAnswer[] = [];

export function getUsers(): MockUser[] {
  return clone(users);
}

export function getUserById(id: number): MockUser | undefined {
  const user = users.find((u) => u.id === id);
  return user ? clone(user) : undefined;
}

export function findUserByEmail(email: string): MockUser | undefined {
  const normalized = normalizeEmail(email);
  const user = users.find((u) => u.email.toLowerCase() === normalized);
  return user ? clone(user) : undefined;
}

export function isEmailTaken(email: string): boolean {
  const normalized = normalizeEmail(email);
  return users.some((u) => u.email.toLowerCase() === normalized);
}

export function createUser({
  name,
  email,
  password,
  role,
  isTeacher,
}: {
  name: string;
  email: string;
  password: string;
  role: MockUser["role"];
  isTeacher?: boolean;
}): MockUser {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const normalizedEmail = normalizeEmail(email);

  if (!trimmedName) {
    throw new Error("Nome é obrigatório");
  }

  if (!trimmedEmail) {
    throw new Error("E-mail é obrigatório");
  }

  if (isEmailTaken(normalizedEmail)) {
    throw new Error("E-mail já cadastrado");
  }

  const user: MockUser = {
    id: generateUserId(),
    name: trimmedName,
    email: trimmedEmail,
    passwordHash: hashPassword(password),
    role,
    isTeacher: typeof isTeacher === "boolean" ? isTeacher : role === "professor",
    createdAt: new Date().toISOString(),
  };

  users.push(user);

  return clone(user);
}

export function addModule({
  title,
  createdBy,
}: {
  title: string;
  createdBy: number;
}): MockModule {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    throw new Error("Título do módulo é obrigatório");
  }
  const module: MockModule = {
    id: generateModuleId(),
    title: trimmedTitle,
    createdBy,
    questionIds: [],
    createdAt: new Date().toISOString(),
  };
  modules.push(module);
  return clone(module);
}

export function addQuestion({
  moduleId,
  text,
  options,
  createdBy,
}: {
  moduleId: number;
  text: string;
  options: Array<{ text: string; isCorrect: boolean }>;
  createdBy: number;
}): MockQuestion {
  const module = modules.find((m) => m.id === moduleId);
  if (!module) {
    throw new Error("Módulo não encontrado");
  }
  const trimmedText = text.trim();
  if (!trimmedText) {
    throw new Error("Texto da pergunta é obrigatório");
  }
  if (!Array.isArray(options) || options.length === 0) {
    throw new Error("Informe ao menos uma alternativa");
  }
  if (!options.some((op) => op.isCorrect)) {
    throw new Error("Ao menos uma alternativa deve ser correta");
  }

  const preparedOptions: MockAnswerOption[] = options.map((option) => {
    const optionText = option.text.trim();
    if (!optionText) {
      throw new Error("Alternativas devem ter texto");
    }
    return {
      id: generateAnswerOptionId(),
      text: optionText,
      isCorrect: Boolean(option.isCorrect),
    };
  });

  const question: MockQuestion = {
    id: generateQuestionId(),
    text: trimmedText,
    moduleId,
    options: preparedOptions,
    createdBy,
    createdAt: new Date().toISOString(),
  };

  questions.push(question);
  module.questionIds.push(question.id);

  return clone(question);
}

export function recordStudentAnswers({
  studentId,
  moduleId,
  answers,
}: {
  studentId: number;
  moduleId: number;
  answers: Array<{ questionId: string; optionId: string }>;
}): MockStudentAnswer[] {
  const module = modules.find((m) => m.id === moduleId);
  if (!module) {
    throw new Error("Módulo não encontrado");
  }

  if (!Array.isArray(answers) || answers.length === 0) {
    throw new Error("Nenhuma resposta informada");
  }

  const preparedAnswers = answers.map(({ questionId, optionId }) => {
    const question = questions.find((q) => q.id === questionId && q.moduleId === moduleId);
    if (!question) {
      throw new Error(`Pergunta ${questionId} não pertence ao módulo ${moduleId}`);
    }
    const option = question.options.find((op) => op.id === optionId);
    if (!option) {
      throw new Error(`Alternativa ${optionId} não encontrada para a pergunta ${questionId}`);
    }
    return { questionId, optionId, isCorrect: Boolean(option.isCorrect) };
  });

  for (let i = studentAnswers.length - 1; i >= 0; i -= 1) {
    const entry = studentAnswers[i];
    if (entry.studentId === studentId && entry.moduleId === moduleId) {
      studentAnswers.splice(i, 1);
    }
  }

  const submittedAt = new Date().toISOString();
  const createdAnswers: MockStudentAnswer[] = preparedAnswers.map(
    ({ questionId, optionId, isCorrect }) => {
      const studentAnswer: MockStudentAnswer = {
        id: generateStudentAnswerId(),
        studentId,
        moduleId,
        questionId,
        optionId,
        isCorrect,
        submittedAt,
      };
      studentAnswers.push(studentAnswer);
      return studentAnswer;
    },
  );

  return clone(createdAnswers);
}

export function getModules(): MockModule[] {
  return clone(modules);
}

export function getModuleById(id: number): MockModule | undefined {
  const module = modules.find((m) => m.id === id);
  return module ? clone(module) : undefined;
}

export function getQuestionsByModule(moduleId: number): MockQuestion[] {
  return clone(questions.filter((q) => q.moduleId === moduleId));
}

export function getQuestionById(id: string): MockQuestion | undefined {
  const question = questions.find((q) => q.id === id);
  return question ? clone(question) : undefined;
}

export function deleteQuestion(id: string): MockQuestion | undefined {
  const questionIndex = questions.findIndex((q) => q.id === id);
  if (questionIndex === -1) {
    return undefined;
  }

  const [removedQuestion] = questions.splice(questionIndex, 1);

  const module = modules.find((m) => m.id === removedQuestion.moduleId);
  if (module) {
    module.questionIds = module.questionIds.filter((questionId) => questionId !== id);
  }

  for (let i = studentAnswers.length - 1; i >= 0; i -= 1) {
    if (studentAnswers[i].questionId === id) {
      studentAnswers.splice(i, 1);
    }
  }

  return clone(removedQuestion);
}

export function getStudentAnswersByStudent(studentId: number): MockStudentAnswer[] {
  return clone(studentAnswers.filter((ans) => ans.studentId === studentId));
}

export function getStudentAnswersByModule(moduleId: number): MockStudentAnswer[] {
  return clone(studentAnswers.filter((ans) => ans.moduleId === moduleId));
}

export function deleteModuleAndRelated(
  id: number,
): { module: MockModule; questions: MockQuestion[] } | undefined {
  const moduleIndex = modules.findIndex((m) => m.id === id);
  if (moduleIndex === -1) {
    return undefined;
  }

  const [removedModule] = modules.splice(moduleIndex, 1);

  const removedQuestions: MockQuestion[] = [];
  for (let i = questions.length - 1; i >= 0; i -= 1) {
    if (questions[i].moduleId === id) {
      removedQuestions.push(questions[i]);
      questions.splice(i, 1);
    }
  }

  for (let i = studentAnswers.length - 1; i >= 0; i -= 1) {
    if (studentAnswers[i].moduleId === id) {
      studentAnswers.splice(i, 1);
    }
  }

  return {
    module: clone(removedModule),
    questions: clone(removedQuestions),
  };
}

(function bootstrap() {
  const professor = createUser({
    name: "Marina Souza",
    email: "marina.professora@example.com",
    password: "professor",
    role: "professor",
    isTeacher: true,
  });
  const student = createUser({
    name: "Lucas Almeida",
    email: "lucas.aluno@example.com",
    password: "aluno",
    role: "student",
    isTeacher: false,
  });

  const professorId = professor.id;
  const studentId = student.id;

  const moduleSimplePresent = addModule({
    title: "Simple Present Essentials",
    createdBy: professorId,
  });

  const modulePastSimple = addModule({
    title: "Past Simple Review",
    createdBy: professorId,
  });

  const question1 = addQuestion({
    moduleId: moduleSimplePresent.id,
    text: "Choose the sentence that uses the Simple Present correctly.",
    createdBy: professorId,
    options: [
      { text: "She go to school every day.", isCorrect: false },
      { text: "She goes to school every day.", isCorrect: true },
      { text: "She going to school every day.", isCorrect: false },
      { text: "She is go to school every day.", isCorrect: false },
    ],
  });

  const question2 = addQuestion({
    moduleId: moduleSimplePresent.id,
    text: "Complete: They ____ soccer on weekends.",
    createdBy: professorId,
    options: [
      { text: "plays", isCorrect: false },
      { text: "play", isCorrect: true },
      { text: "are play", isCorrect: false },
      { text: "is playing", isCorrect: false },
    ],
  });

  addQuestion({
    moduleId: modulePastSimple.id,
    text: "Select the correct past simple form of 'to go'.",
    createdBy: professorId,
    options: [
      { text: "goed", isCorrect: false },
      { text: "went", isCorrect: true },
      { text: "gone", isCorrect: false },
      { text: "going", isCorrect: false },
    ],
  });

  addQuestion({
    moduleId: modulePastSimple.id,
    text: "Choose the sentence with the correct negative form in the past simple.",
    createdBy: professorId,
    options: [
      { text: "He didn't went to the party.", isCorrect: false },
      { text: "He doesn't go to the party.", isCorrect: false },
      { text: "He didn't go to the party.", isCorrect: true },
      { text: "He don't go to the party.", isCorrect: false },
    ],
  });

  recordStudentAnswers({
    studentId,
    moduleId: moduleSimplePresent.id,
    answers: [
      { questionId: question1.id, optionId: question1.options[1].id },
      { questionId: question2.id, optionId: question2.options[1].id },
    ],
  });
})();
