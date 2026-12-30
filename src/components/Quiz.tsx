"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LITERY } from "@/lib/losowanie";
import { useLosowaKolejnosc } from "@/lib/useLosowaKolejnosc";
import { dzien, xpHistorii } from "@/lib/postepy";
import { useOcena, useStanPowtorek } from "@/lib/powtorki";
import TerminPowtorki from "./powtorki/TerminPowtorki";

export type PytanieWidok = { tresc: ReactNode; rysunek?: ReactNode; opcje: ReactNode[]; poprawna: number; wyjasnienie: ReactNode; idPowtorki?: string };

/** Jedno pytanie quizu: wybór odpowiedzi, od razu wyjaśnienie; wynik trafia do powtórek. */
export function Pytanie({ p, nr, wybrana, onWybor, pokazTermin = false }: { p: PytanieWidok; nr?: number; wybrana: number | null; onWybor: (j: number) => void; pokazTermin?: boolean }) {
  const { ocen, wpis } = useOcena(p.idPowtorki);
  const { kolejnosc } = useLosowaKolejnosc(p.opcje.length);
  const w = wybrana;
  return (
    <div data-m={p.idPowtorki} className="contents">
      <div data-pole="question" className="mb-3 font-medium">
        {nr !== undefined && <span className="mr-1 text-violet-700">{nr}.</span>} {p.tresc}
      </div>
      {p.rysunek && <div data-pole="sketch" className="mb-4 rounded-lg border border-slate-200 bg-white p-3">{p.rysunek}</div>}
      <div className="grid gap-2 sm:grid-cols-2">
        {kolejnosc.map((j, miejsce) => {
          let styl = "border-slate-300 hover:border-violet-400 hover:bg-violet-50";
          if (w !== null && j === p.poprawna) styl = "border-emerald-500 bg-emerald-50";
          else if (w !== null && j === w) styl = "border-rose-500 bg-rose-50";
          else if (w !== null) styl = "border-slate-200 opacity-60";
          return (
            <button key={j} data-pole={`options[${j}]`} type="button" disabled={w !== null}
              onClick={() => { onWybor(j); ocen(j === p.poprawna ? 1 : 0); }}
              className={`flex items-center gap-3 rounded-lg border-2 px-3 py-2 text-left transition ${styl}`}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{LITERY[miejsce]}</span>
              <span>{p.opcje[j]}</span>
            </button>
          );
        })}
      </div>
      {w !== null && (
        <div role="status" data-pole="explanation" className={`mt-3 rounded-md p-3 text-sm ${w === p.poprawna ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          <b>{w === p.poprawna ? "Dobrze! " : `Nie. Poprawna odpowiedź to ${LITERY[kolejnosc.indexOf(p.poprawna)]}. `}</b>
          {p.wyjasnienie}
        </div>
      )}
      {pokazTermin && <TerminPowtorki wpis={wpis} id={p.idPowtorki} className="mt-3" />}
    </div>
  );
}

/** Pytanie quizu jako osobne zadanie (w powtórkach). */
export function PytanieSolo({ p, etykieta, pomoc }: { p: PytanieWidok; etykieta: string; pomoc?: ReactNode }) {
  const [wybrana, setWybrana] = useState<number | null>(null);
  return (
    <div className="my-6 rounded-xl border-2 border-violet-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-violet-700">
        <span className="rounded bg-violet-100 px-2 py-0.5">{etykieta}</span>
        {pomoc && <span className="ml-auto">{pomoc}</span>}
      </div>
      <Pytanie p={p} wybrana={wybrana} onWybor={setWybrana} pokazTermin />
    </div>
  );
}

/** Mini-quiz po sekcji teorii: odpowiedź od razu z wyjaśnieniem, na końcu wynik. */
export default function Quiz({ czesc, pytania, pomoc }: { czesc: number; pytania: PytanieWidok[]; pomoc?: ReactNode }) {
  const [wybory, setWybory] = useState<(number | null)[]>(() => pytania.map(() => null));
  /** numer podejścia: nowe podejście to nowa kolejność odpowiedzi */
  const [podejscie, setPodejscie] = useState(1);
  const odpowiedziane = wybory.filter((w) => w !== null).length;
  const dobre = wybory.filter((w, i) => w === pytania[i].poprawna).length;
  const koniec = odpowiedziane === pytania.length;
  const stan = useStanPowtorek();
  // XP zdobyte dziś za pytania tego quizu (każde pytanie liczy się raz dziennie)
  const xp = koniec && stan
    ? pytania.reduce((s, p) => {
        const w = p.idPowtorki ? stan.karty[p.idPowtorki] : undefined;
        if (!w) return s;
        const xp = xpHistorii(p.idPowtorki!, w.h);
        const dzis = dzien(new Date());
        return s + w.h.reduce((t, o, i) => t + (o.r > 0 && dzien(new Date(o.d)) === dzis ? xp[i] : 0), 0);
      }, 0)
    : 0;

  return (
    <div data-czas="zadania" className="mt-8 rounded-xl border-2 border-violet-200 bg-violet-50/60 p-5">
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
            <li key={`${podejscie}-${i}`} className="rounded-lg bg-white p-4 shadow-sm">
              <Pytanie p={p} nr={i + 1} wybrana={w} onWybor={(j) => setWybory((ws) => ws.map((x, k) => (k === i ? j : x)))} />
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
          {xp > 0 && (
            <Link href="/postepy" className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-amber-800 hover:bg-amber-200">+{xp} XP</Link>
          )}
          {pytania.some((p) => p.idPowtorki) && (
            <p className="w-full text-xs text-slate-500">🔁 Odpowiedzi zapisaliśmy w <Link href="/powtorki" className="font-medium text-indigo-700 hover:underline">powtórkach</Link>. Pytania wrócą, zanim zdążysz je zapomnieć.</p>
          )}
          <button type="button" onClick={() => { setWybory(pytania.map(() => null)); setPodejscie((n) => n + 1); }}
            className="ml-auto rounded-lg border-2 border-violet-700 px-3 py-1.5 text-sm font-semibold text-violet-800">
            Spróbuj jeszcze raz
          </button>
        </div>
      )}
    </div>
  );
}
