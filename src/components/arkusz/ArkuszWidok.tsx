// Pełny arkusz próbny: treści renderowane na serwerze (KaTeX, rysunki), przebieg w komponencie klienta.
import { idPowtorki } from "@/lib/idPowtorki";
import { krokLekcji, lekcjaPoId } from "@/lib/kurs";
import type { Lekcja } from "@/lib/typy";
import { TrescZadania, przyciskTryg, trescOtwartego } from "../LekcjaWidok";
import Md from "../Md";
import Szkic from "../Szkic";
import ArkuszKlient, { type ZadanieArkusza } from "./ArkuszKlient";

/** Numery jak w arkuszu CKE: zadania ze wspólnym wstępem dostają 12.1, 12.2, 12.3. */
function numery(l: Lekcja) {
  const wynik: string[] = [];
  let nr = 0, pod = 0;
  l.exercises.forEach((z, i) => {
    const wspolny = z.stem !== undefined;
    const dalszy = wspolny && l.exercises[i - 1]?.stem === z.stem;
    if (!dalszy) { nr++; pod = 0; }
    pod++;
    wynik.push(wspolny ? `${nr}.${pod}` : `${nr}`);
  });
  return wynik;
}

export default function ArkuszWidok({ lekcja }: { lekcja: Lekcja }) {
  const nr = numery(lekcja);
  const zadania = lekcja.exercises.map((z, i): ZadanieArkusza => {
    const doNauki = z.lesson ? lekcjaPoId(z.lesson) : undefined;
    const krok = z.lesson ? krokLekcji(z.lesson) : undefined;
    if (!doNauki || !krok) throw new Error(`Arkusz ${lekcja.id}, zadanie ${z.id}: nieznana lekcja „${z.lesson}”`);
    const wspolne = {
      id: z.id,
      idPowtorki: idPowtorki(lekcja.id, "z", z.id),
      numer: nr[i],
      punkty: z.points,
      wstep: z.stem && lekcja.exercises[i - 1]?.stem !== z.stem ? (
        <><Md>{z.stem}</Md>{z.stemFigure && <div className="my-3"><Szkic szkic={z.stemFigure} /></div>}</>
      ) : undefined,
      tresc: <TrescZadania z={z} bezWstepu />,
      nauka: { tytul: doNauki.lekcja.title, href: doNauki.href, krok: krok.numer, tytulKroku: krok.tytul },
    };
    switch (z.type) {
      case "closed":
        return { ...wspolne, rodzaj: "abcd", opcje: Object.fromEntries(Object.entries(z.options).map(([k, v]) => [k, <Md inline key={k}>{v}</Md>])), poprawne: [z.answer], wyjasnienie: <Md>{z.explanation}</Md> };
      case "multi":
        return { ...wspolne, rodzaj: "dwie", opcje: Object.fromEntries(Object.entries(z.options).map(([k, v]) => [k, <Md inline key={k}>{v}</Md>])), poprawne: z.answers, wyjasnienie: <Md>{z.explanation}</Md> };
      case "truefalse":
        return { ...wspolne, rodzaj: "pf", zdania: z.statements.map((s, j) => ({ tresc: <Md inline key={j}>{s.text}</Md>, prawda: s.answer })), wyjasnienie: <Md>{z.explanation}</Md> };
      case "extended": {
        const { wynik, kroki, odpowiedz, kryteria } = trescOtwartego(z);
        return { ...wspolne, rodzaj: "otwarte", wynik, kroki, odpowiedz, kryteria };
      }
      default:
        throw new Error(`Arkusz ${lekcja.id}, zadanie ${z.id}: typ „${z.type}” nie występuje w arkuszach`);
    }
  });
  const suma = zadania.reduce((s, z) => s + z.punkty, 0);
  if (suma !== lekcja.arkusz?.punkty) throw new Error(`Arkusz ${lekcja.id}: zadania mają razem ${suma} pkt, a nie ${lekcja.arkusz?.punkty}`);
  return <ArkuszKlient id={lekcja.id} zadania={zadania} minuty={lekcja.arkusz.minuty} tablica={przyciskTryg} />;
}
