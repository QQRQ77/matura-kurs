"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { kolejnoscOdpowiedzi, noweZiarno } from "./losowanie";

const bezZmian = () => () => {};

/**
 * Losowa kolejność n odpowiedzi, stała do zamknięcia pytania albo do `przetasuj` (nowe podejście).
 * Serwer nie losuje: w HTML-u jest kolejność z JSON-a, a przeglądarka tasuje ją zaraz po wczytaniu strony.
 */
export function useLosowaKolejnosc(n: number) {
  const wPrzegladarce = useSyncExternalStore(bezZmian, () => true, () => false);
  const [ziarno, setZiarno] = useState(() => (typeof window === "undefined" ? "" : noweZiarno()));
  const przetasuj = useCallback(() => setZiarno(noweZiarno()), []);
  const kolejnosc = wPrzegladarce ? kolejnoscOdpowiedzi(n, ziarno) : Array.from({ length: n }, (_, i) => i);
  return { kolejnosc, przetasuj };
}
