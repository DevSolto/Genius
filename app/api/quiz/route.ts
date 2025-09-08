import { NextRequest } from "next/server";
import { QuizResponse, QuizQuestion, shuffle } from "@/lib/quiz";

// Mapeia resposta do Open Trivia DB para nosso formato
function mapOpenTDBToQuiz(data: any): QuizResponse {
  const items = (data?.results ?? []) as any[];
  const questions: QuizQuestion[] = items.map((q, idx) => {
    const all = shuffle([q.correct_answer, ...(q.incorrect_answers ?? [])]);
    return {
      id: `${Date.now()}_${idx}`,
      category: q.category ?? "",
      difficulty: q.difficulty ?? "",
      question: q.question ?? "",
      answers: all,
      correctAnswer: q.correct_answer,
    };
  });
  return { questions };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const amount = Math.max(1, Math.min(50, Number(searchParams.get("amount")) || 10));
  const difficulty = searchParams.get("difficulty") || ""; // easy | medium | hard
  const category = searchParams.get("category") || ""; // numeric id em OpenTDB
  const type = searchParams.get("type") || ""; // multiple | boolean

  const base = process.env.QUIZ_API_URL?.trim();

  // Se o usuário fornecer uma API externa, repassamos os parâmetros básicos.
  if (base) {
    const url = new URL(base);
    url.searchParams.set("amount", String(amount));
    if (difficulty) url.searchParams.set("difficulty", difficulty);
    if (category) url.searchParams.set("category", category);
    if (type) url.searchParams.set("type", type);

    try {
      const r = await fetch(url.toString(), { cache: "no-store" });
      if (!r.ok) return new Response("Erro ao consultar API externa", { status: r.status });
      const data = await r.json();
      // Assumimos que a API externa pode já retornar no nosso formato
      if (data && Array.isArray(data.questions)) {
        return Response.json(data);
      }
      // Caso não, tentamos mapear como se fosse OpenTDB
      return Response.json(mapOpenTDBToQuiz(data));
    } catch (e) {
      return new Response("Falha ao buscar API externa", { status: 502 });
    }
  }

  // Fallback: Open Trivia DB
  const url = new URL("https://opentdb.com/api.php");
  url.searchParams.set("amount", String(amount));
  if (difficulty) url.searchParams.set("difficulty", difficulty);
  if (category) url.searchParams.set("category", category);
  if (type) url.searchParams.set("type", type);

  try {
    const r = await fetch(url.toString(), { cache: "no-store" });
    if (!r.ok) return new Response("Erro ao consultar OpenTDB", { status: r.status });
    const data = await r.json();
    return Response.json(mapOpenTDBToQuiz(data));
  } catch (e) {
    return new Response("Falha ao buscar OpenTDB", { status: 502 });
  }
}

