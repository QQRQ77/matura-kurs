"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Wzory skróconego mnożenia na kwadratach”: trzy tryby z suwakami a i b.
 * (a+b)²: kwadrat o boku a+b dzieli się na a², dwa prostokąty ab i b².
 * (a−b)²: z kwadratu a² odcinamy dwa paski ab; róg b² odcięliśmy dwa razy, więc go dodajemy.
 * a²−b²: z kwadratu a² wycinamy róg b², a resztę przekładamy w prostokąt (a+b)(a−b).
 */

const KOL = { a2: "#2563eb", ab: "#16a34a", b2: "#dc2626", wynik: "#7c3aed" };
const TRYBY = [
  { id: "suma", nazwa: "(a + b)²" },
  { id: "roznica", nazwa: "(a − b)²" },
  { id: "kwadraty", nazwa: "a² − b²" },
] as const;
type Tryb = (typeof TRYBY)[number]["id"];

function Prost({ x, y, w, h, kol, napis, op = 0.18 }: { x: number; y: number; w: number; h: number; kol: string; napis?: string; op?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={kol} fillOpacity={op} stroke={kol} strokeWidth={2} />
      {napis && w > 22 && h > 18 && <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={kol}>{napis}</text>}
    </g>
  );
}

export default function KwadratSumy({ tryb: start = "suma" }: { tryb?: Tryb }) {
  const [tryb, setTryb] = useState<Tryb>(start);
  const [a, setA] = useState(5);
  const [b, setB] = useState(2);
  const bb = tryb === "suma" ? b : Math.min(b, a - 1);
  const s = tryb === "suma" ? 230 / (a + bb) : 230 / a;
  const A = a * s, B = bb * s;
  let rys: React.ReactNode, wzor: string, liczby: string, opis: string;
  if (tryb === "suma") {
    rys = (
      <g transform="translate(40,20)">
        <Prost x={0} y={0} w={A} h={A} kol={KOL.a2} napis="a²" />
        <Prost x={A} y={0} w={B} h={A} kol={KOL.ab} napis="ab" />
        <Prost x={0} y={A} w={A} h={B} kol={KOL.ab} napis="ab" />
        <Prost x={A} y={A} w={B} h={B} kol={KOL.b2} napis="b²" />
        <text x={A / 2} y={-6} textAnchor="middle" fontSize={13} fill="#1e293b">a = {a}</text>
        <text x={A + B / 2} y={-6} textAnchor="middle" fontSize={13} fill="#1e293b">b = {bb}</text>
      </g>
    );
    wzor = "(a+b)^2=\\textcolor{#2563eb}{a^2}+\\textcolor{#16a34a}{2ab}+\\textcolor{#dc2626}{b^2}";
    liczby = `(${a}+${bb})^2=${a * a}+${2 * a * bb}+${bb * bb}=${(a + bb) ** 2}`;
    opis = "Kwadrat o boku a + b składa się z kwadratu a², kwadratu b² i dwóch prostokątów ab. Dlatego (a + b)² to nie a² + b²: brakuje 2ab.";
  } else if (tryb === "roznica") {
    const C = A - B;
    rys = (
      <g transform="translate(40,20)">
        <rect x={0} y={0} width={A} height={A} fill="none" stroke="#1e293b" strokeWidth={2} />
        <Prost x={0} y={0} w={C} h={C} kol={KOL.wynik} napis="(a−b)²" op={0.22} />
        <Prost x={C} y={0} w={B} h={A} kol={KOL.ab} op={0.12} />
        <Prost x={0} y={C} w={A} h={B} kol={KOL.ab} op={0.12} />
        <Prost x={C} y={C} w={B} h={B} kol={KOL.b2} napis="b²" op={0.35} />
        <text x={A / 2} y={-6} textAnchor="middle" fontSize={13} fill="#1e293b">a = {a}</text>
        <text x={C + B / 2} y={A + 18} textAnchor="middle" fontSize={13} fill={KOL.ab}>b = {bb}</text>
      </g>
    );
    wzor = "(a-b)^2=\\textcolor{#2563eb}{a^2}-\\textcolor{#16a34a}{2ab}+\\textcolor{#dc2626}{b^2}";
    liczby = `(${a}-${bb})^2=${a * a}-${2 * a * bb}+${bb * bb}=${(a - bb) ** 2}`;
    opis = "Z dużego kwadratu a² odcinamy dwa zielone paski a·b. Czerwony róg b² leży w obu paskach, więc odcięliśmy go dwa razy: trzeba go raz dodać z powrotem.";
  } else {
    const C = A - B;
    rys = (
      <>
        <g transform="translate(20,20)">
          <Prost x={0} y={0} w={C} h={A} kol={KOL.a2} napis="I" />
          <Prost x={C} y={0} w={B} h={C} kol={KOL.ab} napis="II" />
          <rect x={C} y={C} width={B} height={B} fill="none" stroke={KOL.b2} strokeDasharray="5 4" strokeWidth={2} />
          <text x={C + B / 2} y={C + B / 2 + 5} textAnchor="middle" fontSize={13} fill={KOL.b2}>b²</text>
          <text x={A / 2} y={-6} textAnchor="middle" fontSize={13} fill="#1e293b">a² bez rogu b²</text>
        </g>
        <g transform="translate(290,60)">
          <Prost x={0} y={0} w={A} h={C} kol={KOL.a2} napis="I" />
          <Prost x={A} y={0} w={B} h={C} kol={KOL.ab} napis="II" />
          <text x={(A + B) / 2} y={-6} textAnchor="middle" fontSize={13} fill="#1e293b">a + b = {a + bb}</text>
          <text x={A + B + 6} y={C / 2 + 5} fontSize={13} fill="#1e293b">a − b = {a - bb}</text>
        </g>
      </>
    );
    wzor = "a^2-b^2=(a+b)(a-b)";
    liczby = `${a}^2-${bb}^2=${a * a - bb * bb}=(${a}+${bb})(${a}-${bb})=${a + bb}\\cdot${a - bb}`;
    opis = "Po wycięciu rogu b² zostaje kształt L. Kawałki I i II układają się w prostokąt o bokach a + b i a − b, a pole się nie zmienia.";
  }
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Wzory skróconego mnożenia na kwadratach</p>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {TRYBY.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tryb} onClick={() => setTryb(t.id)}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${t.id === tryb ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {t.nazwa}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-3 rounded-lg bg-white p-3 shadow-sm">
        <label className="flex items-center gap-2 text-sm">
          <span className="w-10 font-semibold text-blue-700">a</span>
          <input type="range" min={2} max={9} value={a} onChange={(e) => setA(Number(e.target.value))} className="flex-1" style={{ accentColor: KOL.a2 }} />
          <span className="w-8 text-right font-bold">{a}</span>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="w-10 font-semibold text-red-700">b</span>
          <input type="range" min={1} max={6} value={b} onChange={(e) => setB(Number(e.target.value))} className="flex-1" style={{ accentColor: KOL.b2 }} />
          <span className="w-8 text-right font-bold">{bb}</span>
        </label>
        <svg viewBox="0 0 560 290" className="mx-auto w-full max-w-xl" role="img" aria-label={opis}>{rys}</svg>
        <div aria-live="polite" className="space-y-1 text-base">
          <p className="text-lg"><Md inline>{`$${wzor}$`}</Md></p>
          <p><Md inline>{`$${liczby}$`}</Md></p>
          <p className="text-sm text-slate-600">{opis}</p>
          {tryb !== "suma" && b >= a && <p className="text-sm text-amber-800">Na rysunku b musi być mniejsze od a, więc ustawiłem b = {bb}.</p>}
        </div>
      </div>
    </div>
  );
}
