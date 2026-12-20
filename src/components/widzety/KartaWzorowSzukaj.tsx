"use client";

import { useState } from "react";

/** Gra „Gdzie to jest na karcie wzorów?”: uczeń wskazuje dział karty CKE, w którym szukać potrzebnego wzoru. */

const DZIALY = [
  "Wartość bezwzględna liczby", "Potęgi i pierwiastki", "Logarytmy", "Silnia. Współczynnik dwumianowy", "Wzór dwumianowy Newtona",
  "Wzory skróconego mnożenia", "Funkcja kwadratowa", "Ciągi", "Trygonometria", "Planimetria", "Geometria analityczna",
  "Stereometria", "Kombinatoryka", "Rachunek prawdopodobieństwa", "Parametry danych statystycznych", "Pochodna funkcji",
  "Tablica wartości funkcji trygonometrycznych",
];

/** dzial = numer działu karty (od 1); brak = wzoru nie ma na karcie */
const PYTANIA: { co: string; dzial: number | null; uwaga: string }[] = [
  { co: "objętość stożka", dzial: 12, uwaga: "Stereometria: pola i objętości wszystkich brył z matury." },
  { co: "n-ty wyraz ciągu geometrycznego", dzial: 8, uwaga: "Ciągi: arytmetyczny, geometryczny i procent składany." },
  { co: "współrzędne wierzchołka paraboli", dzial: 7, uwaga: "Funkcja kwadratowa: delta, miejsca zerowe, wierzchołek, postacie wzoru." },
  { co: "środek odcinka o danych końcach", dzial: 11, uwaga: "Geometria analityczna: długość i środek odcinka, proste, okrąg." },
  { co: "wartość sin 35°", dzial: 17, uwaga: "Ostatnia strona karty: tablica wartości sin, cos i tg dla kątów od 0° do 90°." },
  { co: "logarytm iloczynu", dzial: 3, uwaga: "Logarytmy: definicja i wzory działań." },
  { co: "pole trójkąta z dwóch boków i kąta między nimi", dzial: 10, uwaga: "Planimetria: wzory na pole trójkąta, Pitagoras, okręgi i czworokąty." },
  { co: "kwadrat różnicy (a − b)²", dzial: 6, uwaga: "Wzory skróconego mnożenia." },
  { co: "odchylenie standardowe", dzial: 15, uwaga: "Parametry danych statystycznych: średnie, mediana, odchylenie standardowe." },
  { co: "prawdopodobieństwo klasyczne |A| / |Ω|", dzial: 14, uwaga: "Rachunek prawdopodobieństwa." },
  { co: "a do potęgi m razy a do potęgi n", dzial: 2, uwaga: "Potęgi i pierwiastki: wszystkie prawa działań na potęgach." },
  { co: "pole prostokąta", dzial: null, uwaga: "Takiego wzoru na karcie nie ma: pole prostokąta (a · b), kwadratu i obwody trzeba znać na pamięć." },
  { co: "jak obliczyć 20% z liczby", dzial: null, uwaga: "Procentów nie ma na karcie (jest tylko procent składany w Ciągach). 20% to 0,2 tej liczby." },
];

export default function KartaWzorowSzukaj() {
  const [nr, setNr] = useState(0);
  const [wybor, setWybor] = useState<number | null | undefined>(undefined);
  const [punkty, setPunkty] = useState(0);
  const koniec = nr >= PYTANIA.length;
  const p = PYTANIA[nr];

  const wybierz = (d: number | null) => {
    if (wybor !== undefined) return;
    setWybor(d);
    if (d === p.dzial) setPunkty((x) => x + 1);
  };
  const dalej = () => { setNr((n) => n + 1); setWybor(undefined); };
  const odNowa = () => { setNr(0); setWybor(undefined); setPunkty(0); };

  return (
    <div className="my-6 rounded-xl border-2 border-emerald-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-lg font-bold">🔎 Gdzie to jest na karcie wzorów?</p>
        <span className="ml-auto text-sm text-slate-600">{Math.min(nr + (wybor !== undefined ? 1 : 0), PYTANIA.length)}/{PYTANIA.length} · dobrze: {punkty}</span>
      </div>
      {koniec ? (
        <div className="mt-3">
          <p className="font-semibold">Wynik: {punkty} z {PYTANIA.length}.</p>
          <p className="mt-1 text-slate-700">
            {punkty >= 11 ? "Świetnie, znasz mapę karty. Na maturze znajdziesz wzór w kilka sekund." : "Przejrzyj jeszcze raz mapę działów powyżej i zagraj ponownie."}
          </p>
          <button type="button" onClick={odNowa} className="mt-3 rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">Zagraj jeszcze raz</button>
        </div>
      ) : (
        <>
          <p className="mt-3">Potrzebujesz wzoru: <b>{p.co}</b>. W którym dziale karty go szukasz?</p>
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {DZIALY.map((d, i) => {
              const n = i + 1;
              let styl = "border-slate-200 hover:border-emerald-400 hover:bg-emerald-50";
              if (wybor !== undefined && n === p.dzial) styl = "border-emerald-500 bg-emerald-50";
              else if (wybor === n) styl = "border-rose-500 bg-rose-50";
              else if (wybor !== undefined) styl = "border-slate-200 opacity-50";
              return (
                <button key={n} type="button" disabled={wybor !== undefined} onClick={() => wybierz(n)}
                  className={`flex items-center gap-2 rounded-lg border-2 px-2 py-1.5 text-left text-sm transition ${styl}`}>
                  <span className="w-6 shrink-0 text-center font-bold text-slate-500">{n}</span>{d}
                </button>
              );
            })}
            <button type="button" disabled={wybor !== undefined} onClick={() => wybierz(null)}
              className={`rounded-lg border-2 border-dashed px-2 py-1.5 text-left text-sm font-semibold transition ${wybor !== undefined && p.dzial === null ? "border-emerald-500 bg-emerald-50" : wybor === null ? "border-rose-500 bg-rose-50" : "border-slate-300 hover:bg-slate-50"}`}>
              ✋ Nie ma go na karcie
            </button>
          </div>
          {wybor !== undefined && (
            <div role="status" className={`mt-3 rounded-lg p-3 ${wybor === p.dzial ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
              <p className="font-semibold">{wybor === p.dzial ? "Dobrze!" : p.dzial ? `Nie. To dział ${p.dzial}: ${DZIALY[p.dzial - 1]}.` : "Nie. Tego wzoru nie ma na karcie."}</p>
              <p className="mt-1 text-sm">{p.uwaga}</p>
              <button type="button" onClick={dalej} className="mt-2 rounded-lg bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white">
                {nr + 1 < PYTANIA.length ? "Następne →" : "Zobacz wynik"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
