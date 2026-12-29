// Wszystkie elementy lekcji, które mogą trafić do powtórek, wyrenderowane na serwerze (KaTeX, rysunki).
import type { ReactNode } from "react";
import { ZadanieWidok, maTryg, przyciskTryg } from "@/components/LekcjaWidok";
import Md from "@/components/Md";
import { PytanieSolo } from "@/components/Quiz";
import { SzkicPytania } from "@/components/Szkic";
import { Otwarte } from "@/components/zadania";
import { zadaniaBazy } from "./bank";
import { idPowtorki } from "./idPowtorki";
import { lekcjaPoId, liczbaElementowLekcji } from "./kurs";
import { lekcje } from "@/content/lekcje";
import type { Lekcja } from "./typy";

export type ElementPowtorki = { id: string; widok: ReactNode };

/** Lekcja w spisie powtórek: tytuł, adresy i liczba elementów, które mogą trafić do powtórek. */
export type LekcjaPowtorek = { id: string; tytul: string; sciezka: boolean; dzial: string; href: string; ile: number };

const liczbaElementow = liczbaElementowLekcji;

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
              rysunek: q.sketch && <SzkicPytania szkic={q.sketch} />,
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
    widok: <ZadanieWidok z={z} numer={i + 1} katalog={l.formulas} lekcjaId={l.id} etykieta={l.arkusz ? `Zadanie z arkusza ${l.arkusz.numer}` : `Zadanie ${i + 1} z lekcji`} />,
  }));
  const bank = zadaniaBazy([l]).map(({ meta, tresc, wynik, etapy, kroki, odpowiedz, kryteria }) => ({
    id: meta.idPowtorki!,
    widok: (
      <Otwarte {...meta} {...{ tresc, wynik, etapy, kroki, odpowiedz, kryteria }} numer={0} etykieta="Zadanie ze sprawdzianu" />
    ),
  }));
  return [...quizy, ...zadania, ...bank];
}
