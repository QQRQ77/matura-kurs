"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { rozbierzIdPowtorki } from "@/lib/idPowtorki";
import { xpOstatniejOceny } from "@/lib/postepy";
import { dataKrotko, doPowtorkiDzis, kiedy, LIMIT_POWTOREK_DZIENNIE, pozaPowtorkami, teoriaNaDzis, termin, useStanPowtorek, zadaniaNaDzis, type StanPowtorek } from "@/lib/powtorki";

type Element = { id: string; widok: ReactNode };
type InnaLekcja = { id: string; tytul: string };

type FiszkaSpis = { id: string; lekcje: string[] };

/** Kolejka na dziś: zadania z terminem do końca dnia; w teorii także nowe fiszki (do dziennego limitu). */
function kolejkaDzis(stan: StanPowtorek, ids: Set<string>, teoria?: FiszkaSpis[]) {
  if (teoria) {
    const { stare, nowe } = teoriaNaDzis(stan, teoria, new Date());
    return [...stare, ...nowe].filter((id) => ids.has(id));
  }
  return doPowtorkiDzis(stan, new Date(), (id) => ids.has(id));
}

/** Sesja powtórki: zadania jednej lekcji albo fiszki teorii (`teoria`), po kolei, jedno na ekranie. */
export default function SesjaPowtorki({ lekcjaId, elementy, lekcje, teoria }: { lekcjaId: string; elementy: Element[]; lekcje: InnaLekcja[]; teoria?: FiszkaSpis[] }) {
  const stan = useStanPowtorek();
  const [sesja, setSesja] = useState<{ kolejka: string[]; start: string; runda: number } | null>(null);
  const [nr, setNr] = useState(0);
  const poId = new Map(elementy.map((e) => [e.id, e]));
  const ids = new Set(poId.keys());

  if (!stan) return <p className="text-slate-500">Wczytuję powtórki…</p>;

  const zacznij = (runda: number) => {
    setSesja({ kolejka: kolejkaDzis(stan, ids, teoria), start: new Date().toISOString(), runda });
    setNr(0);
  };

  // Ekran startowy: ile jest na dziś i kiedy kolejne.
  if (!sesja) {
    const naDzis = kolejkaDzis(stan, ids, teoria);
    const wSystemie = elementy.filter((e) => stan.karty[e.id] && !pozaPowtorkami(e.id, stan.karty[e.id]));
    const odlozone = teoria ? 0 : zadaniaNaDzis(stan, new Date()).odlozone.filter((id) => ids.has(id)).length;
    const nastepny = wSystemie.map((e) => termin(stan.karty[e.id])).sort((a, b) => a.getTime() - b.getTime())[0];
    return (
      <div className="rounded-xl border-2 border-indigo-200 bg-white p-6">
        <p className="text-lg font-semibold">
          {naDzis.length > 0 ? `Na dziś: ${naDzis.length} do powtórki.` : "Na dziś wszystko powtórzone."}
        </p>
        <p className="mt-2 text-slate-600">
          {teoria
            ? <>W powtórkach jest {wSystemie.length} z {elementy.length} pytań z teorii. Nowe pytania dochodzą z lekcji, które już zaczynasz (do 15 dziennie).</>
            : <>W powtórkach z tej lekcji jest {wSystemie.length} z {elementy.length} pytań i zadań.</>}
          {odlozone > 0
            ? <> Jeszcze {odlozone} zaległych przejdzie na kolejne dni, bo zadań do powtórki jest najwyżej {LIMIT_POWTOREK_DZIENNIE} dziennie.</>
            : naDzis.length === 0 && nastepny && <> Następna powtórka: <b>{kiedy(nastepny, new Date())}</b> ({dataKrotko(nastepny)}).</>}
        </p>
        {naDzis.length > 0 ? (
          <button type="button" onClick={() => zacznij(1)} className="mt-4 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
            🔁 Zacznij powtórkę ({naDzis.length})
          </button>
        ) : (
          <Link href="/powtorki" className="mt-4 inline-block rounded-lg border-2 border-indigo-700 px-4 py-2 font-semibold text-indigo-800">
            Wróć do listy powtórek
          </Link>
        )}
      </div>
    );
  }

  const { kolejka, start } = sesja;
  const ocenioneTeraz = (id: string) => {
    const w = stan.karty[id];
    return Boolean(w && w.z >= start);
  };

  // Koniec rundy: podsumowanie i co dalej.
  if (nr >= kolejka.length) {
    const ocenione = kolejka.filter(ocenioneTeraz);
    const dobrze = ocenione.filter((id) => stan.karty[id].h.at(-1)?.r === 3).length;
    const xp = ocenione.reduce((s, id) => s + xpOstatniejOceny(id, stan.karty[id].h), 0);
    const zostalo = kolejkaDzis(stan, ids, teoria);
    const inna = teoria ? undefined : lekcje.find((l) => l.id !== lekcjaId && doPowtorkiDzis(stan, new Date(), (id) => rozbierzIdPowtorki(id)?.lekcja === l.id).length > 0);
    return (
      <div role="status" data-czas="powtorki" className="rounded-xl bg-emerald-50 p-6 text-emerald-900">
        <p className="text-xl font-bold">Koniec rundy!</p>
        <p className="mt-2">
          Rozwiązane: {ocenione.length} z {kolejka.length}, w tym bez błędu: {dobrze}.
          {xp > 0 && <> Zdobyte punkty: <Link href="/postepy" className="font-bold underline">+{xp} XP</Link>.</>}
          {zostalo.length > 0
            ? ` Na dziś zostało jeszcze ${zostalo.length}: pominięte i te z błędami. Zadania z błędami najlepiej zrobić jeszcze raz za kilka minut.`
            : teoria ? " Na dziś cała teoria jest powtórzona." : " Na dziś wszystko z tej lekcji jest powtórzone."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {zostalo.length > 0 && (
            <button type="button" onClick={() => zacznij(sesja.runda + 1)} className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white">
              🔁 Powtórz jeszcze raz ({zostalo.length})
            </button>
          )}
          {inna && (
            <Link href={`/powtorki/${inna.id}`} className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white">
              Następna lekcja: {inna.tytul} →
            </Link>
          )}
          <Link href="/powtorki" className="rounded-lg border-2 border-indigo-700 px-4 py-2 font-semibold text-indigo-800">
            Lista powtórek
          </Link>
        </div>
      </div>
    );
  }

  const id = kolejka[nr];
  const el = poId.get(id);
  const gotowe = ocenioneTeraz(id);
  return (
    <div data-czas="powtorki">
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-indigo-50 p-4">
        <p className="font-semibold text-indigo-900">
          {sesja.runda > 1 && `Runda ${sesja.runda} · `}{teoria ? "Pytanie" : "Zadanie"} {nr + 1} z {kolejka.length}
        </p>
        <div className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-indigo-100" aria-hidden>
          <div className="h-full bg-indigo-600 transition-all" style={{ width: `${(100 * nr) / kolejka.length}%` }} />
        </div>
      </div>
      {el && <div key={`${sesja.runda}-${id}`}>{el.widok}</div>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setNr((n) => n + 1)}
          className={gotowe ? "rounded-lg bg-indigo-700 px-5 py-2.5 font-semibold text-white hover:bg-indigo-800" : "rounded-lg border-2 border-slate-300 px-4 py-2 font-medium text-slate-600 hover:bg-slate-50"}>
          {gotowe ? (nr + 1 < kolejka.length ? "Dalej →" : "Zakończ rundę") : "Pomiń"}
        </button>
        {!gotowe && <span className="text-sm text-slate-500">{teoria ? "Wybierz odpowiedź: wynik sam trafi do powtórek." : "Rozwiąż zadanie: wynik sam trafi do powtórek."}</span>}
      </div>
    </div>
  );
}
