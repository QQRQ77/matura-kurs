import Md from "../Md";
import Szkic from "../Szkic";
import TestStartowyKlient, { type PytanieTestu } from "../diagnoza/TestStartowyKlient";
import dane from "@/content/diagnoza-test.json";
import { lekcjaPoId, sciezka } from "@/lib/kurs";
import type { Szkic as SzkicDane } from "@/lib/typy";

/** Test startowy ścieżki maturalnej: treści renderowane na serwerze (KaTeX), logika testu w komponencie klienta. */
export default function TestStartowy() {
  const pytania: PytanieTestu[] = (dane.pytania as (typeof dane.pytania[number] & { sketch?: SzkicDane })[]).map((p) => ({
    id: p.id,
    krok: p.krok,
    typ: p.typ,
    tresc: <><Md>{p.question}</Md>{p.sketch && <Szkic szkic={p.sketch} />}</>,
    opcje: p.options.map((o, j) => <Md inline key={j}>{o}</Md>),
    poprawna: p.answer,
    wyjasnienie: <Md inline>{p.explanation}</Md>,
  }));
  const kroki = sciezka
    .filter((k) => dane.pytania.some((p) => p.krok === k.numer))
    .map((k) => {
      const l = k.lekcje.map(lekcjaPoId).find((x) => x !== undefined);
      return { numer: k.numer, tytul: k.tytul, etap: k.etap ?? "", href: l?.href };
    });
  return <TestStartowyKlient pytania={pytania} kroki={kroki} wersja={dane.wersja} />;
}
