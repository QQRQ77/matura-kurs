"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Schody potęg”: uczeń wybiera podstawę i wykładnik, widzi potęgę rozpisaną na mnożenie i wartość.
 * Tabela obok pokazuje, że schodząc o jeden wykładnik w dół, dzielimy przez podstawę,
 * stąd a⁰ = 1 i a⁻ⁿ = 1/aⁿ.
 */

type Podstawa = { id: string; tex: string; licz: number; mian: number };

const PODSTAWY: Podstawa[] = [
  { id: "2", tex: "2", licz: 2, mian: 1 },
  { id: "3", tex: "3", licz: 3, mian: 1 },
  { id: "10", tex: "10", licz: 10, mian: 1 },
  { id: "-2", tex: "(-2)", licz: -2, mian: 1 },
  { id: "1/2", tex: "\\left(\\tfrac{1}{2}\\right)", licz: 1, mian: 2 },
];

const MIN = -3;
const MAX = 5;

/** Wartość potęgi jako ułamek licznik/mianownik (dla małych wykładników liczby są dokładne). */
function wartosc(p: Podstawa, n: number): [number, number] {
  const [a, b] = n >= 0 ? [p.licz, p.mian] : [p.mian, p.licz];
  let l = a ** Math.abs(n);
  let m = b ** Math.abs(n);
  if (m < 0) { l = -l; m = -m; }
  return [l, m];
}

function ulamekTex([l, m]: [number, number]) {
  if (m === 1) return String(l);
  return l < 0 ? `-\\frac{${-l}}{${m}}` : `\\frac{${l}}{${m}}`;
}

function rozpisanieTex(p: Podstawa, n: number) {
  if (n === 0) return "1";
  const czyn = Array.from({ length: Math.abs(n) }, () => p.tex).join("\\cdot ");
  return n > 0 ? czyn : `\\frac{1}{${czyn}}`;
}

export default function PotegiSchody() {
  const [pid, setPid] = useState("2");
  const [n, setN] = useState(3);
  const p = PODSTAWY.find((x) => x.id === pid)!;
  const schody = Array.from({ length: MAX - MIN + 1 }, (_, i) => MAX - i);

  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Schody potęg: zmieniaj podstawę i wykładnik</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-600">Podstawa:</span>
        {PODSTAWY.map((x) => (
          <button key={x.id} type="button" onClick={() => setPid(x.id)} aria-pressed={x.id === pid}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${x.id === pid ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{`$${x.tex}$`}</Md>
          </button>
        ))}
      </div>
      <label className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600">
        Wykładnik: <strong className="w-6 text-lg text-indigo-800">{n}</strong>
        <input type="range" min={MIN} max={MAX} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-56 accent-indigo-600" aria-label="Wykładnik" />
      </label>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="rounded-lg bg-white p-4 text-lg shadow-sm">
          <Md>{`$$${p.tex}^{${n}}=${rozpisanieTex(p, n)}=${ulamekTex(wartosc(p, n))}$$`}</Md>
          <p className="text-sm text-slate-600">
            {n > 0 && `Wykładnik ${n} mówi, ile razy mnożymy podstawę przez siebie.`}
            {n === 0 && "Każda liczba (różna od zera) do potęgi zerowej to 1: to wynik zejścia ze schodka 1 o jeden w dół, czyli dzielenia przez podstawę."}
            {n < 0 && `Wykładnik ujemny to odwrotność: ${p.id === "1/2" ? "ułamek się odwraca" : "podstawa ląduje w mianowniku"}, a minus znika z wykładnika.`}
            {p.id === "-2" && n > 0 && (n % 2 === 0 ? " Parzysta liczba minusów daje wynik dodatni." : " Nieparzysta liczba minusów daje wynik ujemny.")}
          </p>
        </div>
        <ol className="rounded-lg bg-white p-3 text-sm shadow-sm" style={{ listStyle: "none", paddingLeft: "0.75rem" }} aria-label="Schody potęg">
          {schody.map((k, i) => (
            <li key={k}>
              <button type="button" onClick={() => setN(k)}
                className={`flex w-full items-center justify-between gap-6 rounded px-2 py-0.5 text-left ${k === n ? "bg-indigo-100 font-bold text-indigo-900" : "hover:bg-slate-50"}`}>
                <Md inline>{`$${p.tex}^{${k}}$`}</Md>
                <Md inline>{`$=${ulamekTex(wartosc(p, k))}$`}</Md>
              </button>
              {i < schody.length - 1 && <p className="pl-8 text-xs text-slate-400">↓ dzielimy przez <Md inline>{`$${p.tex}$`}</Md></p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
