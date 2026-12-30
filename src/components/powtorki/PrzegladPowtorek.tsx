"use client";

import Link from "next/link";
import { czyFiszka, rozbierzIdPowtorki } from "@/lib/idPowtorki";
import { koniecDnia, LIMIT_POWTOREK_DZIENNIE, NOWE_FISZKI_DZIENNIE, opanowany, pozaPowtorkami, teoriaNaDzis, termin, useStanPowtorek, zadaniaNaDzis, type Wpis } from "@/lib/powtorki";
import { naDzis as policzNaDzis, useMinuta } from "./LicznikPowtorek";
import StatystykiDnia from "./StatystykiDnia";

type Lekcja = { id: string; tytul: string; sciezka: boolean; dzial: string; href: string; ile: number };

const DNI = 7;

/** Lista powtórek: ile na dziś, plan na najbliższy tydzień i lekcje z zadaniami do powtórzenia. */
export default function PrzegladPowtorek({ lekcje, fiszki }: { lekcje: Lekcja[]; fiszki: { id: string; lekcje: string[] }[] }) {
  const stan = useStanPowtorek();
  const minuta = useMinuta();
  if (!stan || !minuta) return <p className="text-slate-500">Wczytuję powtórki…</p>;
  const teraz = new Date(minuta * 60_000);

  const idsFiszek = new Set(fiszki.map((f) => f.id));
  const wpisy = Object.entries(stan.karty).filter(([id, w]) => !czyFiszka(id) && !pozaPowtorkami(id, w) && lekcje.some((l) => l.id === rozbierzIdPowtorki(id)?.lekcja));
  const wpisyTeorii = Object.entries(stan.karty).filter(([id]) => idsFiszek.has(id));
  if (wpisy.length === 0)
    return (
      <div>
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-slate-700">
          <p className="text-lg font-semibold">Na razie nie masz nic do powtórek.</p>
          <p className="mt-2">
            Rozwiąż quiz „Sprawdź, czy rozumiesz”, zadania na końcu lekcji albo sprawdzian. Każde rozwiązane pytanie i zadanie trafi tutaj
            i wróci do Ciebie wtedy, gdy zaczniesz je zapominać.
          </p>
          <Link href="/matura" className="mt-4 inline-block rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white">Przejdź do ścieżki maturalnej</Link>
        </div>
        {Object.keys(stan.karty).length > 0 && <StatystykiDnia stan={stan} teraz={teraz} />}
      </div>
    );

  const dzis = policzNaDzis(stan, fiszki, teraz);
  const naDzis = dzis.zadania;
  const teoria = teoriaNaDzis(stan, fiszki, teraz);
  const dzienKonca = (i: number) => {
    const d = new Date(teraz);
    d.setDate(d.getDate() + i);
    return koniecDnia(d).getTime();
  };
  // Plan: zaległe ponad dzienny limit przechodzą na kolejne dni.
  const { odlozone } = zadaniaNaDzis(stan, teraz);
  const plan: { etykieta: string; ile: number }[] = [];
  for (let i = 0, przeniesione = odlozone.length; i < DNI; i++) {
    const od = i === 0 ? -Infinity : dzienKonca(i - 1);
    const doo = dzienKonca(i);
    const d = new Date(teraz);
    d.setDate(d.getDate() + i);
    const wDniu = ([, w]: [string, Wpis]) => termin(w).getTime() > od && termin(w).getTime() <= doo;
    let zadania = naDzis.length;
    if (i > 0) {
      const razem = wpisy.filter(wDniu).length + przeniesione;
      zadania = Math.min(LIMIT_POWTOREK_DZIENNIE, razem);
      przeniesione = razem - zadania;
    }
    plan.push({
      etykieta: i === 0 ? "dziś" : i === 1 ? "jutro" : d.toLocaleDateString("pl-PL", { weekday: "short" }),
      ile: zadania + (i === 0 ? dzis.teoria.length : wpisyTeorii.filter(wDniu).length),
    });
  }
  const maks = Math.max(1, ...plan.map((p) => p.ile));
  const opanowane = [...wpisy, ...wpisyTeorii].filter(([, w]) => opanowany(w)).length;

  const wiersze = lekcje
    .map((l) => {
      const moje = wpisy.filter(([id]) => rozbierzIdPowtorki(id)?.lekcja === l.id);
      return { ...l, wSystemie: moje.length, dzis: naDzis.filter((id) => rozbierzIdPowtorki(id)?.lekcja === l.id).length, opanowane: moje.filter(([, w]) => opanowany(w)).length };
    })
    .filter((l) => l.wSystemie > 0)
    .sort((a, b) => b.dzis - a.dzis);
  const pierwsza = wiersze.find((l) => l.dzis > 0);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-amber-50 p-4 text-amber-900">
          <p className="text-sm font-semibold">Na dziś</p>
          <p className="text-3xl font-bold">{naDzis.length + dzis.teoria.length}</p>
          <p className="text-xs">zadania: {naDzis.length} · teoria: {dzis.teoria.length}</p>
          {odlozone.length > 0 && (
            <p className="mt-1 text-xs">
              Zadań jest najwyżej {LIMIT_POWTOREK_DZIENNIE} dziennie. Pozostałe zaległe ({odlozone.length}) poczekają na następne dni, najpierw najstarsze.
            </p>
          )}
        </div>
        <div className="rounded-xl bg-indigo-50 p-4 text-indigo-900">
          <p className="text-sm font-semibold">W powtórkach</p>
          <p className="text-3xl font-bold">{wpisy.length + wpisyTeorii.length}</p>
          <p className="text-xs">zadania: {wpisy.length} · teoria: {wpisyTeorii.length}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
          <p className="text-sm font-semibold">Opanowane</p>
          <p className="text-3xl font-bold">{opanowane}</p>
          <p className="text-xs">następna powtórka za 3 tygodnie lub później</p>
        </div>
      </div>

      {pierwsza ? (
        <Link href={`/powtorki/${pierwsza.id}`} className="mt-5 inline-block rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
          🔁 Zacznij powtórkę zadań: {pierwsza.tytul} ({pierwsza.dzis})
        </Link>
      ) : (
        <p className="mt-5 rounded-lg bg-emerald-50 p-4 font-semibold text-emerald-900">Zadania na dziś powtórzone.{dzis.teoria.length === 0 && " Wróć jutro!"}</p>
      )}

      <StatystykiDnia stan={stan} teraz={teraz} />

      <h2 className="mt-8 text-xl font-bold">Teoria: quizy</h2>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border-2 border-teal-200 bg-teal-50/50 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-teal-900">🧠 Wzory, pojęcia, pułapki i karta wzorów CKE</p>
          <p className="text-sm text-slate-600">
            Na dziś: {teoria.stare.length} do powtórki i {teoria.nowe.length} nowych. W powtórkach: {wpisyTeorii.length} z {fiszki.length} pytań.
            {teoria.czekajace > teoria.nowe.length && ` Kolejne nowe pytania dojdą jutro (do ${NOWE_FISZKI_DZIENNIE} dziennie).`}
          </p>
        </div>
        {teoria.stare.length + teoria.nowe.length > 0 ? (
          <Link href="/powtorki/teoria" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            Powtórz teorię ({teoria.stare.length + teoria.nowe.length})
          </Link>
        ) : (
          <span className="text-sm text-emerald-700">✓ na dziś gotowe</span>
        )}
      </div>

      <h2 className="mt-8 text-xl font-bold">Plan na tydzień</h2>
      <div className="mt-3 flex h-36 items-end gap-2 rounded-xl border border-slate-200 bg-white p-4" role="list" aria-label="Liczba powtórek w kolejnych dniach">
        {plan.map((p, i) => (
          <div key={i} role="listitem" className="flex h-full flex-1 flex-col items-center justify-end gap-1" aria-label={`${p.etykieta}: ${p.ile}`}>
            <span className="text-xs font-semibold text-slate-700">{p.ile}</span>
            <div className={`w-full rounded-t ${i === 0 ? "bg-amber-400" : "bg-indigo-400"}`} style={{ height: `${(70 * p.ile) / maks}%`, minHeight: p.ile ? 4 : 0 }} />
            <span className="text-xs text-slate-500">{p.etykieta}</span>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">Zadania z lekcji</h2>
      <ul className="mt-3 space-y-2" style={{ listStyle: "none", paddingLeft: 0 }}>
        {wiersze.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                <Link href={l.href} className="hover:text-indigo-700">{l.tytul}</Link>
              </p>
              <p className="text-sm text-slate-500">
                {l.sciezka ? "Ścieżka maturalna" : l.dzial} · w powtórkach {l.wSystemie} z {l.ile} · opanowane {l.opanowane}
              </p>
            </div>
            {l.dzis > 0 ? (
              <Link href={`/powtorki/${l.id}`} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
                Powtórz ({l.dzis})
              </Link>
            ) : (
              <span className="text-sm text-emerald-700">✓ na dziś gotowe</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
