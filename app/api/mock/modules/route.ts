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
  console.info("[Modules][List] Requisição para listar módulos recebida.");
  const modules = getModules().map((module) => ({
    id: module.id,
    title: module.title,
    questionCount: Array.isArray(module.questionIds) ? module.questionIds.length : 0,
  }));

  console.info("[Modules][List] Módulos recuperados com sucesso.", {
    quantidadeModulos: modules.length,
  });

  return Response.json(modules);
}

export async function POST(req: Request) {
  console.info("[Modules][Create] Requisição de criação de módulo recebida.");
  const token = extractBearerToken(req);
  if (!token) {
    console.warn("[Modules][Create] Token não informado na requisição.");
    return Response.json({ message: "Token não informado." }, { status: 401 });
  }

  let payload;
  try {
    payload = verifyToken(token);
    console.info("[Modules][Create] Token validado com sucesso.", { userId: payload.sub });
  } catch (error) {
    console.warn("[Modules][Create] Token inválido.", { error });
    return Response.json({ message: "Token inválido." }, { status: 403 });
  }

  if (!payload.isTeacher) {
    console.warn("[Modules][Create] Usuário não autorizado tentou criar módulo.", {
      userId: payload.sub,
    });
    return Response.json({ message: "Apenas professores podem criar módulos." }, { status: 403 });
  }

  let body: any;
  try {
    body = await req.json();
    console.info("[Modules][Create] Payload JSON parseado com sucesso.");
  } catch (error) {
    console.warn("[Modules][Create] Falha ao interpretar JSON do payload.");
    return Response.json({ message: "JSON inválido." }, { status: 400 });
  }

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    console.warn("[Modules][Create] Título inválido informado.");
    return Response.json({ message: "Título é obrigatório." }, { status: 400 });
  }

  const creatorId = Number.parseInt(String(payload.sub), 10);
  if (!Number.isFinite(creatorId)) {
    console.error("[Modules][Create] ID do usuário criador inválido.", { sub: payload.sub });
    return Response.json({ message: "Usuário inválido." }, { status: 400 });
  }

  try {
    const module = addModule({ title, createdBy: creatorId });
    console.info("[Modules][Create] Módulo criado com sucesso.", {
      moduleId: module.id,
      userId: creatorId,
    });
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
    console.error("[Modules][Create] Erro ao criar módulo.", {
      error,
      userId: creatorId,
    });
    return Response.json({ message }, { status: 400 });
  }
}
