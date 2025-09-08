export type QuizQuestion = {
  id: string;
  category: string;
  difficulty: "easy" | "medium" | "hard" | string;
  question: string;
  answers: string[]; // shuffled
  correctAnswer: string;
};

export type QuizResponse = {
  questions: QuizQuestion[];
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Open Trivia DB retorna entidades HTML; decodifica de forma segura no client
export function decodeHTMLEntities(input: string) {
  if (typeof window === "undefined") return input;
  const el = document.createElement("textarea");
  el.innerHTML = input;
  return el.value;
}

