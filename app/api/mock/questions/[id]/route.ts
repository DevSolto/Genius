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
  console.info("[Questions][Delete] Requisição de remoção de pergunta recebida.");
  const token = extractBearerToken(req);
  if (!token) {
    console.warn("[Questions][Delete] Token não informado na requisição.");
    return Response.json({ message: "Token não informado." }, { status: 401 });
  }

  let payload;
  try {
    payload = verifyToken(token);
    console.info("[Questions][Delete] Token validado com sucesso.", {
      userId: payload.sub,
    });
  } catch (error) {
    console.warn("[Questions][Delete] Token inválido.", { error });
    return Response.json({ message: "Token inválido." }, { status: 403 });
  }

  if (!payload.isTeacher) {
    console.warn("[Questions][Delete] Usuário não autorizado tentou remover pergunta.", {
      userId: payload.sub,
    });
    return Response.json({ message: "Apenas professores podem remover perguntas." }, { status: 403 });
  }

  const questionId = String(context.params.id || "").trim();
  if (!questionId) {
    console.warn("[Questions][Delete] ID da pergunta ausente ou inválido.");
    return Response.json({ message: "ID da pergunta inválido." }, { status: 400 });
  }

  const question = deleteQuestion(questionId);
  if (!question) {
    console.warn("[Questions][Delete] Pergunta não encontrada.", { questionId });
    return Response.json({ message: "Pergunta não encontrada." }, { status: 404 });
  }

  console.info("[Questions][Delete] Pergunta removida com sucesso.", { questionId });

  return Response.json({
    id: question.id,
    text: question.text,
    moduleId: question.moduleId,
  });
}
