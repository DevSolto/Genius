import { NextRequest } from "next/server";

import { deleteModuleAndRelated, getModuleById } from "@/lib/mock-db";
import { verifyToken } from "@/lib/mock-auth";

function extractBearerToken(req: Request): string | undefined {
  const authorization = req.headers.get("authorization");
  if (!authorization) {
    return undefined;
  }
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

function parseModuleId(id: string): number | null {
  const parsed = Number.parseInt(id, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function GET(_req: NextRequest, context: { params: { id: string } }) {
  console.info("[Modules][GetById] Requisição recebida.");
  const moduleId = parseModuleId(context.params.id);
  if (moduleId === null) {
    console.warn("[Modules][GetById] ID inválido informado.", { id: context.params.id });
    return Response.json({ message: "ID inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
    console.warn("[Modules][GetById] Módulo não encontrado.", { moduleId });
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  console.info("[Modules][GetById] Módulo recuperado com sucesso.", { moduleId });

  return Response.json({
    id: module.id,
    title: module.title,
    questionCount: Array.isArray(module.questionIds) ? module.questionIds.length : 0,
  });
}

export async function DELETE(req: NextRequest, context: { params: { id: string } }) {
  console.info("[Modules][Delete] Requisição recebida.");
  const token = extractBearerToken(req);
  if (!token) {
    console.warn("[Modules][Delete] Token não informado na requisição.");
    return Response.json({ message: "Token não informado." }, { status: 401 });
  }

  let payload;
  try {
    payload = verifyToken(token);
    console.info("[Modules][Delete] Token validado com sucesso.", { userId: payload.sub });
  } catch (error) {
    console.warn("[Modules][Delete] Token inválido.", { error });
    return Response.json({ message: "Token inválido." }, { status: 403 });
  }

  if (!payload.isTeacher) {
    console.warn("[Modules][Delete] Usuário não autorizado tentou remover módulo.", {
      userId: payload.sub,
    });
    return Response.json({ message: "Apenas professores podem remover módulos." }, { status: 403 });
  }

  const moduleId = parseModuleId(context.params.id);
  if (moduleId === null) {
    console.warn("[Modules][Delete] ID inválido informado.", { id: context.params.id });
    return Response.json({ message: "ID inválido." }, { status: 400 });
  }

  const result = deleteModuleAndRelated(moduleId);
  if (!result) {
    console.warn("[Modules][Delete] Módulo não encontrado.", { moduleId });
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  console.info("[Modules][Delete] Módulo removido com sucesso.", { moduleId });

  return Response.json({
    id: result.module.id,
    title: result.module.title,
    questionCount: Array.isArray(result.questions) ? result.questions.length : 0,
  });
}
