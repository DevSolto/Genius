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
  const moduleId = parseModuleId(context.params.id);
  if (moduleId === null) {
    return Response.json({ message: "ID inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  return Response.json({
    id: module.id,
    title: module.title,
    questionCount: Array.isArray(module.questionIds) ? module.questionIds.length : 0,
  });
}

export async function DELETE(req: NextRequest, context: { params: { id: string } }) {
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
    return Response.json({ message: "Apenas professores podem remover módulos." }, { status: 403 });
  }

  const moduleId = parseModuleId(context.params.id);
  if (moduleId === null) {
    return Response.json({ message: "ID inválido." }, { status: 400 });
  }

  const result = deleteModuleAndRelated(moduleId);
  if (!result) {
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  return Response.json({
    id: result.module.id,
    title: result.module.title,
    questionCount: Array.isArray(result.questions) ? result.questions.length : 0,
  });
}
