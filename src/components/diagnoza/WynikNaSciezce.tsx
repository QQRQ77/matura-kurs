"use client";

import Link from "next/link";
import { OPIS_STATUSU, statusKroku, useWynikDiagnozy } from "@/lib/diagnoza";

/** Ramka na górze ścieżki: zaproszenie do testu startowego albo jego wynik i krok, od którego zacząć. */
export function BanerDiagnozy({ kroki, href }: { kroki: { numer: number; tytul: string }[]; href: string }) {
  const w = useWynikDiagnozy();
  if (!w)
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-4">
        <span aria-hidden className="text-2xl">🧭</span>
        <p className="min-w-0 flex-1 text-indigo-900">
          <b>Nie wiesz, od czego zacząć?</b> Zrób test startowy (23 pytania, ok. 30–40 minut). Zobaczysz przy każdym kroku, czy go umiesz.
        </p>
        <Link href={`${href}#test-startowy`} className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">Zrób test →</Link>
      </div>
    );
  const dobre = Object.values(w.kroki).reduce((s, [d]) => s + d, 0);
  const wszystkie = Object.values(w.kroki).reduce((s, [, n]) => s + n, 0);
  const pierwszy = kroki.find((k) => w.kroki[k.numer] && statusKroku(w.kroki[k.numer]) !== "umiesz");
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-4">
      <span aria-hidden className="text-2xl">🧭</span>
      <p className="min-w-0 flex-1 text-emerald-900">
        <b>Twój test startowy: {dobre} z {wszystkie}.</b>{" "}
        {pierwszy ? <>Zacznij od kroku {pierwszy.numer}: {pierwszy.tytul}. Przy krokach widzisz, co umiesz.</> : <>Umiesz wszystkie typy zadań z testu, rób sprawdziany i arkusze.</>}
      </p>
      <Link href={`${href}#test-startowy`} className="rounded-lg border-2 border-emerald-700 px-3 py-1.5 text-sm font-semibold text-emerald-800">Szczegóły i nowy test</Link>
    </div>
  );
}

/** Znaczek przy kroku ścieżki: wynik tego kroku w teście startowym. */
export function ZnaczekKroku({ numer }: { numer: number }) {
  const w = useWynikDiagnozy();
  const s = w?.kroki[numer];
  if (!s) return null;
  const st = OPIS_STATUSU[statusKroku(s)];
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${st.styl}`} title="Wynik testu startowego">
      test: {s[0]}/{s[1]} · {st.napis}
    </span>
  );
}
