import Link from "next/link";
import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { aktualnyUzytkownik } from "@/lib/supabase/server";

/** Prawa strona nagłówka: „Zaloguj się” albo imię zalogowanego ucznia. */
export async function MenuKonta() {
  if (!supabaseSkonfigurowany) return null;
  const u = await aktualnyUzytkownik();
  if (!u)
    return (
      <Link href="/logowanie" className="rounded-lg bg-indigo-700 px-3 py-1.5 font-medium text-white hover:bg-indigo-800">
        Zaloguj się
      </Link>
    );
  return (
    <Link href="/konto" className="rounded-lg border border-indigo-200 px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-50">
      {u.imie ?? "Moje konto"}
    </Link>
  );
}
