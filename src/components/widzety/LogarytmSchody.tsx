"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Schody logarytmu”: te same schody potęg co przy potęgach, ale czytane odwrotnie.
 * Uczeń wybiera podstawę i klika liczbę na schodach; widget pokazuje, że logarytm to wykładnik:
 * log_a b = k, bo a^k = b. W trybie „Zgadnij” losuje liczbę, a uczeń wskazuje wykładnik.
 */

type Podstawa = { id: string; tex: string; licz: number; mian: number; max: number };

const PODSTAWY: Podstawa[] = [
  { id: "2", tex: "2", licz: 2, mian: 1, max: 6 },
  { id: "3", tex: "3", licz: 3, mian: 1, max: 4 },
  { id: "5", tex: "5", licz: 5, mian: 1, max: 3 },
  { id: "10", tex: "10", licz: 10, mian: 1, max: 4 },
  { id: "1/2", tex: "\\tfrac{1}{2}", licz: 1, mian: 2, max: 4 },
];
const MIN = -3;

function wartosc(p: Podstawa, n: number): [number, number] {
  const [a, b] = n >= 0 ? [p.licz, p.mian] : [p.mian, p.licz];
  return [a ** Math.abs(n), b ** Math.abs(n)];
}

function ulamekTex([l, m]: [number, number]) {
  return m === 1 ? String(l) : `\\frac{${l}}{${m}}`;
}

function podstawaPotegi(p: Podstawa) {
  return p.mian === 1 ? p.tex : `\\left(${p.tex}\\right)`;
}

export default function LogarytmSchody() {
  const [pid, setPid] = useState("2");
  const [k, setK] = useState(3);
  const [cel, setCel] = useState<number | null>(null);
  const [proba, setProba] = useState<number | null>(null);
  const p = PODSTAWY.find((x) => x.id === pid)!;
  const schody = Array.from({ length: p.max - MIN + 1 }, (_, i) => p.max - i);
  const b = ulamekTex(wartosc(p, k));

  const wybierzPodstawe = (id: string) => {
    const nowa = PODSTAWY.find((x) => x.id === id)!;
    setPid(id);
    setK((s) => Math.min(s, nowa.max));
    setCel(null);
    setProba(null);
  };

  const losuj = () => {
    let n = k;
    while (n === k || n === cel) n = MIN + Math.floor(Math.random() * (p.max - MIN + 1));
    setCel(n);
    setProba(null);
  };

  const kliknij = (n: number) => {
    if (cel !== null) {
      setProba(n);
      if (n === cel) setK(n);
    } else setK(n);
  };

  return (
    <div className="my-6 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
      <p className="font-semibold text-violet-900">Schody logarytmu: logarytm to wykładnik</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-600">Podstawa:</span>
        {PODSTAWY.map((x) => (
          <button key={x.id} type="button" onClick={() => wybierzPodstawe(x.id)} aria-pressed={x.id === pid}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${x.id === pid ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{`$${x.tex}$`}</Md>
          </button>
        ))}
        <button type="button" onClick={losuj}
          className="ml-auto rounded-md border border-violet-600 bg-white px-3 py-1 text-sm font-semibold text-violet-700 hover:bg-violet-50">
          {cel === null ? "Zgadnij logarytm" : "Inna liczba"}
        </button>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="rounded-lg bg-white p-4 text-lg shadow-sm" aria-live="polite">
          {cel === null ? (
            <>
              <p className="text-sm text-slate-600">Kliknij liczbę na schodach. Pytanie brzmi zawsze tak samo:</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                Do jakiej potęgi trzeba podnieść <Md inline>{`$${p.tex}$`}</Md>, żeby otrzymać <Md inline>{`$${b}$`}</Md>?
              </p>
              <Md>{`$$\\log_{${p.tex}}${b}=${k},\\quad\\text{bo}\\quad ${podstawaPotegi(p)}^{${k}}=${b}$$`}</Md>
              <p className="text-sm text-slate-600">
                {k > 0 && "Liczba większa od 1 przy podstawie większej od 1: logarytm jest dodatni."}
                {k === 0 && "Każda podstawa do potęgi zerowej daje 1, więc logarytm z 1 jest zawsze równy 0."}
                {k < 0 && p.mian === 1 && "Ułamek mniejszy od 1: trzeba zejść poniżej zera, więc logarytm jest ujemny."}
                {p.mian !== 1 && k > 0 && " (Przy podstawie 1/2 jest odwrotnie: duże wykładniki dają małe ułamki.)"}
                {p.mian !== 1 && k < 0 && "Przy podstawie 1/2 wykładnik ujemny daje liczbę większą od 1."}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-600">Wskaż na schodach wykładnik, czyli wartość logarytmu:</p>
              <Md>{`$$\\log_{${p.tex}}${ulamekTex(wartosc(p, cel))}=\\ ?$$`}</Md>
              {proba !== null && proba === cel && (
                <p className="text-sm font-semibold text-emerald-700">
                  Dobrze! <Md inline>{`$${podstawaPotegi(p)}^{${cel}}=${ulamekTex(wartosc(p, cel))}$`}</Md>, więc logarytm wynosi <Md inline>{`$${cel}$`}</Md>.
                </p>
              )}
              {proba !== null && proba !== cel && (
                <p className="text-sm font-semibold text-rose-700">
                  Nie: <Md inline>{`$${podstawaPotegi(p)}^{${proba}}=${ulamekTex(wartosc(p, proba))}$`}</Md>. Szukasz potęgi równej <Md inline>{`$${ulamekTex(wartosc(p, cel))}$`}</Md>. Spróbuj jeszcze raz.
                </p>
              )}
            </>
          )}
        </div>
        <ol className="rounded-lg bg-white p-3 text-sm shadow-sm" style={{ listStyle: "none", paddingLeft: "0.75rem" }} aria-label="Schody potęg">
          {schody.map((n) => {
            const aktywny = cel === null ? n === k : proba === n;
            const kolor = cel !== null && proba === n ? (n === cel ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900") : "bg-violet-100 text-violet-900";
            return (
              <li key={n}>
                <button type="button" onClick={() => kliknij(n)}
                  className={`flex w-full items-center justify-between gap-6 rounded px-2 py-1 text-left ${aktywny ? `${kolor} font-bold` : "hover:bg-slate-50"}`}>
                  <span className="font-semibold">{cel === null ? <Md inline>{`$${ulamekTex(wartosc(p, n))}$`}</Md> : <Md inline>{`$${podstawaPotegi(p)}^{${n}}$`}</Md>}</span>
                  <span className="text-slate-500">{cel === null ? <Md inline>{`$=${podstawaPotegi(p)}^{${n}}$`}</Md> : <Md inline>{`wykładnik $${n}$`}</Md>}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
