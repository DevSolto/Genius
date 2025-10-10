import { NextRequest } from "next/server";

import {
  getQuestionById,
  getStudentAnswersByStudent,
} from "@/lib/mock-db";
import { requireAuth } from "@/lib/mock-auth";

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

export async function GET(req: NextRequest) {
  console.info("[StudentAnswers][API][Me] Requisição recebida.");
  const auth = requireAuth(req);
  if ("response" in auth) {
    console.warn("[StudentAnswers][API][Me] Requisição sem autenticação válida.");
    return auth.response;
  }

  const studentId = Number.parseInt(String(auth.user.sub), 10);
  if (!Number.isFinite(studentId)) {
    console.error("[StudentAnswers][API][Me] ID do estudante inválido.", { sub: auth.user.sub });
    return Response.json({ message: "Usuário inválido." }, { status: 400 });
  }

  const answers = getStudentAnswersByStudent(studentId);

  console.info("[StudentAnswers][API][Me] Respostas recuperadas.", {
    studentId,
    quantidadeRespostas: answers.length,
  });

  const items = answers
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

  console.info("[StudentAnswers][API][Me] Normalização concluída.", {
    studentId,
    quantidadeRespostas: items.length,
  });

  return Response.json(items);
}
