"use client";

import { useState, type ReactNode } from "react";
import { LITERY } from "@/lib/losowanie";
import { useLosowaKolejnosc } from "@/lib/useLosowaKolejnosc";
import { useOcena } from "@/lib/powtorki";
import TerminPowtorki from "./TerminPowtorki";

/** Pytanie teorii w powtórkach: wybór jednej z odpowiedzi ABCD, ocena od razu i wyjaśnienie. */
export default function Fiszka({ id, etykieta, przod, tyl, opcje, poprawna }: {
  id: string; etykieta: string; przod: ReactNode; tyl: ReactNode; opcje: ReactNode[]; poprawna: number;
}) {
  const { ocen, wpis } = useOcena(id);
  const [wybor, setWybor] = useState<number | null>(null);
  const { kolejnosc } = useLosowaKolejnosc(opcje.length);

  return (
    <div data-m={id} className="my-6 rounded-2xl border-2 border-teal-200 bg-white p-5 shadow-sm">
      <p className="mb-3 inline-block rounded bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800">🧠 {etykieta}</p>
      <div className="text-lg font-medium">{przod}</div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {kolejnosc.map((j, nr) => {
          let styl = "border-slate-300 hover:border-teal-400 hover:bg-teal-50";
          if (wybor !== null && j === poprawna) styl = "border-emerald-500 bg-emerald-50";
          else if (wybor === j) styl = "border-rose-500 bg-rose-50";
          else if (wybor !== null) styl = "border-slate-200 opacity-60";
          return (
            <button key={j} data-pole={`options[${j}]`} type="button" disabled={wybor !== null}
              onClick={() => { setWybor(j); ocen(j === poprawna ? 1 : 0); }}
              className={`flex min-w-0 items-center gap-3 rounded-lg border-2 px-3 py-2 text-left transition ${styl}`}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{LITERY[nr]}</span>
              <span className="min-w-0 flex-1">{opcje[j]}</span>
            </button>
          );
        })}
      </div>
      {wybor !== null && (
        <div role="status" className={`mt-3 rounded-md p-3 ${wybor === poprawna ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          <b>{wybor === poprawna ? "Dobrze! " : `Nie. Poprawna odpowiedź to ${LITERY[kolejnosc.indexOf(poprawna)]}. `}</b>{tyl}
        </div>
      )}
      <TerminPowtorki wpis={wpis} id={id} className="mt-3" />
    </div>
  );
}
