"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { czyFiszka } from "@/lib/idPowtorki";
import { doPowtorkiDzis, synchronizujPowtorki, teoriaNaDzis, useStanPowtorek, type StanPowtorek } from "@/lib/powtorki";

function subskrybujMinute(cb: () => void) {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
}
/** Bieżąca minuta (0 na serwerze) – żeby liczniki odświeżały się same. */
export function useMinuta() {
  return useSyncExternalStore(subskrybujMinute, () => Math.floor(Date.now() / 60_000), () => 0);
}

/** Ikona: kalendarz ze strzałkami powtórki. */
function Ikona() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
      <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
      <path d="M15.2 13.2a3.6 3.6 0 0 0-6.1 0.6" />
      <path d="M15.6 11.4v2h-2" />
      <path d="M8.8 17.3a3.6 3.6 0 0 0 6.1-0.6" />
      <path d="M8.4 19.1v-2h2" />
    </svg>
  );
}

type FiszkaSpis = { id: string; lekcje: string[] };

/** Ile jest na dziś: zadania z terminem do końca dnia i fiszki teorii (zaległe + nowe do limitu). */
export function naDzis(stan: StanPowtorek, fiszki: FiszkaSpis[], teraz: Date) {
  const zadania = doPowtorkiDzis(stan, teraz, (id) => !czyFiszka(id));
  const { stare, nowe } = teoriaNaDzis(stan, fiszki, teraz);
  return { zadania, teoria: [...stare, ...nowe], nowe };
}

const odmianaPowtorek = (n: number) => (n === 1 ? "powtórka" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "powtórki" : "powtórek");

/** Wyróżniony odnośnik „Powtórki” w nagłówku z liczbą powtórek zaplanowanych na dziś.
 *  Pomarańczowy, gdy coś czeka; zielony z ✓, gdy na dziś wszystko zrobione. Przy wczytaniu strony łączy powtórki z kontem. */
export default function LicznikPowtorek({ fiszki }: { fiszki: FiszkaSpis[] }) {
  const stan = useStanPowtorek();
  const minuta = useMinuta();
  useEffect(() => {
    void synchronizujPowtorki();
  }, []);
  const gotowe = stan !== null && minuta > 0;
  const dzis = gotowe ? naDzis(stan, fiszki, new Date(minuta * 60_000)) : null;
  const ile = dzis ? dzis.zadania.length + dzis.teoria.length : 0;
  const czeka = gotowe && ile > 0;
  const opis = !dzis
    ? "Powtórki"
    : czeka
      ? `Powtórki: ${ile} ${odmianaPowtorek(ile)} na dziś (zadania: ${dzis.zadania.length}, teoria: ${dzis.teoria.length})`
      : "Powtórki: na dziś wszystko zrobione";
  const styl = czeka
    ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md shadow-orange-200 hover:from-amber-500 hover:to-orange-600"
    : gotowe
      ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
      : "bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100";
  return (
    <Link href="/powtorki" title={opis} aria-label={opis}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold transition sm:px-3 ${styl}`}>
      <Ikona />
      <span className="hidden sm:inline">Powtórki</span>
      {gotowe && (
        <span className={`flex min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold leading-5 ${czeka ? "bg-white text-orange-600" : "bg-emerald-600 text-white"}`}>
          {czeka ? (ile > 99 ? "99+" : ile) : "✓"}
          {czeka && <span className="ml-0.5 hidden font-medium sm:inline">dziś</span>}
        </span>
      )}
    </Link>
  );
}
