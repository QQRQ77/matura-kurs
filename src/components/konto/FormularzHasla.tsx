"use client";

import Link from "next/link";
import { useActionState } from "react";
import { przypomnijHaslo, ustawNoweHaslo, type StanFormularza } from "@/app/auth/actions";
import { Komunikat, Pole, Przycisk } from "./Pola";

export function FormularzPrzypomnienia() {
  const [stan, akcja] = useActionState<StanFormularza, FormData>(przypomnijHaslo, {});
  return (
    <form action={akcja} className="space-y-4">
      <Komunikat blad={stan.blad} info={stan.info} />
      <Pole etykieta="E-mail" name="email" type="email" autoComplete="email" required defaultValue={stan.email} />
      <Przycisk czekaj="Wysyłam…">Wyślij link</Przycisk>
      <Link href="/logowanie" className="block text-center text-sm text-indigo-700 hover:underline">
        Wróć do logowania
      </Link>
    </form>
  );
}

export function FormularzNowegoHasla() {
  const [stan, akcja] = useActionState<StanFormularza, FormData>(ustawNoweHaslo, {});
  return (
    <form action={akcja} className="space-y-4">
      <Komunikat blad={stan.blad} />
      <Pole etykieta="Nowe hasło" name="haslo" type="password" autoComplete="new-password" minLength={8} required podpowiedz="Co najmniej 8 znaków." />
      <Pole etykieta="Powtórz nowe hasło" name="haslo2" type="password" autoComplete="new-password" minLength={8} required />
      <Przycisk czekaj="Zapisuję…">Zapisz hasło</Przycisk>
    </form>
  );
}
