"use client";

import { useState, type ReactNode } from "react";

const LITERY = ["A", "B", "C", "D"];

export type PytanieWidok = { tresc: ReactNode; opcje: ReactNode[]; poprawna: number; wyjasnienie: ReactNode };

/** Mini-quiz po sekcji teorii: odpowiedź od razu z wyjaśnieniem, na końcu wynik. */
export default function Quiz({ czesc, pytania, pomoc }: { czesc: number; pytania: PytanieWidok[]; pomoc?: ReactNode }) {
  const [wybory, setWybory] = useState<(number | null)[]>(() => pytania.map(() => null));
  const odpowiedziane = wybory.filter((w) => w !== null).length;
  const dobre = wybory.filter((w, i) => w === pytania[i].poprawna).length;
  const koniec = odpowiedziane === pytania.length;

  return (
    <div className="mt-8 rounded-xl border-2 border-violet-200 bg-violet-50/60 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-lg font-bold text-violet-900">✅ Sprawdź, czy rozumiesz część {czesc}</p>
        <span className="text-sm text-violet-700">
          {odpowiedziane}/{pytania.length} odpowiedzi
        </span>
        {pomoc && <span className="ml-auto">{pomoc}</span>}
      </div>

      <ol className="mt-4 space-y-5" style={{ listStyle: "none", paddingLeft: 0 }}>
        {pytania.map((p, i) => {
          const w = wybory[i];
          return (
            <li key={i} className="rounded-lg bg-white p-4 shadow-sm">
              <div className="mb-3 font-medium">
                <span className="mr-1 text-violet-700">{i + 1}.</span> {p.tresc}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {p.opcje.map((o, j) => {
                  let styl = "border-slate-300 hover:border-violet-400 hover:bg-violet-50";
                  if (w !== null && j === p.poprawna) styl = "border-emerald-500 bg-emerald-50";
                  else if (w !== null && j === w) styl = "border-rose-500 bg-rose-50";
                  else if (w !== null) styl = "border-slate-200 opacity-60";
                  return (
                    <button key={j} type="button" disabled={w !== null}
                      onClick={() => setWybory((ws) => ws.map((x, k) => (k === i ? j : x)))}
                      className={`flex items-center gap-3 rounded-lg border-2 px-3 py-2 text-left transition ${styl}`}>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{LITERY[j]}</span>
                      <span>{o}</span>
                    </button>
                  );
                })}
              </div>
              {w !== null && (
                <div role="status" className={`mt-3 rounded-md p-3 text-sm ${w === p.poprawna ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
                  <b>{w === p.poprawna ? "Dobrze! " : `Nie. Poprawna odpowiedź to ${LITERY[p.poprawna]}. `}</b>
                  {p.wyjasnienie}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {koniec && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg bg-white p-4">
          <p className="font-semibold">
            Wynik: {dobre}/{pytania.length}.{" "}
            {dobre === pytania.length
              ? "Świetnie, możesz iść dalej."
              : dobre >= pytania.length / 2
                ? "Nieźle. Przeczytaj wyjaśnienia przy błędnych odpowiedziach."
                : "Wróć jeszcze raz do tej części i spróbuj ponownie."}
          </p>
          <button type="button" onClick={() => setWybory(pytania.map(() => null))}
            className="ml-auto rounded-lg border-2 border-violet-700 px-3 py-1.5 text-sm font-semibold text-violet-800">
            Spróbuj jeszcze raz
          </button>
        </div>
      )}
    </div>
  );
}
