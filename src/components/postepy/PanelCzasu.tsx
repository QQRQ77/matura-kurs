"use client";

import Link from "next/link";
import { useState } from "react";
import { useMinuta } from "@/components/powtorki/LicznikPowtorek";
import {
  czasTekst, czasWedlugDni, LIMIT_PRZERWY, pelneMinuty, pustyCzas, RODZAJE_CZASU, sumaCzasu, useCzasNaKoncie, useStanCzasu,
  type CzasDnia, type RodzajCzasu,
} from "@/lib/czas";
import { dodajDni, dzien, tydzien } from "@/lib/postepy";

const DNI = 7;
const OPIS: Record<RodzajCzasu, { nazwa: string; kolor: string }> = {
  teoria: { nazwa: "Czytanie teorii", kolor: "bg-indigo-500" },
  zadania: { nazwa: "Zadania i quizy", kolor: "bg-emerald-600" },
  powtorki: { nazwa: "Powtórki", kolor: "bg-orange-500" },
};
/** Gdy mało miejsca: „1 h 20” zamiast „1 h 20 min”. */
const krotko = (ms: number) => czasTekst(ms).replace(/( h \d+) min$/, "$1");
const minuty = (ms: number) => Math.round(ms / 60_000);

function dodaj(czasy: Iterable<CzasDnia>) {
  const s = pustyCzas();
  for (const c of czasy) for (const r of RODZAJE_CZASU) s[r] += c[r];
  return s;
}

/** Czas nauki: dziś, w tym tygodniu i łącznie, z podziałem na teorię, zadania i powtórki, oraz słupki z 7 dni. */
export default function PanelCzasu({ konta }: { konta: boolean }) {
  const stan = useStanCzasu();
  const minuta = useMinuta();
  const naKoncie = useCzasNaKoncie();
  const [wybrany, setWybrany] = useState<string | null>(null); // klucz dnia, "tydzien", "razem"; null = dziś
  if (!stan || minuta === 0) return <p className="mt-3 text-slate-500">Wczytuję czas nauki…</p>;

  const teraz = new Date(minuta * 60_000);
  const wedlugDni = czasWedlugDni(stan);
  const dzis = dzien(teraz), poniedzialek = tydzien(teraz);
  const dni = Array.from({ length: DNI }, (_, i) => {
    const data = dodajDni(teraz, i - DNI + 1);
    const klucz = dzien(data);
    return {
      klucz,
      etykieta: klucz === dzis ? "dziś" : data.toLocaleDateString("pl-PL", { weekday: "short" }),
      nazwa: klucz === dzis ? "Dziś" : i === DNI - 2 ? "Wczoraj" : data.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" }),
      czas: wedlugDni.get(klucz) ?? pustyCzas(),
    };
  });
  const okresy = [
    { klucz: dzis, nazwa: "Dziś", czas: dni[DNI - 1].czas },
    { klucz: "tydzien", nazwa: "Ten tydzień", czas: dodaj([...wedlugDni].filter(([d]) => d >= poniedzialek && d <= dzis).map(([, c]) => c)) },
    { klucz: "razem", nazwa: "Od początku", czas: dodaj(wedlugDni.values()) },
  ];
  const okres = [...okresy, ...dni].find((o) => o.klucz === wybrany) ?? okresy[0];
  const podzial = pelneMinuty(okres.czas);
  const maks = Math.max(1, ...dni.map((d) => sumaCzasu(d.czas)));

  return (
    <div className="mt-3 rounded-xl bg-white p-5 ring-1 ring-slate-200">
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Wybierz okres">
        {okresy.map((o) => (
          <button key={o.klucz} type="button" aria-pressed={o.klucz === okres.klucz} onClick={() => setWybrany(o.klucz)}
            className={`rounded-lg px-2 py-2 text-left sm:px-3 ${o.klucz === okres.klucz ? "bg-indigo-50 ring-2 ring-indigo-500" : "bg-slate-50 hover:bg-slate-100"}`}>
            <span className="block text-xs font-semibold text-slate-500 sm:text-sm">{o.nazwa}</span>
            <span className="mt-0.5 block text-lg font-bold text-slate-800 sm:text-2xl">
              <span className="sm:hidden">{krotko(sumaCzasu(o.czas))}</span>
              <span className="hidden sm:inline">{czasTekst(sumaCzasu(o.czas))}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <div aria-live="polite">
          <p className="text-sm font-semibold text-slate-600 first-letter:uppercase">{okres.nazwa}: {czasTekst(sumaCzasu(okres.czas))}</p>
          <dl className="mt-3 space-y-2 text-sm">
            {RODZAJE_CZASU.map((r) => (
              <div key={r} className="flex items-center gap-2">
                <span aria-hidden className={`h-3 w-3 shrink-0 rounded-sm ${OPIS[r].kolor}`} />
                <dt className="text-slate-600">{OPIS[r].nazwa}</dt>
                <dd className="ml-auto font-semibold tabular-nums">{czasTekst(podzial[r])}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex h-40 gap-1" role="group" aria-label="Wybierz dzień">
          {dni.map((d) => {
            const razem = sumaCzasu(d.czas);
            const aktywny = d.klucz === okres.klucz;
            const opis = `${d.nazwa}: ${czasTekst(razem)}`;
            return (
              <button key={d.klucz} type="button" onClick={() => setWybrany(d.klucz)} aria-pressed={aktywny} aria-label={opis}
                title={razem ? `${opis}\n${RODZAJE_CZASU.map((r) => `${OPIS[r].nazwa}: ${czasTekst(pelneMinuty(d.czas)[r])}`).join("\n")}` : opis}
                className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-0.5 py-1.5 ${aktywny ? "bg-indigo-50 ring-2 ring-indigo-500" : "hover:bg-slate-50"}`}>
                <span className="flex w-full flex-1 flex-col items-center justify-end border-b border-slate-300">
                  {razem > 0 && (aktywny || razem === maks) && (
                    <span className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-slate-700">{krotko(razem)}</span>
                  )}
                  {/* 80% wysokości, żeby nad najwyższym słupkiem zmieścił się podpis */}
                  <span className="flex w-full max-w-6 flex-col justify-end gap-0.5 overflow-hidden rounded-t" style={{ height: `${(80 * razem) / maks}%` }}>
                    {[...RODZAJE_CZASU].reverse().map((r) => d.czas[r] > 0 && (
                      <span key={r} className={`w-full ${OPIS[r].kolor}`} style={{ flexGrow: d.czas[r], flexBasis: 0 }} />
                    ))}
                  </span>
                </span>
                <span className="text-xs text-slate-600">{d.etykieta}</span>
              </button>
            );
          })}
        </div>
      </div>

      <details className="mt-5 text-sm text-slate-700">
        <summary className="cursor-pointer font-semibold text-indigo-700">Jak liczymy czas?</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-6">
          <li>Czas biegnie, gdy masz otwartą lekcję, sprawdzian, arkusz albo powtórki i coś robisz: czytasz i przewijasz, klikasz, wpisujesz wyniki.</li>
          <li>Czytanie teorii i zadania liczymy osobno, według tego, co masz na ekranie. Przykłady z rozwiązaniem to teoria, a quizy to zadania.</li>
          <li>
            Możesz spokojnie myśleć i liczyć na kartce. Zegar czeka na Twój następny ruch do {minuty(LIMIT_PRZERWY.zadania)} minut w zadaniach
            i powtórkach, do {minuty(LIMIT_PRZERWY.arkusz)} minut w arkuszu próbnym i do {minuty(LIMIT_PRZERWY.teoria)} minut przy teorii.
            Po dłuższej przerwie doliczamy z niej tylko minutę.
          </li>
          <li>Czas nie biegnie, gdy przejdziesz do innej karty lub aplikacji albo gdy zgaśnie ekran telefonu.</li>
        </ul>
      </details>
      <p className="mt-3 text-xs text-slate-500">
        {naKoncie
          ? "✓ Czas zapisuje się na Twoim koncie i sumuje ze wszystkich urządzeń."
          : <>Czas zapisuje się w tej przeglądarce.{konta && <> Po <Link href="/logowanie?next=/postepy" className="font-medium text-indigo-700 hover:underline">zalogowaniu</Link> zapisze się też na koncie.</>}</>}
      </p>
    </div>
  );
}
