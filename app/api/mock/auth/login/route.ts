import { findUserByEmail, verifyPassword } from "@/lib/mock-db";
import { signToken } from "@/lib/mock-auth";

export async function POST(req: Request) {
  console.info("[Auth][Login] Requisição de login recebida.");
  let body: unknown;

  try {
    body = await req.json();
    console.info("[Auth][Login] Payload JSON parseado com sucesso.");
  } catch {
    console.warn("[Auth][Login] Falha ao interpretar JSON do payload.");
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    console.warn("[Auth][Login] Payload não é um objeto válido.");
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  const { email, password } = body as {
    email?: unknown;
    password?: unknown;
  };

  if (typeof email !== "string" || typeof password !== "string") {
    console.warn("[Auth][Login] Campos obrigatórios ausentes ou inválidos.");
    return Response.json(
      { message: "Informe e-mail e senha válidos." },
      { status: 400 },
    );
  }

  console.info("[Auth][Login] Validando credenciais para o e-mail informado.", {
    email,
  });

  const user = findUserByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    console.warn("[Auth][Login] Credenciais inválidas para o e-mail informado.", {
      email,
    });
    return Response.json({ message: "Credenciais inválidas." }, { status: 401 });
  }

  const accessToken = signToken(user);

  console.info("[Auth][Login] Login realizado com sucesso.", {
    userId: user.id,
  });

  return Response.json({ access_token: accessToken });
}
