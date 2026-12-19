"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { zaloguj, type StanFormularza } from "@/app/auth/actions";
import { Komunikat, Pole, Przycisk } from "./Pola";

export function FormularzLogowania() {
  const params = useSearchParams();
  const [stan, akcja] = useActionState<StanFormularza, FormData>(zaloguj, {});
  const bladLinku =
    params.get("blad") === "link" ? "Link wygasł albo był już użyty. Zaloguj się lub poproś o nowy." : undefined;

  return (
    <form action={akcja} className="space-y-4">
      <input type="hidden" name="next" value={params.get("next") ?? "/konto"} />
      <Komunikat blad={stan.blad ?? bladLinku} />
      <Pole etykieta="E-mail" name="email" type="email" autoComplete="email" required defaultValue={stan.email} />
      <Pole etykieta="Hasło" name="haslo" type="password" autoComplete="current-password" required />
      <Przycisk czekaj="Loguję…">Zaloguj się</Przycisk>
      <div className="flex justify-between text-sm">
        <Link href="/haslo" className="text-indigo-700 hover:underline">
          Nie pamiętasz hasła?
        </Link>
        <Link href="/rejestracja" className="font-medium text-indigo-700 hover:underline">
          Załóż konto
        </Link>
      </div>
    </form>
  );
}
