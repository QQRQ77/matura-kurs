"use client";

import Link from "next/link";
import { useActionState } from "react";
import { zarejestruj, type StanFormularza } from "@/app/auth/actions";
import { Komunikat, Pole, Przycisk } from "./Pola";

export function FormularzRejestracji() {
  const [stan, akcja] = useActionState<StanFormularza, FormData>(zarejestruj, {});

  if (stan.info)
    return (
      <div className="space-y-4">
        <Komunikat info={stan.info} />
        <Link href="/logowanie" className="block text-center font-medium text-indigo-700 hover:underline">
          Przejdź do logowania
        </Link>
      </div>
    );

  return (
    <form action={akcja} className="space-y-4">
      <Komunikat blad={stan.blad} />
      <Pole etykieta="Imię lub ksywka" name="imie" autoComplete="given-name" maxLength={40} required defaultValue={stan.imie} />
      <Pole etykieta="E-mail" name="email" type="email" autoComplete="email" required defaultValue={stan.email} />
      <Pole
        etykieta="Hasło"
        name="haslo"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        podpowiedz="Co najmniej 8 znaków."
      />
      <Pole etykieta="Powtórz hasło" name="haslo2" type="password" autoComplete="new-password" minLength={8} required />
      <label className="flex items-start gap-2 text-sm text-slate-600">
        <input type="checkbox" name="zgoda" required defaultChecked={stan.zgoda} className="mt-1" />
        <span>Zgadzam się na przechowywanie mojego e-maila i imienia, żeby kurs mógł zapamiętać moje postępy.</span>
      </label>
      <Przycisk czekaj="Zakładam konto…">Załóż konto</Przycisk>
      <p className="text-center text-sm text-slate-600">
        Masz już konto?{" "}
        <Link href="/logowanie" className="font-medium text-indigo-700 hover:underline">
          Zaloguj się
        </Link>
      </p>
    </form>
  );
}
