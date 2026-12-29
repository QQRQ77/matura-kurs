"use client";

// Pełne arkusze próbne (krok 12): przebieg rozwiązywania i historia wyników, zapisane w przeglądarce ucznia.
// Oceny zadań trafiają też do powtórek (zapiszOceny w powtorki.ts), a stamtąd na konto.

import { useMemo, useSyncExternalStore } from "react";

export type Przyczyna = "wiedza" | "rachunek" | "tresc" | "czas";

/** Odpowiedź ucznia: litera (ABCD), litery (A–F), „P”/„F” po kolei albo wpisane wyniki zadania otwartego. */
export type OdpowiedzArkusza = string[];

export type StanArkusza = {
  wersja: 1;
  /** trwa = rozwiązywanie, ocena = samoocena zadań otwartych, wynik = podsumowanie */
  faza: "trwa" | "ocena" | "wynik";
  /** początek i koniec (ms od 1970) */
  start: number;
  koniec?: number;
  /** limit w minutach; null = bez zegara */
  limit: number | null;
  odp: Record<string, OdpowiedzArkusza>;
  flagi: string[];
  /** punkty przyznane w samoocenie zadań otwartych */
  samoocena: Record<string, number>;
  przyczyny: Record<string, Przyczyna>;
};

/** Ukończony arkusz w historii; `start` rozpoznaje podejście. */
export type WynikArkusza = { arkusz: string; start: number; koniec: number; punkty: number; max: number };

const ZDARZENIE = "matura-arkusz-zmiana";
const kluczStanu = (id: string) => `matura-arkusz:${id}`;
const KLUCZ_WYNIKOW = "matura-arkusze-wyniki";

function subskrybuj(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ZDARZENIE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ZDARZENIE, cb);
  };
}

/** Gdy localStorage nie działa (np. tryb prywatny), arkusz działa do zamknięcia karty. */
const pamiec = new Map<string, string>();

function czytaj(klucz: string): string {
  try {
    return pamiec.get(klucz) ?? localStorage.getItem(klucz) ?? "";
  } catch {
    return pamiec.get(klucz) ?? "";
  }
}

function pisz(klucz: string, wartosc: string) {
  try {
    localStorage.setItem(klucz, wartosc);
    pamiec.delete(klucz);
  } catch {
    pamiec.set(klucz, wartosc);
  }
  window.dispatchEvent(new Event(ZDARZENIE));
}

function parsuj<T>(t: string | null): T | null {
  try {
    return t ? (JSON.parse(t) as T) : null;
  } catch {
    return null;
  }
}

/** Zapisany stan arkusza. `gotowy` = false na serwerze i przed hydratacją. */
export function useStanArkusza(id: string): { gotowy: boolean; stan: StanArkusza | null } {
  const surowy = useSyncExternalStore(subskrybuj, () => czytaj(kluczStanu(id)), () => null);
  const stan = useMemo(() => {
    const s = parsuj<StanArkusza>(surowy);
    return s?.wersja === 1 ? s : null;
  }, [surowy]);
  return { gotowy: surowy !== null, stan };
}

export const zapiszStanArkusza = (id: string, s: StanArkusza | null) => pisz(kluczStanu(id), s ? JSON.stringify(s) : "");

/** Zmienia zapisany stan na podstawie jego najnowszej wersji (bezpieczne przy szybkich zmianach). */
export function zmienStanArkusza(id: string, f: (s: StanArkusza) => StanArkusza) {
  const s = parsuj<StanArkusza>(czytaj(kluczStanu(id)));
  if (s) zapiszStanArkusza(id, f(s));
}

/** Historia ukończonych arkuszy, od najstarszego. */
export function useWynikiArkuszy(): WynikArkusza[] {
  const surowy = useSyncExternalStore(subskrybuj, () => czytaj(KLUCZ_WYNIKOW), () => null);
  return useMemo(() => parsuj<WynikArkusza[]>(surowy) ?? [], [surowy]);
}

/** Dopisuje wynik; to samo podejście (po poprawieniu samooceny) zastępuje poprzedni wpis. */
export function zapiszWynikArkusza(w: WynikArkusza) {
  const stare = parsuj<WynikArkusza[]>(czytaj(KLUCZ_WYNIKOW)) ?? [];
  pisz(KLUCZ_WYNIKOW, JSON.stringify([...stare.filter((x) => x.arkusz !== w.arkusz || x.start !== w.start), w]));
}

function subskrybujSekunde(cb: () => void) {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
}
/** Bieżąca sekunda (0 na serwerze). */
export function useSekunda() {
  return useSyncExternalStore(subskrybujSekunde, () => Math.floor(Date.now() / 1000), () => 0);
}
