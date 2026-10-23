import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PUBLIC_PATHS = ["/login"];

/** E-mails que podem usar o Grimório (RPG_ALLOWED_EMAILS, separados por vírgula). Vazio = qualquer usuário logado. */
function allowedEmails(): string[] {
  return (process.env.RPG_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  const isPublic = PUBLIC_PATHS.some((path) => request.nextUrl.pathname.startsWith(path));

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // O projeto Supabase é compartilhado com outro sistema (cadastro público possível). Os dados do
  // Grimório já são protegidos por RLS (só o dono lê/grava); a lista de e-mails fecha também o acesso ao app.
  const allowed = allowedEmails();
  const authorized = !!user && (allowed.length === 0 || allowed.includes((user.email ?? "").toLowerCase()));

  if (user && !authorized) {
    await supabase.auth.signOut();
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("error", "Essa conta não tem permissão para usar o Grimório.");
    return NextResponse.redirect(loginUrl);
  }

  if (!user && !isPublic) {
    // rotas de API respondem 401 em vez de redirecionar
    if (request.nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (authorized && request.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|fonts).*)"],
};
