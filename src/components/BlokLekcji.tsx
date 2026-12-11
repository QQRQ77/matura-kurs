import type { Blok } from "@/lib/kurs";
import { TekstZWzorami, Wzor } from "./Math";
import ZadanieABCD from "./ZadanieABCD";

export default function BlokLekcji({ blok }: { blok: Blok }) {
  switch (blok.typ) {
    case "naglowek":
      return <h2 className="mt-10 mb-3 text-2xl font-bold">{blok.tekst}</h2>;
    case "tekst":
      return (
        <p className="my-3 leading-7">
          <TekstZWzorami tekst={blok.tekst} />
        </p>
      );
    case "wzor":
      return (
        <figure className="my-4 rounded-lg bg-indigo-50 px-4 py-2">
          <Wzor tex={blok.tex} />
          {blok.opis && <figcaption className="pb-2 text-center text-sm text-slate-600">{blok.opis}</figcaption>}
        </figure>
      );
    case "przyklad":
      return (
        <div className="my-4 rounded-lg border-l-4 border-amber-400 bg-amber-50 p-4">
          <p className="font-semibold">{blok.tytul}</p>
          <p className="mt-1">
            <TekstZWzorami tekst={blok.tresc} />
          </p>
          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-medium text-amber-800">Pokaż rozwiązanie</summary>
            <p className="mt-2">
              <TekstZWzorami tekst={blok.rozwiazanie} />
            </p>
          </details>
        </div>
      );
    case "zadanie":
      return (
        <ZadanieABCD
          tresc={<TekstZWzorami tekst={blok.tresc} />}
          odpowiedzi={blok.odpowiedzi.map((o, i) => (
            <TekstZWzorami key={i} tekst={o} />
          ))}
          poprawna={blok.poprawna}
          wyjasnienie={<TekstZWzorami tekst={blok.wyjasnienie} />}
        />
      );
  }
}
