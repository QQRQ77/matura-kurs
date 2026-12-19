import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";

/** Klient Supabase dla komponentów serwerowych, akcji i route handlerów. */
export async function supabaseSerwer() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Wywołane z komponentu serwerowego – ciasteczka odświeża proxy.
        }
      },
    },
  });
}

export type Uzytkownik = { id: string; email: string; imie: string | null };

/** Zalogowany użytkownik (token sprawdzony przez Supabase) albo null. */
export async function aktualnyUzytkownik(): Promise<Uzytkownik | null> {
  const supabase = await supabaseSerwer();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    imie: typeof meta.imie === "string" && meta.imie ? meta.imie : null,
  };
}
