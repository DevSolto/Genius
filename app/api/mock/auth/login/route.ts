import { findUserByEmail, verifyPassword } from "@/lib/mock-db";
import { signToken } from "@/lib/mock-auth";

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

  const { email, password } = body as {
    email?: unknown;
    password?: unknown;
  };

  if (typeof email !== "string" || typeof password !== "string") {
    return Response.json(
      { message: "Informe e-mail e senha válidos." },
      { status: 400 },
    );
  }

  const user = findUserByEmail(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return Response.json({ message: "Credenciais inválidas." }, { status: 401 });
  }

  const accessToken = signToken(user);

  return Response.json({ access_token: accessToken });
}
