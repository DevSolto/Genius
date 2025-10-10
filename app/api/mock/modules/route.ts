import { addModule, getModules } from "@/lib/mock-db";
import { verifyToken } from "@/lib/mock-auth";

function extractBearerToken(req: Request): string | undefined {
  const authorization = req.headers.get("authorization");
  if (!authorization) {
    return undefined;
  }
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

export async function GET() {
  const modules = getModules().map((module) => ({
    id: module.id,
    title: module.title,
    questionCount: Array.isArray(module.questionIds) ? module.questionIds.length : 0,
  }));

  return Response.json(modules);
}

export async function POST(req: Request) {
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
    return Response.json({ message: "Apenas professores podem criar módulos." }, { status: 403 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch (error) {
    return Response.json({ message: "JSON inválido." }, { status: 400 });
  }

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    return Response.json({ message: "Título é obrigatório." }, { status: 400 });
  }

  const creatorId = Number.parseInt(String(payload.sub), 10);
  if (!Number.isFinite(creatorId)) {
    return Response.json({ message: "Usuário inválido." }, { status: 400 });
  }

  try {
    const module = addModule({ title, createdBy: creatorId });
    return Response.json(
      {
        id: module.id,
        title: module.title,
        questionCount: Array.isArray(module.questionIds) ? module.questionIds.length : 0,
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao criar módulo.";
    return Response.json({ message }, { status: 400 });
  }
}
