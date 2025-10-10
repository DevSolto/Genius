import { NextRequest } from "next/server";

import { deleteQuestion } from "@/lib/mock-db";
import { verifyToken } from "@/lib/mock-auth";

function extractBearerToken(req: Request): string | undefined {
  const authorization = req.headers.get("authorization");
  if (!authorization) {
    return undefined;
  }
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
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
    return Response.json({ message: "Apenas professores podem remover perguntas." }, { status: 403 });
  }

  const questionId = String(context.params.id || "").trim();
  if (!questionId) {
    return Response.json({ message: "ID da pergunta inválido." }, { status: 400 });
  }

  const question = deleteQuestion(questionId);
  if (!question) {
    return Response.json({ message: "Pergunta não encontrada." }, { status: 404 });
  }

  return Response.json({
    id: question.id,
    text: question.text,
    moduleId: question.moduleId,
  });
}
