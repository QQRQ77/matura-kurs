"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { supabaseSerwer } from "@/lib/supabase/server";

export type StanFormularza = { blad?: string; info?: string; email?: string; imie?: string; zgoda?: boolean };

const NIE_SKONFIGUROWANE = "Konta nie są jeszcze włączone na tej stronie. Spróbuj później.";

/** Komunikaty Supabase po polsku. */
function poPolsku(blad: { code?: string; message: string; status?: number }): string {
  // Pełny błąd trafia do logów Vercel (Logs → Functions).
  console.error("[supabase auth]", blad.code ?? "-", blad.status ?? "-", blad.message);
  switch (blad.code) {
    case "invalid_credentials":
      return "Nieprawidłowy e-mail lub hasło.";
    case "email_not_confirmed":
      return "Najpierw potwierdź adres e-mail – kliknij link w wiadomości, którą do Ciebie wysłaliśmy.";
    case "user_already_exists":
    case "email_exists":
      return "Konto z tym adresem e-mail już istnieje. Zaloguj się.";
    case "weak_password":
      return "Hasło jest za słabe. Użyj co najmniej 8 znaków, w tym liter i cyfr.";
    case "email_address_invalid":
      return "Ten adres e-mail wygląda na nieprawidłowy.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Za dużo prób w krótkim czasie. Odczekaj kilka minut i spróbuj ponownie.";
    case "same_password":
      return "Nowe hasło musi się różnić od poprzedniego.";
    case "signup_disabled":
      return "Rejestracja jest chwilowo wyłączona.";
    case "email_address_not_authorized":
      return "Na razie nie możemy wysłać maila na ten adres. Spróbuj z innym adresem albo napisz do autora kursu.";
    case "email_provider_disabled":
      return "Logowanie przez e-mail jest wyłączone w ustawieniach Supabase.";
    case "unexpected_failure":
      return "Błąd bazy danych przy zakładaniu konta. Spróbuj ponownie za chwilę. (kod: unexpected_failure)";
    default:
      return `Coś poszło nie tak. Spróbuj ponownie za chwilę. (kod: ${blad.code ?? blad.status ?? "brak"})`;
  }
}

/** Dozwolone są tylko przekierowania wewnątrz strony. */
function bezpiecznyCel(cel: FormDataEntryValue | null): string {
  const s = typeof cel === "string" ? cel : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/konto";
}

async function adresStrony(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : (process.env.NEXT_PUBLIC_SITE_URL ?? "");
}

const tekst = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function zaloguj(_: StanFormularza, fd: FormData): Promise<StanFormularza> {
  if (!supabaseSkonfigurowany) return { blad: NIE_SKONFIGUROWANE };
  const email = tekst(fd, "email");
  const haslo = String(fd.get("haslo") ?? "");
  if (!email || !haslo) return { blad: "Wpisz e-mail i hasło.", email };

  const supabase = await supabaseSerwer();
  const { error } = await supabase.auth.signInWithPassword({ email, password: haslo });
  if (error) return { blad: poPolsku(error), email };
  redirect(bezpiecznyCel(fd.get("next")));
}

export async function zarejestruj(_: StanFormularza, fd: FormData): Promise<StanFormularza> {
  if (!supabaseSkonfigurowany) return { blad: NIE_SKONFIGUROWANE };
  const imie = tekst(fd, "imie").slice(0, 40);
  const email = tekst(fd, "email");
  const haslo = String(fd.get("haslo") ?? "");
  const haslo2 = String(fd.get("haslo2") ?? "");
  const zgoda = Boolean(fd.get("zgoda"));
  if (!imie) return { blad: "Wpisz swoje imię (albo ksywkę).", email, imie, zgoda };
  if (!email) return { blad: "Wpisz adres e-mail.", email, imie, zgoda };
  if (haslo.length < 8) return { blad: "Hasło musi mieć co najmniej 8 znaków.", email, imie, zgoda };
  if (haslo !== haslo2) return { blad: "Hasła nie są takie same.", email, imie, zgoda };
  if (!zgoda) return { blad: "Zaznacz zgodę na przechowywanie danych konta.", email, imie, zgoda };

  const supabase = await supabaseSerwer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: haslo,
    options: {
      data: { imie },
      emailRedirectTo: `${await adresStrony()}/auth/confirm?next=/konto`,
    },
  });
  if (error) return { blad: poPolsku(error), email, imie, zgoda };

  // Gdy potwierdzanie e-maila jest wyłączone, Supabase od razu loguje.
  if (data.session) redirect("/konto");
  return {
    info: `Wysłaliśmy wiadomość na ${email}. Kliknij link w niej, żeby potwierdzić konto. Jeśli jej nie widzisz, zajrzyj do spamu.`,
  };
}

export async function przypomnijHaslo(_: StanFormularza, fd: FormData): Promise<StanFormularza> {
  if (!supabaseSkonfigurowany) return { blad: NIE_SKONFIGUROWANE };
  const email = tekst(fd, "email");
  if (!email) return { blad: "Wpisz adres e-mail.", email };

  const supabase = await supabaseSerwer();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await adresStrony()}/auth/confirm?next=/haslo/nowe`,
  });
  if (error && error.code?.startsWith("over_")) return { blad: poPolsku(error), email };
  // Ta sama odpowiedź bez względu na to, czy konto istnieje.
  return { info: `Jeśli konto ${email} istnieje, wysłaliśmy na nie link do ustawienia nowego hasła.` };
}

export async function ustawNoweHaslo(_: StanFormularza, fd: FormData): Promise<StanFormularza> {
  if (!supabaseSkonfigurowany) return { blad: NIE_SKONFIGUROWANE };
  const haslo = String(fd.get("haslo") ?? "");
  const haslo2 = String(fd.get("haslo2") ?? "");
  if (haslo.length < 8) return { blad: "Hasło musi mieć co najmniej 8 znaków." };
  if (haslo !== haslo2) return { blad: "Hasła nie są takie same." };

  const supabase = await supabaseSerwer();
  const { error } = await supabase.auth.updateUser({ password: haslo });
  if (error) return { blad: poPolsku(error) };
  redirect("/konto?haslo=zmienione");
}

export async function wyloguj() {
  if (supabaseSkonfigurowany) {
    const supabase = await supabaseSerwer();
    await supabase.auth.signOut();
  }
  redirect("/");
}
