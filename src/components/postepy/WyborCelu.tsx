"use client";

import { useState } from "react";
import { MAX_CEL_XP, MIN_CEL_XP, poprawnyCel } from "@/lib/celDnia";

const PROPOZYCJE = [
  { xp: 20, nazwa: "Spokojnie", opis: "ok. 2 zadania" },
  { xp: 50, nazwa: "Normalnie", opis: "ok. 5 zadań" },
  { xp: 100, nazwa: "Ambitnie", opis: "ok. 10 zadań" },
  { xp: 150, nazwa: "Na maksa", opis: "ok. 15 zadań" },
];

/** Panel zmiany celu dnia: gotowe propozycje (jedno kliknięcie) albo własna liczba XP. */
export default function WyborCelu({ id, cel, onWybierz, onZamknij }: {
  id: string;
  cel: number;
  onWybierz: (xp: number) => void;
  onZamknij: () => void;
}) {
  const [wlasny, setWlasny] = useState(String(cel));
  const [blad, setBlad] = useState(false);
  return (
    <section id={id} aria-label="Zmiana celu dnia" className="rounded-xl bg-white p-5 ring-1 ring-slate-200"
      onKeyDown={(e) => { if (e.key === "Escape") onZamknij(); }}>
      <p className="font-semibold">Ile punktów chcesz zdobywać każdego dnia?</p>
      <p className="mt-1 text-sm text-slate-600">Nowy cel działa od dziś i zostaje na kolejne dni. Możesz go zmienić, kiedy chcesz.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PROPOZYCJE.map((p, i) => (
          <button key={p.xp} type="button" autoFocus={i === 0} aria-pressed={p.xp === cel} onClick={() => onWybierz(p.xp)}
            className={`rounded-lg border-2 p-3 text-left ${p.xp === cel ? "border-indigo-700 bg-indigo-50" : "border-slate-200 hover:border-indigo-400"}`}>
            <span className="block text-sm font-medium text-slate-600">{p.nazwa}</span>
            <span className="block text-xl font-bold text-slate-800">{p.xp} XP</span>
            <span className="block text-xs text-slate-500">{p.opis}</span>
          </button>
        ))}
      </div>
      <form noValidate className="mt-4 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const xp = Number(wlasny);
          if (poprawnyCel(xp)) onWybierz(xp);
          else setBlad(true);
        }}>
        <label htmlFor={`${id}-wlasny`} className="text-sm font-medium text-slate-700">Własny cel:</label>
        <input id={`${id}-wlasny`} type="number" inputMode="numeric" min={MIN_CEL_XP} max={MAX_CEL_XP} value={wlasny}
          aria-invalid={blad} aria-describedby={blad ? `${id}-blad` : undefined}
          onChange={(e) => { setWlasny(e.target.value); setBlad(false); }}
          className="w-24 rounded-lg border border-slate-300 px-3 py-2" />
        <span className="text-sm text-slate-600">XP</span>
        <button type="submit" className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">Zapisz</button>
        <button type="button" onClick={onZamknij} className="rounded-lg px-3 py-2 font-medium text-slate-600 hover:bg-slate-100">Anuluj</button>
      </form>
      {blad && <p id={`${id}-blad`} role="alert" className="mt-2 text-sm font-medium text-red-700">Wpisz liczbę całkowitą od {MIN_CEL_XP} do {MAX_CEL_XP}.</p>}
    </section>
  );
}
