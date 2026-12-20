"use client";

import { useSyncExternalStore } from "react";

/** Wynik testu startowego zapisany w przeglądarce ucznia (localStorage). */
export type WynikDiagnozy = {
  wersja: number;
  /** data ukończenia testu (ISO) */
  data: string;
  /** odpowiedzi: id pytania → indeks wybranej odpowiedzi, -1 = „Nie wiem” */
  odp: Record<string, number>;
  /** podsumowanie: numer kroku ścieżki → [dobre, wszystkie] */
  kroki: Record<string, [number, number]>;
};

export type StatusKroku = "umiesz" | "powtorka" | "nauka";

export const KLUCZ_DIAGNOZY = "matura-diagnoza";
const ZDARZENIE = "matura-diagnoza-zmiana";

export function statusKroku([dobre, wszystkie]: [number, number]): StatusKroku {
  if (dobre === wszystkie) return "umiesz";
  return dobre > 0 ? "powtorka" : "nauka";
}

export const OPIS_STATUSU: Record<StatusKroku, { napis: string; styl: string }> = {
  umiesz: { napis: "umiesz", styl: "bg-emerald-100 text-emerald-800" },
  powtorka: { napis: "do powtórki", styl: "bg-amber-100 text-amber-800" },
  nauka: { napis: "do nauki", styl: "bg-rose-100 text-rose-800" },
};

function subskrybuj(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ZDARZENIE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ZDARZENIE, cb);
  };
}

function odczytajSurowy() {
  try {
    return localStorage.getItem(KLUCZ_DIAGNOZY);
  } catch {
    return null;
  }
}

const cache = { surowy: null as string | null, wynik: null as WynikDiagnozy | null };
function parsuj(surowy: string | null): WynikDiagnozy | null {
  if (surowy === cache.surowy) return cache.wynik;
  let wynik: WynikDiagnozy | null = null;
  try {
    wynik = surowy ? (JSON.parse(surowy) as WynikDiagnozy) : null;
  } catch {
    wynik = null;
  }
  cache.surowy = surowy;
  cache.wynik = wynik;
  return wynik;
}

/** Zapisany wynik testu startowego (null przed testem i podczas renderowania na serwerze). */
export function useWynikDiagnozy(): WynikDiagnozy | null {
  const surowy = useSyncExternalStore(subskrybuj, odczytajSurowy, () => null);
  return parsuj(surowy);
}

export function zapiszWynikDiagnozy(w: WynikDiagnozy | null) {
  try {
    if (w) localStorage.setItem(KLUCZ_DIAGNOZY, JSON.stringify(w));
    else localStorage.removeItem(KLUCZ_DIAGNOZY);
  } catch {
    // np. tryb prywatny bez localStorage: wynik zostaje tylko na ekranie
  }
  window.dispatchEvent(new Event(ZDARZENIE));
}
