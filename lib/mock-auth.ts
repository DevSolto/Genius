import jwt from "jsonwebtoken";

import type { MockUser } from "./mock-db";

const MOCK_AUTH_SECRET = "mock-auth-secret";

export type MockAuthTokenPayload = {
  sub: string;
  name: string;
  email: string;
  isTeacher: boolean;
  iat?: number;
  exp?: number;
};

export function signToken(user: MockUser): string {
  const payload: MockAuthTokenPayload = {
    sub: String(user.id),
    name: user.name,
    email: user.email,
    isTeacher: user.isTeacher,
  };

  return jwt.sign(payload, MOCK_AUTH_SECRET, {
    expiresIn: "1h",
  });
}

export function verifyToken(token: string): MockAuthTokenPayload {
  return jwt.verify(token, MOCK_AUTH_SECRET) as MockAuthTokenPayload;
}

export type RequireAuthSuccess = {
  user: MockAuthTokenPayload;
  token: string;
};

export type RequireAuthFailure = {
  response: Response;
};

export type RequireAuthResult = RequireAuthSuccess | RequireAuthFailure;

function extractBearerToken(req: Request): string | undefined {
  const authorization = req.headers.get("authorization");

  if (!authorization) {
    return undefined;
  }

  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

export function requireAuth(req: Request): RequireAuthResult {
  const token = extractBearerToken(req);

  if (!token) {
    console.warn("[Auth][Middleware] Token de autenticação ausente na requisição.");
    return {
      response: Response.json(
        { message: "Token de autenticação não informado." },
        { status: 401 },
      ),
    };
  }

  try {
    const user = verifyToken(token);
    console.info("[Auth][Middleware] Token validado com sucesso.", { sub: user.sub });
    return { user, token };
  } catch (error) {
    const message =
      error instanceof Error && error.name === "TokenExpiredError"
        ? "Token expirado."
        : "Token inválido.";

    console.warn("[Auth][Middleware] Falha na validação do token.", { error });
    return {
      response: Response.json({ message }, { status: 403 }),
    };
  }
}
