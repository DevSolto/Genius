import { createUser, findUserByEmail } from "@/lib/mock-db";

export async function POST(req: Request) {
  console.info("[Auth][Register] Requisição de cadastro recebida.");
  let body: unknown;

  try {
    body = await req.json();
    console.info("[Auth][Register] Payload JSON parseado com sucesso.");
  } catch {
    console.warn("[Auth][Register] Falha ao interpretar JSON do payload.");
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    console.warn("[Auth][Register] Payload não é um objeto válido.");
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  const { name, email, password } = body as {
    name?: unknown;
    email?: unknown;
    password?: unknown;
  };

  if (typeof name !== "string" || !name.trim()) {
    console.warn("[Auth][Register] Nome inválido informado.");
    return Response.json({ message: "Nome é obrigatório." }, { status: 400 });
  }

  if (typeof email !== "string" || !email.trim()) {
    console.warn("[Auth][Register] E-mail inválido informado.");
    return Response.json({ message: "E-mail é obrigatório." }, { status: 400 });
  }

  if (typeof password !== "string" || password.length < 8) {
    console.warn("[Auth][Register] Senha não atende aos requisitos mínimos.");
    return Response.json(
      { message: "Senha deve ter pelo menos 8 caracteres." },
      { status: 400 },
    );
  }

  if (findUserByEmail(email)) {
    console.warn("[Auth][Register] Tentativa de cadastro com e-mail já existente.", {
      email,
    });
    return Response.json(
      { message: "E-mail já cadastrado." },
      { status: 409 },
    );
  }

  const user = createUser({
    name,
    email,
    password,
    role: "student",
    isTeacher: false,
  });

  console.info("[Auth][Register] Cadastro realizado com sucesso.", {
    userId: user.id,
  });

  return Response.json(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      role: user.role,
    },
    { status: 201 },
  );
}
