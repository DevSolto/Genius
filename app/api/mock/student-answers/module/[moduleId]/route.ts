import { NextRequest } from "next/server";

import {
  getModuleById,
  getQuestionById,
  recordStudentAnswers,
} from "@/lib/mock-db";
import { requireAuth } from "@/lib/mock-auth";

function parseModuleId(moduleId: string): number | null {
  const value = Number.parseInt(moduleId, 10);
  return Number.isFinite(value) ? value : null;
}

type RawAnswerInput =
  | { questionId?: unknown; optionId?: unknown; question?: { id?: unknown }; option?: { id?: unknown } }
  | null
  | undefined;

function extractAnswers(body: unknown): Array<{ questionId: string; optionId: string }> {
  const candidate = Array.isArray((body as any)?.answers)
    ? (body as any).answers
    : Array.isArray(body)
      ? body
      : [];

  const prepared: Array<{ questionId: string; optionId: string }> = [];

  for (const item of candidate as RawAnswerInput[]) {
    if (!item) {
      continue;
    }

    const rawQuestionId =
      (item.questionId ?? item.question?.id ?? null) as string | number | null;
    const rawOptionId = (item.optionId ?? item.option?.id ?? null) as string | number | null;

    const questionId =
      typeof rawQuestionId === "string"
        ? rawQuestionId.trim()
        : typeof rawQuestionId === "number"
          ? String(rawQuestionId)
          : "";
    const optionId =
      typeof rawOptionId === "string"
        ? rawOptionId.trim()
        : typeof rawOptionId === "number"
          ? String(rawOptionId)
          : "";

    if (questionId && optionId) {
      prepared.push({ questionId, optionId });
    }
  }

  return prepared;
}

function normalizeQuestion(question: ReturnType<typeof getQuestionById>) {
  if (!question) {
    return undefined;
  }

  return {
    id: question.id,
    text: question.text,
    options: question.options.map((option) => ({
      id: option.id,
      text: option.text,
      isCorrect: Boolean(option.isCorrect),
    })),
  };
}

export async function POST(
  req: NextRequest,
  context: { params: { moduleId: string } },
) {
  const auth = requireAuth(req);
  if ("response" in auth) {
    return auth.response;
  }

  const studentId = Number.parseInt(String(auth.user.sub), 10);
  if (!Number.isFinite(studentId)) {
    return Response.json({ message: "Usuário inválido." }, { status: 400 });
  }

  const moduleId = parseModuleId(context.params.moduleId);
  if (moduleId === null) {
    return Response.json({ message: "Módulo inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch (error) {
    return Response.json({ message: "JSON inválido." }, { status: 400 });
  }

  const answers = extractAnswers(body);
  if (answers.length === 0) {
    return Response.json(
      { message: "Informe ao menos uma resposta válida." },
      { status: 400 },
    );
  }

  try {
    const recorded = recordStudentAnswers({
      studentId,
      moduleId,
      answers,
    });

    const items = recorded
      .map((answer) => {
        const question = getQuestionById(answer.questionId);
        const normalizedQuestion = normalizeQuestion(question);
        if (!normalizedQuestion) {
          return null;
        }

        return {
          id: answer.id,
          moduleId: answer.moduleId,
          questionId: answer.questionId,
          optionId: answer.optionId,
          isCorrect: answer.isCorrect,
          submittedAt: answer.submittedAt,
          question: normalizedQuestion,
        };
      })
      .filter((value): value is NonNullable<typeof value> => value !== null);

    return Response.json(items, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao registrar respostas.";
    return Response.json({ message }, { status: 400 });
  }
}
