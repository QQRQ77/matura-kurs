"use client";

import { useState } from "react";
import { dodajDni, dzien, pierwszeProbyWedlugDni, type StatystykaDnia, type WynikDnia } from "@/lib/postepy";
import type { StanPowtorek } from "@/lib/powtorki";

const DNI = 7;
const GRUPY: { klucz: keyof StatystykaDnia; nazwa: string }[] = [
  { klucz: "zadania", nazwa: "Zadania" },
  { klucz: "quizy", nazwa: "Quizy w lekcjach" },
  { klucz: "teoria", nazwa: "Teoria" },
];

const suma = (s?: StatystykaDnia): WynikDnia => ({
  dobrze: s ? s.zadania.dobrze + s.quizy.dobrze + s.teoria.dobrze : 0,
  razem: s ? s.zadania.razem + s.quizy.razem + s.teoria.razem : 0,
});
const procent = (w: WynikDnia) => Math.round((100 * w.dobrze) / w.razem);

/** Ile zadań uczeń rozwiązał poprawnie za pierwszym razem: wybrany dzień i słupki z ostatniego tygodnia. */
export default function StatystykiDnia({ stan, teraz }: { stan: StanPowtorek; teraz: Date }) {
  const [wybrany, setWybrany] = useState<string | null>(null); // null = dziś
  const statystyki = pierwszeProbyWedlugDni(stan);
  const dni = Array.from({ length: DNI }, (_, i) => {
    const data = dodajDni(teraz, i - DNI + 1);
    const klucz = dzien(data);
    return {
      klucz,
      etykieta: i === DNI - 1 ? "dziś" : data.toLocaleDateString("pl-PL", { weekday: "short" }),
      pelna: i === DNI - 1 ? "Dziś" : i === DNI - 2 ? "Wczoraj" : data.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" }),
      wynik: suma(statystyki.get(klucz)),
    };
  });
  const dzienWybrany = dni.find((d) => d.klucz === wybrany) ?? dni[DNI - 1];
  const { wynik } = dzienWybrany;
  const szczegoly = statystyki.get(dzienWybrany.klucz);
  const maks = Math.max(1, ...dni.map((d) => d.wynik.razem));

  return (
    <section aria-labelledby="pierwsza-proba">
      <h2 id="pierwsza-proba" className="mt-8 text-xl font-bold">Poprawnie za pierwszym razem</h2>
      <div className="mt-3 grid gap-5 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div aria-live="polite">
          <p className="text-sm font-semibold text-slate-600 first-letter:uppercase">{dzienWybrany.pelna}</p>
          {wynik.razem === 0 ? (
            <p className="mt-2 text-slate-600">
              {dzienWybrany.klucz === dzien(teraz) ? "Nie masz jeszcze dziś rozwiązanych zadań." : "Tego dnia nie było rozwiązanych zadań."}
            </p>
          ) : (
            <>
              <p className="mt-1 text-3xl font-bold text-emerald-700">
                {wynik.dobrze} <span className="text-lg font-semibold text-slate-600">z {wynik.razem} ({procent(wynik)}%)</span>
              </p>
              <dl className="mt-3 space-y-1 text-sm">
                {GRUPY.map(({ klucz, nazwa }) => {
                  const w = szczegoly?.[klucz];
                  return w && w.razem > 0 && (
                    <div key={klucz} className="flex justify-between gap-3">
                      <dt className="text-slate-600">{nazwa}</dt>
                      <dd className="font-semibold tabular-nums">{w.dobrze} z {w.razem}</dd>
                    </div>
                  );
                })}
              </dl>
            </>
          )}
        </div>
        <div>
          <div className="flex h-36 gap-1" role="group" aria-label="Wybierz dzień">
            {dni.map((d) => (
              <button key={d.klucz} type="button" onClick={() => setWybrany(d.klucz)} aria-pressed={d === dzienWybrany}
                aria-label={d.wynik.razem ? `${d.pelna}: ${d.wynik.dobrze} z ${d.wynik.razem} poprawnie za pierwszym razem` : `${d.pelna}: brak zadań`}
                className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 ${d === dzienWybrany ? "bg-indigo-50 ring-2 ring-indigo-500" : "hover:bg-slate-50"}`}>
                <span className="text-xs font-semibold tabular-nums text-slate-700">{d.wynik.razem ? `${d.wynik.dobrze}/${d.wynik.razem}` : "–"}</span>
                <span className="flex w-full flex-1 flex-col justify-end">
                  <span className="flex w-full flex-col justify-end overflow-hidden rounded-t bg-slate-300" style={{ height: `${(100 * d.wynik.razem) / maks}%` }}>
                    <span className="w-full bg-emerald-500" style={{ height: d.wynik.razem ? `${(100 * d.wynik.dobrze) / d.wynik.razem}%` : 0 }} />
                  </span>
                </span>
                <span className="text-xs text-slate-600">{d.etykieta}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-emerald-500 align-middle" />za pierwszym razem</span>
            <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-slate-300 align-middle" />z błędem</span>
          </p>
        </div>
        <p className="text-xs text-slate-500 sm:col-span-2">
          Liczą się zadania z powtórek, lekcji i sprawdzianów. Każde liczy się raz dziennie, według pierwszej próby: gdy poprawisz błąd
          tego samego dnia, wynik się nie zmieni.
        </p>
      </div>
    </section>
  );
}
