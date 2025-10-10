import { addQuestion, getModuleById } from "@/lib/mock-db";
import { verifyToken } from "@/lib/mock-auth";

function extractBearerToken(req: Request): string | undefined {
  const authorization = req.headers.get("authorization");
  if (!authorization) {
    return undefined;
  }
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

export async function POST(req: Request) {
  console.info("[Questions][Create] Requisição de criação de pergunta recebida.");
  const token = extractBearerToken(req);
  if (!token) {
    console.warn("[Questions][Create] Token não informado na requisição.");
    return Response.json({ message: "Token não informado." }, { status: 401 });
  }

  let payload;
  try {
    payload = verifyToken(token);
    console.info("[Questions][Create] Token validado com sucesso.", {
      userId: payload.sub,
    });
  } catch (error) {
    console.warn("[Questions][Create] Token inválido.", { error });
    return Response.json({ message: "Token inválido." }, { status: 403 });
  }

  if (!payload.isTeacher) {
    console.warn("[Questions][Create] Usuário não autorizado tentou criar pergunta.", {
      userId: payload.sub,
    });
    return Response.json({ message: "Apenas professores podem cadastrar perguntas." }, { status: 403 });
  }

  let body: any;
  try {
    body = await req.json();
    console.info("[Questions][Create] Payload JSON parseado com sucesso.");
  } catch (error) {
    console.warn("[Questions][Create] Falha ao interpretar JSON do payload.");
    return Response.json({ message: "JSON inválido." }, { status: 400 });
  }

  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    console.warn("[Questions][Create] Texto da pergunta ausente ou vazio.");
    return Response.json({ message: "Texto da pergunta é obrigatório." }, { status: 400 });
  }

  const moduleId = Number.parseInt(String(body?.moduleId), 10);
  if (!Number.isFinite(moduleId)) {
    console.warn("[Questions][Create] Módulo inválido informado.", { moduleId: body?.moduleId });
    return Response.json({ message: "Módulo inválido." }, { status: 400 });
  }

  const module = getModuleById(moduleId);
  if (!module) {
    console.warn("[Questions][Create] Módulo não encontrado.", { moduleId });
    return Response.json({ message: "Módulo não encontrado." }, { status: 404 });
  }

  const optionsInput = Array.isArray(body?.options) ? body.options : [];
  const preparedOptions = optionsInput
    .map((opt: any) => (typeof opt?.text === "string" ? opt.text.trim() : ""))
    .filter((textValue: string) => textValue.length > 0)
    .map((optionText: string, index: number) => ({ text: optionText, isCorrect: index === 0 }));

  if (preparedOptions.length === 0) {
    console.warn("[Questions][Create] Nenhuma alternativa válida informada.");
    return Response.json({ message: "Informe ao menos uma alternativa válida." }, { status: 400 });
  }

  const creatorId = Number.parseInt(String(payload.sub), 10);
  if (!Number.isFinite(creatorId)) {
    console.error("[Questions][Create] ID do usuário criador inválido.", {
      sub: payload.sub,
    });
    return Response.json({ message: "Usuário inválido." }, { status: 400 });
  }

  try {
    const question = addQuestion({
      moduleId,
      text,
      options: preparedOptions,
      createdBy: creatorId,
    });

    return Response.json(
      {
        id: question.id,
        text: question.text,
        moduleId: question.moduleId,
        options: question.options.map((option) => ({
          id: option.id,
          text: option.text,
          isCorrect: option.isCorrect,
        })),
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao criar pergunta.";
    console.error("[Questions][Create] Erro ao criar pergunta.", { error, moduleId, creatorId });
    return Response.json({ message }, { status: 400 });
  }
}
