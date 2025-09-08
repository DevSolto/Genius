import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Nome do cookie que armazena o token JWT
const TOKEN_COOKIE = "access_token";

// Rotas públicas (não exigem autenticação)
const PUBLIC_PATHS = ["/login", "/register"] as const;

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Ignorar static e API (já excluídos também via matcher abaixo)
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico") {
    return NextResponse.next();
  }

  const token = req.cookies.get(TOKEN_COOKIE)?.value;
  const isAuthenticated = Boolean(token);
  const onPublic = isPublicPath(pathname);

  // Não autenticado tentando acessar página privada -> redireciona para login
  if (!isAuthenticated && !onPublic) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Autenticado acessando páginas públicas -> redireciona para home (ou dashboard)
  if (isAuthenticated && onPublic) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// Aplica o middleware a todas as rotas, exceto assets e API
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|api).*)",
  ],
};
