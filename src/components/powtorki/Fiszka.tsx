"use client";

import { useState, type ReactNode } from "react";
import { useOcena } from "@/lib/powtorki";
import TerminPowtorki from "./TerminPowtorki";

const SAMOOCENA = [
  { wynik: 0, napis: "Nie pamiętałem", ikona: "😕", styl: "border-rose-300 hover:bg-rose-50", wybrany: "border-rose-500 bg-rose-50" },
  { wynik: 0.5, napis: "Z trudem", ikona: "🤔", styl: "border-amber-300 hover:bg-amber-50", wybrany: "border-amber-500 bg-amber-50" },
  { wynik: 1, napis: "Wiedziałem", ikona: "😊", styl: "border-emerald-300 hover:bg-emerald-50", wybrany: "border-emerald-500 bg-emerald-50" },
];

const LITERY = ["A", "B", "C", "D"];

/**
 * Fiszka teorii. Bez `opcje`: uczeń przypomina sobie odpowiedź, odsłania ją i sam ocenia, czy pamiętał.
 * Z `opcje` (prawda/fałsz, dział karty wzorów): wybór odpowiedzi oceniany od razu.
 */
export default function Fiszka({ id, etykieta, przod, tyl, opcje, poprawna }: {
  id: string; etykieta: string; przod: ReactNode; tyl: ReactNode; opcje?: ReactNode[]; poprawna?: number;
}) {
  const { ocen, wpis } = useOcena(id);
  const [odkryta, setOdkryta] = useState(false);
  const [samoocena, setSamoocena] = useState<number | null>(null);
  const [wybor, setWybor] = useState<number | null>(null);

  return (
    <div className="my-6 rounded-2xl border-2 border-teal-200 bg-white p-5 shadow-sm">
      <p className="mb-3 inline-block rounded bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800">🃏 {etykieta}</p>
      <div className="text-lg font-medium">{przod}</div>

      {opcje ? (
        <>
          <div className={`mt-4 grid gap-2 ${opcje.length === 2 ? "grid-cols-2" : "sm:grid-cols-2"}`}>
            {opcje.map((o, j) => {
              let styl = "border-slate-300 hover:border-teal-400 hover:bg-teal-50";
              if (wybor !== null && j === poprawna) styl = "border-emerald-500 bg-emerald-50";
              else if (wybor === j) styl = "border-rose-500 bg-rose-50";
              else if (wybor !== null) styl = "border-slate-200 opacity-60";
              return (
                <button key={j} type="button" disabled={wybor !== null}
                  onClick={() => { setWybor(j); ocen(j === poprawna ? 1 : 0); }}
                  className={`flex items-center gap-3 rounded-lg border-2 px-3 py-2 text-left transition ${styl}`}>
                  {opcje.length > 2 && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{LITERY[j]}</span>}
                  <span className={opcje.length === 2 ? "w-full text-center font-semibold" : ""}>{o}</span>
                </button>
              );
            })}
          </div>
          {wybor !== null && (
            <div role="status" className={`mt-3 rounded-md p-3 ${wybor === poprawna ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
              <b>{wybor === poprawna ? "Dobrze! " : "Nie. "}</b>{tyl}
            </div>
          )}
        </>
      ) : !odkryta ? (
        <div className="mt-4">
          <p className="mb-3 text-sm text-slate-500">Spróbuj przypomnieć sobie odpowiedź (najlepiej zapisz ją na kartce), a potem ją odsłoń.</p>
          <button type="button" onClick={() => setOdkryta(true)} className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800">
            Pokaż odpowiedź
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-xl bg-teal-50/70 p-4">{tyl}</div>
          <p className="mt-4 text-sm font-semibold text-slate-700">Jak Ci poszło?</p>
          <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Oceń, czy pamiętałeś">
            {SAMOOCENA.map((s) => (
              <button key={s.wynik} type="button" aria-pressed={samoocena === s.wynik}
                onClick={() => { setSamoocena(s.wynik); ocen(s.wynik, true); }}
                className={`flex flex-col items-center rounded-lg border-2 px-2 py-2 text-sm font-semibold transition ${samoocena === s.wynik ? s.wybrany : s.styl}`}>
                <span aria-hidden className="text-xl">{s.ikona}</span>{s.napis}
              </button>
            ))}
          </div>
        </>
      )}
      <TerminPowtorki wpis={wpis} className="mt-3" />
    </div>
  );
}
