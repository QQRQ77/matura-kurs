"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { WyborABCD, liczba, pasuje, type PoleOdpowiedzi } from "./Prowadzone";
import { useLosowaKolejnosc } from "@/lib/useLosowaKolejnosc";

/** Jedna część wyniku końcowego; bez `pytanie` pokazujemy neutralne polecenie, żeby nie podpowiadać sposobu. */
export type PytanieWyniku = PoleOdpowiedzi & { pytanie?: ReactNode };

type Odpowiedz = string | number | undefined;

/** Wybór ABCD w losowej kolejności. */
function LosowyWybor(props: Omit<ComponentProps<typeof WyborABCD>, "kolejnosc">) {
  const { kolejnosc } = useLosowaKolejnosc(props.e.opcje.length);
  return <WyborABCD {...props} kolejnosc={kolejnosc} />;
}

/** Sprawdzenie samego wyniku końcowego. Przy złym wyniku nie zdradzamy odpowiedzi, tylko proponujemy kroki. */
export default function WynikKoncowy({ pytania, onDobrze, onKroki }: { pytania: PytanieWyniku[]; onDobrze: (zaPierwszymRazem: boolean) => void; onKroki: () => void }) {
  const id = useId();
  const [odpowiedzi, setOdpowiedzi] = useState<Odpowiedz[]>(() => pytania.map(() => undefined));
  /** wynik ostatniego sprawdzenia każdej części; null = jeszcze niesprawdzona albo zmieniona */
  const [oceny, setOceny] = useState<(boolean | null)[]>(() => pytania.map(() => null));
  const [bylBlad, setBylBlad] = useState(false);
  const [brak, setBrak] = useState(false);

  // Złego wyboru ABCD nie da się poprawić, bo klikanie po kolei zdradziłoby odpowiedź.
  const zablokowane = pytania.some((p, i) => p.rodzaj === "wybor" && oceny[i] === false);
  const zly = oceny.some((o) => o === false);

  const zmien = (i: number, o: Odpowiedz) => {
    setOdpowiedzi((v) => v.map((x, k) => (k === i ? o : x)));
    setOceny((v) => v.map((x, k) => (k === i ? null : x)));
    setBrak(false);
  };
  const sprawdz = () => {
    const wartosci = pytania.map((p, i) => {
      const o = odpowiedzi[i];
      return p.rodzaj === "wybor" ? (typeof o === "number" ? o : null) : liczba(String(o ?? ""));
    });
    if (wartosci.some((w) => w === null)) return setBrak(true);
    const nowe = pytania.map((p, i) => (p.rodzaj === "wybor" ? wartosci[i] === p.poprawna : pasuje(wartosci[i]!, p)));
    setOceny(nowe);
    if (nowe.every(Boolean)) onDobrze(!bylBlad);
    else setBylBlad(true);
  };

  return (
    <form className="rounded-lg bg-indigo-50 p-4" onSubmit={(ev) => { ev.preventDefault(); sprawdz(); }}>
      <p className="text-sm text-indigo-900">✍️ Rozwiąż zadanie na kartce, a potem podaj wynik końcowy.</p>
      {pytania.map((p, i) => (
        <div key={i} data-pole={`final[${i}]`} className="mt-3">
          <div id={`${id}-${i}`} data-pole="question" className="font-medium">
            {p.pytanie ?? (p.rodzaj === "liczba" ? "Wpisz wynik końcowy:" : "Wybierz wynik końcowy:")}
          </div>
          {p.rodzaj === "wybor" ? (
            <div role="group" aria-labelledby={`${id}-${i}`}>
              <LosowyWybor e={p} zablokowane={zablokowane} wybrana={odpowiedzi[i] as number | undefined} onWybor={(j) => zmien(i, j)}
                styl={(j) =>
                  j !== odpowiedzi[i] ? `border-slate-300 bg-white ${zablokowane ? "opacity-60" : "hover:border-indigo-400"}`
                  : oceny[i] === null ? "border-indigo-600 bg-white"
                  : oceny[i] ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"} />
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {p.przed}
              <input value={(odpowiedzi[i] as string | undefined) ?? ""} onChange={(ev) => zmien(i, ev.target.value)} disabled={zablokowane}
                autoComplete="off" aria-labelledby={`${id}-${i}`} aria-invalid={oceny[i] === false}
                className={`w-32 rounded-lg border-2 px-3 py-1.5 focus:border-indigo-500 focus:outline-none ${oceny[i] === null ? "border-slate-300 bg-white" : oceny[i] ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`} />
              {p.po}
            </div>
          )}
        </div>
      ))}
      {pytania.some((p) => p.rodzaj === "liczba") && (
        <p className="mt-2 text-xs text-slate-600">Możesz wpisać liczbę z przecinkiem albo ułamek, np. 2,5 lub 5/2.</p>
      )}
      {brak && <p role="status" className="mt-3 text-sm font-medium text-rose-800">{pytania.length > 1 ? "Uzupełnij wszystkie odpowiedzi." : "Najpierw podaj wynik."}</p>}
      {!zablokowane && !zly && (
        <button type="submit" className="mt-4 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">
          {bylBlad ? "Sprawdź ponownie" : "Sprawdź wynik"}
        </button>
      )}
      {bylBlad && (
        <div role="status" className={zly ? "mt-4 rounded-md bg-rose-50 p-3 text-rose-900" : "mt-3"}>
          {zly && (
            <p className="mb-3 text-sm">
              <b>To jeszcze nie ten wynik.</b>{" "}
              {pytania.length > 1 && "Błędną część zaznaczyliśmy na czerwono. "}
              {zablokowane ? "Rozwiąż zadanie krok po kroku i znajdź miejsce, w którym jest błąd." : "Popraw wynik, jeśli widzisz pomyłkę, albo rozwiąż zadanie krok po kroku."}
            </p>
          )}
          <button type="button" onClick={onKroki} className="rounded-lg border-2 border-indigo-700 bg-white px-4 py-2 font-semibold text-indigo-700 hover:bg-indigo-50">
            Rozwiąż krok po kroku
          </button>
        </div>
      )}
    </form>
  );
}
