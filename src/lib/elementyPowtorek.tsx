// Wszystkie elementy lekcji, które mogą trafić do powtórek, wyrenderowane na serwerze (KaTeX, rysunki).
import type { ReactNode } from "react";
import { ZadanieWidok, maTryg, przyciskTryg } from "@/components/LekcjaWidok";
import Md from "@/components/Md";
import { PytanieSolo } from "@/components/Quiz";
import { ZadanieSprawdzianu } from "@/components/zadania";
import { zadaniaBazy } from "./bank";
import { idPowtorki } from "./idPowtorki";
import { lekcjaPoId } from "./kurs";
import { lekcje } from "@/content/lekcje";
import type { Lekcja } from "./typy";

export type ElementPowtorki = { id: string; widok: ReactNode };

/** Lekcja w spisie powtórek: tytuł, adresy i liczba elementów, które mogą trafić do powtórek. */
export type LekcjaPowtorek = { id: string; tytul: string; sciezka: boolean; dzial: string; href: string; ile: number };

const liczbaElementow = (l: Lekcja) =>
  l.sections.reduce((n, s) => n + (s.quiz?.length ?? 0), 0) + l.exercises.length + (l.bank?.length ?? 0);

export function lekcjePowtorek(): LekcjaPowtorek[] {
  return lekcje
    .filter((l) => liczbaElementow(l) > 0)
    .map((l) => {
      const p = lekcjaPoId(l.id);
      return { id: l.id, tytul: l.title, sciezka: Boolean(l.sciezka), dzial: p?.modul.tytul ?? "", href: p?.href ?? "/", ile: liczbaElementow(l) };
    });
}

export function znajdzLekcjePowtorek(id: string) {
  return lekcje.find((l) => l.id === id && liczbaElementow(l) > 0);
}

export function elementyPowtorek(l: Lekcja): ElementPowtorki[] {
  const quizy = l.sections.flatMap((s, nr) =>
    (s.quiz ?? []).map((q) => {
      const id = idPowtorki(l.id, "q", q.id);
      return {
        id,
        widok: (
          <PytanieSolo etykieta={`Pytanie z quizu · część ${nr + 1}: ${s.title}`} pomoc={maTryg(q) ? przyciskTryg : undefined}
            p={{
              tresc: <Md inline>{q.question}</Md>,
              opcje: q.options.map((o, j) => <Md inline key={j}>{o}</Md>),
              poprawna: q.answer,
              wyjasnienie: <Md inline>{q.explanation}</Md>,
              idPowtorki: id,
            }} />
        ),
      };
    }),
  );
  const zadania = l.exercises.map((z, i) => ({
    id: idPowtorki(l.id, "z", z.id),
    widok: <ZadanieWidok z={z} numer={i + 1} katalog={l.formulas} lekcjaId={l.id} etykieta={`Zadanie ${i + 1} z lekcji`} />,
  }));
  const bank = zadaniaBazy([l]).map((z) => ({
    id: z.meta.idPowtorki!,
    widok: (
      <ZadanieSprawdzianu {...z.meta} numer={0} etykieta="Zadanie ze sprawdzianu" tresc={z.tresc} etapy={z.etapy} kroki={z.kroki} odpowiedz={z.odpowiedz} />
    ),
  }));
  return [...quizy, ...zadania, ...bank];
}
