"use client";

import { useState, type ReactNode } from "react";

const LITERY = ["A", "B", "C", "D"] as const;

type Props = {
  tresc: ReactNode;
  odpowiedzi: ReactNode[];
  poprawna: number;
  wyjasnienie: ReactNode;
};

/** Zadanie zamknięte z natychmiastową informacją zwrotną. */
export default function ZadanieABCD({ tresc, odpowiedzi, poprawna, wyjasnienie }: Props) {
  const [wybrana, setWybrana] = useState<number | null>(null);
  const sprawdzone = wybrana !== null;
  const dobrze = wybrana === poprawna;

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="mb-4 font-medium">{tresc}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {odpowiedzi.map((odp, i) => {
          let styl = "border-slate-300 hover:border-indigo-400 hover:bg-indigo-50";
          if (sprawdzone && i === poprawna) styl = "border-emerald-500 bg-emerald-50";
          else if (sprawdzone && i === wybrana) styl = "border-rose-500 bg-rose-50";
          else if (sprawdzone) styl = "border-slate-200 opacity-60";
          return (
            <button
              key={i}
              type="button"
              disabled={sprawdzone}
              onClick={() => setWybrana(i)}
              className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition ${styl}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold">
                {LITERY[i]}
              </span>
              <span>{odp}</span>
            </button>
          );
        })}
      </div>
      {sprawdzone && (
        <div
          role="status"
          className={`mt-4 rounded-lg p-4 ${dobrze ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}
        >
          <p className="font-semibold">
            {dobrze ? "Dobrze!" : `Niestety nie. Poprawna odpowiedź to ${LITERY[poprawna]}.`}
          </p>
          <p className="mt-1">{wyjasnienie}</p>
          <button
            type="button"
            onClick={() => setWybrana(null)}
            className="mt-3 text-sm font-medium underline"
          >
            Spróbuj ponownie
          </button>
        </div>
      )}
    </div>
  );
}
