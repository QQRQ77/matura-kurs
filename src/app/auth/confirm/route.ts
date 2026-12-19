import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { supabaseSerwer } from "@/lib/supabase/server";

/**
 * Link z e-maila (potwierdzenie konta, reset hasła).
 * Obsługuje oba formaty: ?code=… (domyślny szablon Supabase, PKCE)
 * oraz ?token_hash=…&type=… (szablon z {{ .TokenHash }} – działa też na innym urządzeniu).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const nextParam = searchParams.get("next") ?? "/konto";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/konto";

  if (supabaseSkonfigurowany) {
    const supabase = await supabaseSerwer();
    const code = searchParams.get("code");
    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") as EmailOtpType | null;

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}${next}`);
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
      if (!error) return NextResponse.redirect(`${origin}${type === "recovery" ? "/haslo/nowe" : next}`);
    }
  }

  return NextResponse.redirect(`${origin}/logowanie?blad=link`);
}
