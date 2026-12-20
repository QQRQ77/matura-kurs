"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { doPowtorkiDzis, synchronizujPowtorki, useStanPowtorek } from "@/lib/powtorki";

function subskrybujMinute(cb: () => void) {
  const t = setInterval(cb, 30_000);
  return () => clearInterval(t);
}
/** Bieżąca minuta (0 na serwerze) – żeby liczniki odświeżały się same. */
export function useMinuta() {
  return useSyncExternalStore(subskrybujMinute, () => Math.floor(Date.now() / 60_000), () => 0);
}

/** Odnośnik „Powtórki” w nagłówku z liczbą zadań na dziś. Przy wczytaniu strony łączy powtórki z kontem. */
export default function LicznikPowtorek() {
  const stan = useStanPowtorek();
  const minuta = useMinuta();
  useEffect(() => {
    void synchronizujPowtorki();
  }, []);
  const ile = stan && minuta ? doPowtorkiDzis(stan, new Date(minuta * 60_000)).length : 0;
  return (
    <Link href="/powtorki" className="relative font-medium hover:text-indigo-700" aria-label={ile ? `Powtórki: ${ile} na dziś` : "Powtórki"}>
      <span aria-hidden className="sm:hidden">🔁</span>
      <span className="hidden sm:inline">Powtórki</span>
      {ile > 0 && (
        <span className="ml-1 rounded-full bg-amber-500 px-1.5 py-0.5 text-xs font-bold text-white">{ile > 99 ? "99+" : ile}</span>
      )}
    </Link>
  );
}
