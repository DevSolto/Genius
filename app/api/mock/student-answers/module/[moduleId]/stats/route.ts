import { NextRequest } from "next/server";

import {
  getModuleById,
  getQuestionsByModule,
  getStudentAnswersByModule,
} from "@/lib/mock-db";
import { requireAuth } from "@/lib/mock-auth";

function parseModuleId(moduleId: string): number | null {
  const value = Number.parseInt(moduleId, 10);
  return Number.isFinite(value) ? value : null;
}

export async function GET(
  req: NextRequest,
  context: { params: { moduleId: string } },
) {
  console.info("[StudentAnswers][API][ModuleStats] Requisição recebida.");
  const auth = requireAuth(req);
  if ("response" in auth) {
    console.warn("[StudentAnswers][API][ModuleStats] Requisição sem autenticação válida.");
    return auth.response;
  }

  if (!auth.user.isTeacher) {
    console.warn("[StudentAnswers][API][ModuleStats] Usuário não autorizado tentou acessar estatísticas.", {
      userId: auth.user.sub,
    });
    return Response.json({ message: "Apenas professores podem consultar estatísticas." }, { status: 403 });
  }

  const moduleId = parseModuleId(context.params.moduleId);
  if (moduleId === null) {
    console.warn("[StudentAnswers][API][ModuleStats] Módulo inválido informado.", {
      moduleId: context.params.moduleId,
    });
    return Response.json({ message: "Módulo inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
    console.warn("[StudentAnswers][API][ModuleStats] Módulo não encontrado.", { moduleId });
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  const questions = getQuestionsByModule(moduleId);
  const answers = getStudentAnswersByModule(moduleId);

  console.info("[StudentAnswers][API][ModuleStats] Dados carregados.", {
    moduleId,
    quantidadePerguntas: questions.length,
    quantidadeRespostas: answers.length,
  });

  const statsMap = new Map<string, { questionId: string; correct: number; incorrect: number }>();

  for (const question of questions) {
    statsMap.set(question.id, { questionId: question.id, correct: 0, incorrect: 0 });
  }

  for (const answer of answers) {
    const stats = statsMap.get(answer.questionId);
    if (!stats) {
      continue;
    }

    if (answer.isCorrect) {
      stats.correct += 1;
    } else {
      stats.incorrect += 1;
    }
  }

  console.info("[StudentAnswers][API][ModuleStats] Estatísticas calculadas.", {
    moduleId,
    quantidadePerguntas: statsMap.size,
  });

  return Response.json(Array.from(statsMap.values()));
}
