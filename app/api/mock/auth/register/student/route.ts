import { createUser, findUserByEmail } from "@/lib/mock-db";

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  const { name, email, password } = body as {
    name?: unknown;
    email?: unknown;
    password?: unknown;
  };

  if (typeof name !== "string" || !name.trim()) {
    return Response.json({ message: "Nome é obrigatório." }, { status: 400 });
  }

  if (typeof email !== "string" || !email.trim()) {
    return Response.json({ message: "E-mail é obrigatório." }, { status: 400 });
  }

  if (typeof password !== "string" || password.length < 8) {
    return Response.json(
      { message: "Senha deve ter pelo menos 8 caracteres." },
      { status: 400 },
    );
  }

  if (findUserByEmail(email)) {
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
