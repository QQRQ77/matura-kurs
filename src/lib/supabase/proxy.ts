import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

/** Strony tylko dla zalogowanych. */
const CHRONIONE = ["/konto", "/haslo/nowe"];

/** Odświeża sesję Supabase przy każdym żądaniu i pilnuje stron chronionych. */
export async function odswiezSesje(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  // Nic nie wstawiać między createServerClient a getClaims – to odświeża token.
  const { data } = await supabase.auth.getClaims();
  const zalogowany = Boolean(data?.claims?.sub);

  const { pathname, search } = request.nextUrl;
  if (!zalogowany && CHRONIONE.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/logowanie";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    const redirect = NextResponse.redirect(url);
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    return redirect;
  }

  return response;
}
