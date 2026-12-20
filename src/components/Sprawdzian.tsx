"use client";

import { useState, type ReactNode } from "react";
import type { EtapWidok } from "./Prowadzone";
import { ZadanieSprawdzianu, type Meta } from "./zadania";

/** Zadanie z bazy, już wyrenderowane po stronie serwera (KaTeX, rysunki). */
export type ZadanieBazy = {
  id: string;
  meta: Omit<Meta, "numer">;
  tresc: ReactNode;
  etapy: EtapWidok[];
  kroki: ReactNode[];
  odpowiedz: ReactNode;
};

function losuj(n: number, k: number) {
  const ind = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ind[i], ind[j]] = [ind[j], ind[i]];
  }
  return ind.slice(0, k).sort((a, b) => a - b);
}

/** Sprawdzian modułu: losuje kilka zadań z bazy i podsumowuje kroki rozwiązane samodzielnie. */
/** Możliwe liczby zadań w zestawie (gdy `wybor`), przycięte do wielkości bazy; ostatnia opcja to cała baza. */
function opcjeLiczby(n: number, ile: number) {
  const opcje = new Set([...[5, 10, 15, 20, 30].filter((k) => k < n), Math.min(ile, n), n]);
  return [...opcje].sort((a, b) => a - b);
}

/** Sprawdzian modułu: losuje kilka zadań z bazy i podsumowuje kroki rozwiązane samodzielnie.
 *  `wybor` – uczeń sam wybiera, ile zadań wylosować (domyślnie `ile`). */
export default function Sprawdzian({ zadania, ile: domyslnie, zrodla, wybor = false, baza }: { zadania: ZadanieBazy[]; ile: number; zrodla: string; wybor?: boolean; baza?: number }) {
  const [ile, setIle] = useState(Math.min(domyslnie, zadania.length));
  const [zestaw, setZestaw] = useState<number[] | null>(null);
  const [runda, setRunda] = useState(0);
  const [wyniki, setWyniki] = useState<Record<string, number>>({});

  const nowy = (k = ile) => {
    setZestaw(losuj(zadania.length, Math.min(k, zadania.length)));
    setWyniki({});
    setRunda((r) => r + 1);
  };

  const wybierz = wybor && (
    <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Liczba zadań w zestawie">
      <span className="text-sm font-semibold text-slate-700">Liczba zadań:</span>
      {opcjeLiczby(zadania.length, domyslnie).map((k) => (
        <button key={k} type="button" aria-pressed={k === ile} onClick={() => setIle(k)}
          className={`rounded-lg border-2 px-3 py-1 text-sm font-semibold ${k === ile ? "border-indigo-700 bg-indigo-700 text-white" : "border-indigo-200 bg-white text-indigo-800 hover:border-indigo-400"}`}>
          {k === zadania.length ? (baza && baza > k ? k : `wszystkie (${k})`) : k}
        </button>
      ))}
    </div>
  );

  if (!zestaw)
    return (
      <div className="rounded-xl border-2 border-indigo-200 bg-white p-6">
        <p className="text-lg font-semibold">Baza: {baza ?? zadania.length} zadań wzorowanych na typach zadań z {zrodla}.</p>
        <p className="mt-2 text-slate-600">
          Wylosujemy {ile} z nich. Rozwiąż każde na kartce, a potem wpisuj wyniki kolejnych kroków. Na końcu zobaczysz,
          ile kroków udało Ci się zrobić samodzielnie.
        </p>
        {wybierz}
        <button type="button" onClick={() => nowy()} className="mt-4 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
          🎲 Losuj zestaw {ile} zadań
        </button>
      </div>
    );

  const wybrane = zestaw.map((i) => zadania[i]);
  const wszystkieKroki = wybrane.reduce((s, z) => s + z.etapy.length, 0);
  const gotowe = wybrane.filter((z) => wyniki[z.id] !== undefined).length;
  const samodzielnie = wybrane.reduce((s, z) => s + (wyniki[z.id] ?? 0), 0);
  const procent = Math.round((100 * samodzielnie) / wszystkieKroki);

  return (
    <div key={runda}>
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-indigo-50 p-4">
        <p className="font-semibold text-indigo-900">
          Zestaw {runda}: ukończone zadania {gotowe} z {wybrane.length}
        </p>
        <button type="button" onClick={() => nowy()} className="ml-auto rounded-lg border-2 border-indigo-700 px-3 py-1.5 text-sm font-semibold text-indigo-800">
          🎲 Losuj nowy zestaw ({ile})
        </button>
        {wybierz && <div className="w-full [&>div]:mt-0">{wybierz}</div>}
      </div>

      {wybrane.map((z, i) => (
        <ZadanieSprawdzianu key={`${runda}-${z.id}`} {...z.meta} numer={i + 1} tresc={z.tresc} etapy={z.etapy} kroki={z.kroki}
          odpowiedz={z.odpowiedz} onKoniec={(s) => setWyniki((w) => ({ ...w, [z.id]: s }))} />
      ))}

      {gotowe === wybrane.length && (
        <div role="status" className={`mt-6 rounded-xl p-6 ${procent >= 70 ? "bg-emerald-50 text-emerald-900" : procent >= 40 ? "bg-amber-50 text-amber-900" : "bg-rose-50 text-rose-900"}`}>
          <p className="text-xl font-bold">
            Wynik: {samodzielnie} z {wszystkieKroki} kroków samodzielnie ({procent}%)
          </p>
          <p className="mt-2">
            {procent >= 70
              ? "Materiał opanowany. Możesz przejść dalej, a za kilka dni wylosuj jeszcze jeden zestaw."
              : procent >= 40
                ? "Jest dobrze, ale wróć do kroków, w których się pomyliłeś, i wylosuj nowy zestaw."
                : "Wróć do lekcji, przejrzyj przykłady krok po kroku i spróbuj ponownie."}
          </p>
          <button type="button" onClick={() => nowy()} className="mt-4 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white">
            🎲 Losuj nowy zestaw
          </button>
        </div>
      )}
    </div>
  );
}
