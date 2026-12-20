"use client";

import { useState } from "react";
import Md from "@/components/Md";
import { zbiorTex, type Przedzial } from "./PrzedzialyOs";

/**
 * „Wartość bezwzględna na osi”: dwa tryby.
 * 1. Odległość: uczeń przesuwa punkty x i a, a widget rysuje łuk i liczy |x − a| jako odległość.
 * 2. Równanie i nierówność: uczeń wybiera środek a, promień r i znak (=, <, ≤, >, ≥),
 *    a widget zaznacza zbiór rozwiązań |x − a| (znak) r na osi i zapisuje go przedziałem.
 */

const MIN = -8;
const MAX = 8;
const KOL = { a: "#7c3aed", x: "#2563eb", w: "#ea580c", luk: "#dc2626" };
const liczba = (v: number) => String(v).replace("-", "−");
const tex = (v: number) => String(v);
const wnetrzeTex = (a: number) => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);

type Znak = "=" | "<" | "<=" | ">" | ">=";
const ZNAKI: { id: Znak; tex: string }[] = [
  { id: "=", tex: "=" },
  { id: "<", tex: "<" },
  { id: "<=", tex: "\\le" },
  { id: ">", tex: ">" },
  { id: ">=", tex: "\\ge" },
];

/* ---------- oś ---------- */

function Os({ children, X, wys = 120, y }: { children: React.ReactNode; X: (v: number) => number; wys?: number; y: number }) {
  const ticks = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);
  return (
    <svg viewBox={`0 0 440 ${wys}`} className="mx-auto w-full max-w-2xl" role="img" aria-label="Oś liczbowa">
      <line x1={8} x2={424} y1={y} y2={y} stroke="#1e293b" strokeWidth={1.5} />
      <path d={`M424,${y - 4} L432,${y} L424,${y + 4} Z`} fill="#1e293b" />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={y - 3} y2={y + 3} stroke="#64748b" />
          <text x={X(t)} y={y + 18} textAnchor="middle" fontSize={11} fill="#64748b">{liczba(t)}</text>
        </g>
      ))}
      {children}
    </svg>
  );
}

const X = (v: number) => 20 + ((v - MIN) / (MAX - MIN)) * 396;

function Suwak({ etykieta, v, set, min = MIN, max = MAX, kolor }: { etykieta: string; v: number; set: (v: number) => void; min?: number; max?: number; kolor: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-28 font-semibold" style={{ color: kolor }}><Md inline>{etykieta}</Md></span>
      <input type="range" min={min} max={max} step={1} value={v} onChange={(e) => set(Number(e.target.value))} className="flex-1" style={{ accentColor: kolor }} />
      <span className="w-8 text-right font-bold">{liczba(v)}</span>
    </label>
  );
}

/* ---------- tryb 1: odległość ---------- */

function TrybOdleglosc() {
  const [x, setX] = useState(-3);
  const [a, setA] = useState(0);
  const d = Math.abs(x - a);
  const y = 78;
  const xa = X(a), xx = X(x);
  const h = Math.min(40, 10 + Math.abs(xx - xa) / 4);
  const roznica = x - a;
  return (
    <div className="space-y-3 rounded-lg bg-white p-3 shadow-sm">
      <Suwak etykieta="liczba $x$" v={x} set={setX} kolor={KOL.x} />
      <Suwak etykieta="punkt $a$" v={a} set={setA} kolor={KOL.a} />
      <Os X={X} y={y}>
        {d > 0 && (
          <>
            <path d={`M${xa},${y - 6} Q${(xa + xx) / 2},${y - 6 - 2 * h} ${xx},${y - 6}`} fill="none" stroke={KOL.luk} strokeWidth={2.4} />
            <text x={(xa + xx) / 2} y={y - 12 - h} textAnchor="middle" fontSize={14} fontWeight={700} fill={KOL.luk}>{d}</text>
          </>
        )}
        <circle cx={xa} cy={y} r={6} fill={KOL.a} />
        <text x={xa} y={y + 34} textAnchor="middle" fontSize={13} fontWeight={700} fill={KOL.a}>a</text>
        <circle cx={xx} cy={y} r={6} fill={KOL.x} />
        <text x={xx} y={y + 34} textAnchor="middle" fontSize={13} fontWeight={700} fill={KOL.x}>x</text>
      </Os>
      <p className="text-lg" aria-live="polite">
        <Md inline>{`$|x-a|=|${tex(x)}-${a < 0 ? `(${a})` : a}|=|${tex(roznica)}|=${d}$`}</Md>
      </p>
      <p className="text-sm text-slate-600">
        {d === 0
          ? "Punkty się pokrywają: odległość wynosi 0."
          : roznica < 0
            ? <>Liczba w środku jest ujemna (<Md inline>{`$${tex(roznica)}$`}</Md>), więc wartość bezwzględna zmienia jej znak. Wynik to odległość między punktami: <b>{d}</b>.</>
            : <>Liczba w środku jest dodatnia, więc wartość bezwzględna jej nie zmienia. Wynik to odległość między punktami: <b>{d}</b>.</>}
        {a === 0 && " Gdy a = 0, liczysz po prostu |x|: odległość x od zera."}
      </p>
    </div>
  );
}

/* ---------- tryb 2: równanie i nierówność ---------- */

function rozwiazanie(a: number, r: number, z: Znak): { punkty: number[]; zbior: Przedzial[] | null; opis: string } {
  if (z === "=") {
    if (r < 0) return { punkty: [], zbior: null, opis: "Odległość nie może być ujemna: brak rozwiązań." };
    if (r === 0) return { punkty: [a], zbior: null, opis: `Tylko sam środek: $x=${a}$.` };
    return { punkty: [a - r, a + r], zbior: null, opis: `Dwie liczby w odległości $${r}$ od $${a}$: $x=${a - r}$ lub $x=${a + r}$.` };
  }
  const blisko = z === "<" || z === "<=";
  const dom = z === "<=" || z === ">=";
  if (blisko) {
    if (r < 0 || (r === 0 && z === "<")) return { punkty: [], zbior: [], opis: "Żadna odległość nie jest tak mała: zbiór pusty." };
    if (r === 0) return { punkty: [a], zbior: [{ a, b: a, ca: true, cb: true }], opis: `Odległość co najwyżej $0$ ma tylko $x=${a}$.` };
    return { punkty: [], zbior: [{ a: a - r, b: a + r, ca: dom, cb: dom }], opis: `Liczby blisko środka: jeden odcinek od $${a - r}$ do $${a + r}$.` };
  }
  if (r < 0 || (r === 0 && z === ">=")) return { punkty: [], zbior: [{ a: null, b: null, ca: false, cb: false }], opis: "Każda odległość jest co najmniej taka: wszystkie liczby rzeczywiste." };
  if (r === 0) return { punkty: [], zbior: [{ a: null, b: a, ca: false, cb: false }, { a, b: null, ca: false, cb: false }], opis: `Wszystkie liczby oprócz $${a}$.` };
  return { punkty: [], zbior: [{ a: null, b: a - r, ca: false, cb: dom }, { a: a + r, b: null, ca: dom, cb: false }], opis: `Liczby daleko od środka: dwie strzałki, od $${a - r}$ w lewo i od $${a + r}$ w prawo.` };
}

function TrybRownanie({ start }: { start: Znak }) {
  const [a, setA] = useState(1);
  const [r, setR] = useState(3);
  const [z, setZ] = useState<Znak>(start);
  const w = rozwiazanie(a, r, z);
  const y = 70;
  const znakTex = ZNAKI.find((q) => q.id === z)!.tex;
  return (
    <div className="space-y-3 rounded-lg bg-white p-3 shadow-sm">
      <Suwak etykieta="środek $a$" v={a} set={setA} min={-4} max={4} kolor={KOL.a} />
      <Suwak etykieta="liczba $r$" v={r} set={setR} min={-2} max={4} kolor={KOL.w} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Znak">
        {ZNAKI.map((q) => (
          <button key={q.id} type="button" onClick={() => setZ(q.id)} aria-pressed={q.id === z}
            className={`rounded-md border px-3 py-1 text-base font-semibold ${q.id === z ? "border-orange-600 bg-orange-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{`$${q.tex}$`}</Md>
          </button>
        ))}
      </div>
      <p className="text-xl font-semibold"><Md inline>{`$|${wnetrzeTex(a)}|${znakTex} ${r}$`}</Md></p>
      <Os X={X} y={y} wys={100}>
        {r > 0 && (
          <>
            <path d={`M${X(a)},${y - 22} L${X(a - r)},${y - 22} M${X(a)},${y - 22} L${X(a + r)},${y - 22}`} stroke={KOL.a} strokeWidth={1.4} strokeDasharray="4 3" />
            <text x={(X(a) + X(a - r)) / 2} y={y - 28} textAnchor="middle" fontSize={12} fontWeight={700} fill={KOL.a}>{r}</text>
            <text x={(X(a) + X(a + r)) / 2} y={y - 28} textAnchor="middle" fontSize={12} fontWeight={700} fill={KOL.a}>{r}</text>
          </>
        )}
        {(w.zbior ?? []).map((q, j) => {
          const xa = q.a === null ? 8 : X(q.a);
          const xb = q.b === null ? 420 : X(q.b);
          const punkt = q.a !== null && q.a === q.b;
          return (
            <g key={j}>
              {!punkt && <line x1={xa} x2={xb} y1={y - 8} y2={y - 8} stroke={KOL.w} strokeWidth={6} opacity={0.85} />}
              {q.a === null && <path d={`M6,${y - 8} l9,-5 v10 Z`} fill={KOL.w} />}
              {q.b === null && <path d={`M424,${y - 8} l-9,-5 v10 Z`} fill={KOL.w} />}
              {q.a !== null && <circle cx={xa} cy={y - 8} r={6} fill={q.ca || punkt ? KOL.w : "#fff"} stroke={KOL.w} strokeWidth={2.5} />}
              {q.b !== null && !punkt && <circle cx={xb} cy={y - 8} r={6} fill={q.cb ? KOL.w : "#fff"} stroke={KOL.w} strokeWidth={2.5} />}
            </g>
          );
        })}
        {w.punkty.map((p) => <circle key={p} cx={X(p)} cy={y - 8} r={6.5} fill={KOL.w} />)}
        <circle cx={X(a)} cy={y} r={4} fill={KOL.a} />
      </Os>
      <div aria-live="polite" className="space-y-1">
        <p className="text-base"><Md inline>{w.opis}</Md></p>
        {w.zbior && <p className="text-base">Zbiór rozwiązań: <Md inline>{`$${zbiorTex(w.zbior)}$`}</Md></p>}
        <p className="text-sm text-slate-600">
          Czytaj <Md inline>{`$|${wnetrzeTex(a)}|$`}</Md> jako „odległość <Md inline>$x$</Md> od <Md inline>{`$${a}$`}</Md>”.
          {" "}Znak <Md inline>{"$<$"}</Md> lub <Md inline>{"$\\le$"}</Md> to „blisko” (odcinek), znak <Md inline>{"$>$"}</Md> lub <Md inline>{"$\\ge$"}</Md> to „daleko” (dwie strzałki).
        </p>
      </div>
    </div>
  );
}

const TRYBY = [
  { id: "odleglosc", nazwa: "Odległość na osi" },
  { id: "rownanie", nazwa: "Równanie i nierówność" },
] as const;

export default function WartoscBezwzgledna({ tryb: start = "odleglosc", znak = "=" }: { tryb?: (typeof TRYBY)[number]["id"]; znak?: Znak }) {
  const [tryb, setTryb] = useState<(typeof TRYBY)[number]["id"]>(start);
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Wartość bezwzględna na osi liczbowej</p>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {TRYBY.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tryb} onClick={() => setTryb(t.id)}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${t.id === tryb ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {t.nazwa}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {tryb === "odleglosc" && <TrybOdleglosc />}
        {tryb === "rownanie" && <TrybRownanie start={znak} />}
      </div>
    </div>
  );
}
