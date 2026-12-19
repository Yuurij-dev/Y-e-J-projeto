import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";

const GUEST_ONLY = ["/entrar", "/criar-conta", "/recuperar-senha"];
const PUBLIC = ["/", ...GUEST_ONLY];
const PUBLIC_PREFIXES = ["/auth/", "/convite/"];

/** Renova a sessão e faz a triagem inicial. A autorização de verdade acontece
 *  em lib/auth/session.ts e, por fim, na RLS do banco. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  const isPublic = PUBLIC.includes(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
  if (!signedIn && !isPublic) {
    return redirectTo(`/entrar?next=${encodeURIComponent(pathname + search)}`);
  }
  if (signedIn && request.method === "GET" && GUEST_ONLY.includes(pathname)) {
    return redirectTo("/cantinho");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|favicon.ico|robots.txt|ornaments/).*)"],
};
