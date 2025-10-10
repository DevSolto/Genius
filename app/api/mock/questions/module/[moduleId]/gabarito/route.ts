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
  const token = extractBearerToken(req);
  if (!token) {
    return Response.json({ message: "Token não informado." }, { status: 401 });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    return Response.json({ message: "Token inválido." }, { status: 403 });
  }

  if (!payload.isTeacher) {
    return Response.json({ message: "Apenas professores podem acessar o gabarito." }, { status: 403 });
  }

  const moduleId = Number.parseInt(String(context.params.moduleId), 10);
  if (!Number.isFinite(moduleId)) {
    return Response.json({ message: "Módulo inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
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
      isCorrect: option.isCorrect,
    })),
  }));

  return Response.json({
    items: questions,
    page,
    limit,
    total: questions.length,
    module: { id: module.id, title: module.title },
  });
}
