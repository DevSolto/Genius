import { NextRequest } from "next/server";

import { getModuleById, getQuestionsByModule } from "@/lib/mock-db";
import { verifyToken } from "@/lib/mock-auth";

function extractBearerToken(req: Request): string | undefined {
  const authorization = req.headers.get("authorization");
  if (!authorization) {
    return undefined;
  }
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
}

export async function GET(req: NextRequest, context: { params: { moduleId: string } }) {
  console.info("[Questions][ListByModule] Requisição recebida.");
  const token = extractBearerToken(req);
  if (!token) {
    console.warn("[Questions][ListByModule] Token não informado na requisição.");
    return Response.json({ message: "Token não informado." }, { status: 401 });
  }

  try {
    verifyToken(token);
    console.info("[Questions][ListByModule] Token validado com sucesso.");
  } catch (error) {
    console.warn("[Questions][ListByModule] Token inválido.", { error });
    return Response.json({ message: "Token inválido." }, { status: 403 });
  }

  const moduleId = Number.parseInt(String(context.params.moduleId), 10);
  if (!Number.isFinite(moduleId)) {
    console.warn("[Questions][ListByModule] Módulo inválido informado.", {
      moduleId: context.params.moduleId,
    });
    return Response.json({ message: "Módulo inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
    console.warn("[Questions][ListByModule] Módulo não encontrado.", { moduleId });
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  const url = new URL(req.url);
  const page = parsePositiveInt(url.searchParams.get("page"), 1);
  const limit = parsePositiveInt(url.searchParams.get("limit"), 50);

  const questions = getQuestionsByModule(moduleId).map((question) => ({
    id: question.id,
    text: question.text,
    options: question.options.map((option) => ({
      id: option.id,
      text: option.text,
    })),
  }));

  console.info("[Questions][ListByModule] Perguntas recuperadas com sucesso.", {
    moduleId,
    quantidadePerguntas: questions.length,
  });

  return Response.json({
    items: questions,
    page,
    limit,
    total: questions.length,
    module: { id: module.id, title: module.title },
  });
}
