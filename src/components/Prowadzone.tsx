"use client";

import { useState, type ReactNode } from "react";
import { LITERY } from "@/lib/losowanie";
import { useLosowaKolejnosc } from "@/lib/useLosowaKolejnosc";

/** Miejsce na odpowiedź: wybór ABCD albo liczba. */
export type PoleOdpowiedzi =
  | { rodzaj: "wybor"; opcje: ReactNode[]; poprawna: number; obrazki: boolean }
  | { rodzaj: "liczba"; poprawna: number; przed?: ReactNode; po?: ReactNode; tolerancja?: number };

export type EtapWidok = PoleOdpowiedzi & {
  pytanie: ReactNode;
  wyjasnienie: ReactNode;
  /** krok z pełnego rozwiązania, pokazywany po „Pokaż ten krok” */
  krok?: ReactNode;
};

type Stan = { proby: number; wynik: "dobrze" | "pokazane" | null; wybrana?: number };

/** Odczytuje liczbę wpisaną przez ucznia: przecinek lub kropka, także ułamek a/b i liczba mieszana „1 1/6”. */
export function liczba(tekst: string): number | null {
  const m = tekst.trim().replace(/\u2212/g, "-").match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (m && Number(m[4]) !== 0) return (m[1] ? -1 : 1) * (Number(m[2]) + Number(m[3]) / Number(m[4]));
  const t = tekst.replace(/\s/g, "").replace(/,/g, ".").replace(/\u2212/g, "-");
  if (t === "") return null;
  const u = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  const x = u ? Number(u[1]) / Number(u[2]) : Number(t);
  return Number.isFinite(x) ? x : null;
}

/** Liczba do pokazania w polu odpowiedzi: 0,25, a przy długim rozwinięciu ułamek zwykły, np. 5/36. */
export function zapisLiczby(x: number) {
  if (Math.abs(x * 1e4 - Math.round(x * 1e4)) >= 1e-6)
    for (let m = 3; m <= 1000; m++) if (Math.abs(x * m - Math.round(x * m)) < 1e-9) return `${Math.round(x * m)}/${m}`;
  return String(x).replace(".", ",");
}

/** Klawiatura telefonu: przy liczbie całkowitej cyfry, przy ułamku pełna, bo na klawiaturze z cyframi nie ma kreski „/”. */
export const klawiatura = (x: number) => (Number.isInteger(x) ? "decimal" : "text");

/** Czy liczba jest poprawna. Gdy wynik ma długie rozwinięcie (np. 256/3), wystarczy podać go do części setnych. */
export function pasuje(x: number, e: { poprawna: number; tolerancja?: number }) {
  const skonczone = Math.abs(e.poprawna * 1e4 - Math.round(e.poprawna * 1e4)) < 1e-6;
  return Math.abs(x - e.poprawna) <= (e.tolerancja ?? (skonczone ? 1e-6 : 0.005));
}

/** Przyciski odpowiedzi A–D; `kolejnosc` = numery odpowiedzi w kolejności na ekranie, `styl` mówi, jak wygląda dana odpowiedź. */
export function WyborABCD({ e, kolejnosc, zablokowane, wybrana, styl, onWybor }: { e: Extract<PoleOdpowiedzi, { rodzaj: "wybor" }>; kolejnosc: number[]; zablokowane: boolean; wybrana?: number; styl: (j: number) => string; onWybor: (j: number) => void }) {
  return (
    <div className={`mt-3 grid gap-2 ${e.obrazki ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {kolejnosc.map((j, nr) => (
        <button key={j} data-pole={`options[${j}]`} type="button" disabled={zablokowane} aria-pressed={j === wybrana} onClick={() => onWybor(j)}
          className={`flex gap-2 rounded-lg border-2 p-2 text-left transition ${e.obrazki ? "flex-col items-center" : "items-center"} ${styl(j)}`}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{LITERY[nr]}</span>
          <span className="w-full">{e.opcje[j]}</span>
        </button>
      ))}
    </div>
  );
}

function Etap({ e, nr, stan, onStan }: { e: EtapWidok; nr: number; stan: Stan; onStan: (s: Stan) => void }) {
  const [wpis, setWpis] = useState("");
  const [blad, setBlad] = useState<string | null>(null);
  const zamkniety = stan.wynik !== null;
  const { kolejnosc } = useLosowaKolejnosc(e.rodzaj === "wybor" ? e.opcje.length : 0);

  const sprawdzLiczbe = () => {
    if (e.rodzaj !== "liczba") return;
    const x = liczba(wpis);
    if (x === null) return setBlad("Wpisz liczbę, np. 12 albo 2,5.");
    if (pasuje(x, e)) {
      setBlad(null);
      onStan({ ...stan, proby: stan.proby + 1, wynik: "dobrze" });
    } else {
      setBlad("Jeszcze nie. Sprawdź rachunek na kartce i spróbuj ponownie.");
      onStan({ ...stan, proby: stan.proby + 1 });
    }
  };
  const wybierz = (j: number) => {
    if (e.rodzaj !== "wybor") return;
    if (j === e.poprawna) {
      setBlad(null);
      onStan({ proby: stan.proby + 1, wynik: "dobrze", wybrana: j });
    } else {
      setBlad(`Odpowiedź ${LITERY[kolejnosc.indexOf(j)]} nie pasuje. Przeczytaj treść jeszcze raz i spróbuj ponownie.`);
      onStan({ ...stan, proby: stan.proby + 1, wybrana: j });
    }
  };

  return (
    <li data-pole={`guided[${nr - 1}]`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p data-pole="question" className="font-medium">
        <span className="mr-1 text-indigo-700">Krok {nr}.</span> {e.pytanie}
      </p>

      {e.rodzaj === "wybor" ? (
        <WyborABCD e={e} kolejnosc={kolejnosc} zablokowane={zamkniety} wybrana={stan.wybrana} onWybor={wybierz}
          styl={(j) =>
            zamkniety && j === e.poprawna ? "border-emerald-500 bg-emerald-50"
            : j === stan.wybrana && j !== e.poprawna ? "border-rose-400 bg-rose-50"
            : zamkniety ? "border-slate-200 bg-white opacity-60"
            : "border-slate-300 bg-white hover:border-indigo-400"} />
      ) : (
        <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={(ev) => { ev.preventDefault(); sprawdzLiczbe(); }}>
          {e.przed}
          <input value={zamkniety && stan.wynik === "pokazane" ? zapisLiczby(e.poprawna) : wpis}
            onChange={(ev) => setWpis(ev.target.value)} disabled={zamkniety} inputMode={klawiatura(e.poprawna)} aria-label={`Wynik kroku ${nr}`}
            className={`w-28 rounded-lg border-2 px-3 py-1.5 focus:border-indigo-500 focus:outline-none ${zamkniety ? "border-emerald-500 bg-emerald-50" : "border-slate-300 bg-white"}`} />
          {e.po}
          {!zamkniety && (
            <button type="submit" className="rounded-lg bg-indigo-700 px-4 py-1.5 font-semibold text-white">Sprawdź</button>
          )}
        </form>
      )}

      {!zamkniety && blad && (
        <div role="status" className="mt-3 flex flex-wrap items-center gap-3 rounded-md bg-rose-50 p-3 text-sm text-rose-900">
          <span>{blad}</span>
          {stan.proby >= 1 && (
            <button type="button" onClick={() => onStan({ ...stan, wynik: "pokazane" })}
              className="ml-auto rounded-md border border-rose-300 bg-white px-2 py-1 text-xs font-semibold text-rose-800">
              Nie wiem, pokaż ten krok
            </button>
          )}
        </div>
      )}

      {zamkniety && (
        <div role="status" data-pole="explain" className={`mt-3 rounded-md p-3 text-sm ${stan.wynik === "dobrze" ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          <b>{stan.wynik === "dobrze" ? (stan.proby === 1 ? "Dobrze! " : "Dobrze, za kolejnym razem. ") : "Tak należało to zrobić: "}</b>
          {stan.wynik === "pokazane" && e.krok ? <div className="mt-1">{e.krok}</div> : e.wyjasnienie}
        </div>
      )}
    </li>
  );
}

/** Rozwiązanie prowadzone: kolejne kroki odblokowują się po poprawnej odpowiedzi albo po „Pokaż ten krok”. */
export default function Prowadzone({ etapy, onKoniec }: { etapy: EtapWidok[]; onKoniec: (samodzielnie: number) => void }) {
  const [stany, setStany] = useState<Stan[]>(() => etapy.map(() => ({ proby: 0, wynik: null })));
  const ile = stany.findIndex((s) => s.wynik === null);
  const widoczne = ile === -1 ? etapy.length : ile + 1;
  const policz = (lista: Stan[]) => lista.filter((s) => s.wynik === "dobrze" && s.proby === 1).length;

  return (
    <div>
      <p className="mb-3 text-sm text-slate-600">
        Wpisuj wyniki kolejnych kroków. Każdy krok sprawdzimy od razu, a całe rozwiązanie zobaczysz na końcu.
      </p>
      <ol className="space-y-3" style={{ listStyle: "none", paddingLeft: 0 }}>
        {etapy.slice(0, widoczne).map((e, i) => (
          <Etap key={i} e={e} nr={i + 1} stan={stany[i]} onStan={(s) => {
            const nowe = stany.map((x, k) => (k === i ? s : x));
            setStany(nowe);
            if (nowe.every((x) => x.wynik !== null)) onKoniec(policz(nowe));
          }} />
        ))}
      </ol>
      {ile === -1 && (
        <p className="mt-4 font-semibold">
          Samodzielnie i za pierwszym razem: {policz(stany)} z {etapy.length} kroków.
        </p>
      )}
    </div>
  );
}
