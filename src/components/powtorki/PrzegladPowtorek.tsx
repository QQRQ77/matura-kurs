"use client";

import Link from "next/link";
import { rozbierzIdPowtorki } from "@/lib/idPowtorki";
import { doPowtorkiDzis, koniecDnia, opanowany, termin, useStanPowtorek } from "@/lib/powtorki";
import { useMinuta } from "./LicznikPowtorek";

type Lekcja = { id: string; tytul: string; sciezka: boolean; dzial: string; href: string; ile: number };

const DNI = 7;

/** Lista powtórek: ile na dziś, plan na najbliższy tydzień i lekcje z zadaniami do powtórzenia. */
export default function PrzegladPowtorek({ lekcje }: { lekcje: Lekcja[] }) {
  const stan = useStanPowtorek();
  const minuta = useMinuta();
  if (!stan || !minuta) return <p className="text-slate-500">Wczytuję powtórki…</p>;
  const teraz = new Date(minuta * 60_000);

  const wpisy = Object.entries(stan.karty).filter(([id]) => lekcje.some((l) => l.id === rozbierzIdPowtorki(id)?.lekcja));
  if (wpisy.length === 0)
    return (
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-slate-700">
        <p className="text-lg font-semibold">Na razie nie masz nic do powtórek.</p>
        <p className="mt-2">
          Rozwiąż quiz „Sprawdź, czy rozumiesz”, zadania na końcu lekcji albo sprawdzian. Każde rozwiązane pytanie i zadanie trafi tutaj
          i wróci do Ciebie wtedy, gdy zaczniesz je zapominać.
        </p>
        <Link href="/matura" className="mt-4 inline-block rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white">Przejdź do ścieżki maturalnej</Link>
      </div>
    );

  const naDzis = doPowtorkiDzis(stan, teraz);
  const dzienKonca = (i: number) => {
    const d = new Date(teraz);
    d.setDate(d.getDate() + i);
    return koniecDnia(d).getTime();
  };
  const plan = Array.from({ length: DNI }, (_, i) => {
    const od = i === 0 ? -Infinity : dzienKonca(i - 1);
    const doo = dzienKonca(i);
    const d = new Date(teraz);
    d.setDate(d.getDate() + i);
    return {
      etykieta: i === 0 ? "dziś" : i === 1 ? "jutro" : d.toLocaleDateString("pl-PL", { weekday: "short" }),
      ile: wpisy.filter(([, w]) => termin(w).getTime() > od && termin(w).getTime() <= doo).length,
    };
  });
  const maks = Math.max(1, ...plan.map((p) => p.ile));
  const opanowane = wpisy.filter(([, w]) => opanowany(w)).length;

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
          <p className="text-3xl font-bold">{naDzis.length}</p>
        </div>
        <div className="rounded-xl bg-indigo-50 p-4 text-indigo-900">
          <p className="text-sm font-semibold">W powtórkach</p>
          <p className="text-3xl font-bold">{wpisy.length}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
          <p className="text-sm font-semibold">Opanowane</p>
          <p className="text-3xl font-bold">{opanowane}</p>
          <p className="text-xs">następna powtórka za 3 tygodnie lub później</p>
        </div>
      </div>

      {pierwsza ? (
        <Link href={`/powtorki/${pierwsza.id}`} className="mt-5 inline-block rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
          🔁 Zacznij powtórkę: {pierwsza.tytul} ({pierwsza.dzis})
        </Link>
      ) : (
        <p className="mt-5 rounded-lg bg-emerald-50 p-4 font-semibold text-emerald-900">Na dziś wszystko powtórzone. Wróć jutro!</p>
      )}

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

      <h2 className="mt-8 text-xl font-bold">Lekcje</h2>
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
