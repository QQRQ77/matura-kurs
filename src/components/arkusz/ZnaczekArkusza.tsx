"use client";

import { useStanArkusza, useWynikiArkuszy } from "@/lib/arkusze";

/** Przy arkuszu na ścieżce: najlepszy wynik albo informacja, że arkusz jest zaczęty. */
export default function ZnaczekArkusza({ id }: { id: string }) {
  const { stan } = useStanArkusza(id);
  const wyniki = useWynikiArkuszy().filter((w) => w.arkusz === id);
  const naj = wyniki.reduce<(typeof wyniki)[number] | null>((a, w) => (a && a.punkty >= w.punkty ? a : w), null);
  if (stan && stan.faza !== "wynik")
    return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{stan.faza === "trwa" ? "w trakcie" : "do oceny"}</span>;
  if (!naj) return null;
  return <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">najlepszy wynik: {naj.punkty}/{naj.max}</span>;
}
