"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Procenty”: dwa tryby.
 * 1. Pasek: uczeń ustawia całość i procent, widzi pasek 0–100% z zaznaczoną częścią i trzy pytania o procent.
 * 2. Zmiany ceny: cena i dwie zmiany procentowe po kolei; widget pokazuje mnożniki, cenę po każdej zmianie
 *    i porównanie z błędnym „dodaniem procentów”.
 */

const KOL = { calosc: "#e2e8f0", czesc: "#2563eb", plus: "#16a34a", minus: "#dc2626", wynik: "#ea580c" };
const zl = (v: number) => (Math.round(v * 100) / 100).toLocaleString("pl-PL", { minimumFractionDigits: Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 });
const tex = (v: number) => zl(v).replace(/\s/g, "\\,").replace(",", "{,}");
const procTex = (p: number) => `${tex(p)}\\%`;

function Suwak({ etykieta, v, set, min, max, step = 1, kolor, jedn = "" }: { etykieta: string; v: number; set: (v: number) => void; min: number; max: number; step?: number; kolor: string; jedn?: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-32 font-semibold" style={{ color: kolor }}>{etykieta}</span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} className="flex-1" style={{ accentColor: kolor }} />
      <span className="w-20 text-right font-bold">{zl(v)}{jedn}</span>
    </label>
  );
}

function TrybPasek() {
  const [a, setA] = useState(80);
  const [p, setP] = useState(30);
  const czesc = (a * p) / 100;
  const W = 400;
  const szer = Math.min(p, 200) / 200 * W;
  const sto = W / 2;
  return (
    <div className="space-y-3 rounded-lg bg-white p-3 shadow-sm">
      <Suwak etykieta="całość (100%)" v={a} set={setA} min={10} max={500} step={10} kolor="#475569" />
      <Suwak etykieta="procent p" v={p} set={setP} min={0} max={200} step={5} kolor={KOL.czesc} jedn="%" />
      <svg viewBox="0 0 440 80" className="mx-auto w-full max-w-2xl" role="img" aria-label={`Pasek: ${p}% z ${a}`}>
        <rect x={20} y={20} width={W} height={32} rx={6} fill="#f1f5f9" />
        <rect x={20} y={20} width={sto} height={32} rx={6} fill={KOL.calosc} />
        <rect x={20} y={20} width={szer} height={32} rx={6} fill={p > 100 ? KOL.plus : KOL.czesc} opacity={0.85} />
        <line x1={20 + sto} x2={20 + sto} y1={12} y2={60} stroke="#1e293b" strokeWidth={2} strokeDasharray="4 3" />
        <text x={20 + sto} y={74} textAnchor="middle" fontSize={12} fill="#1e293b">100% = {zl(a)}</text>
        <text x={20} y={74} fontSize={12} fill="#64748b">0</text>
        <text x={420} y={74} textAnchor="end" fontSize={12} fill="#64748b">200%</text>
      </svg>
      <div aria-live="polite" className="space-y-1 text-base">
        <p><Md inline>{`$${procTex(p)}$ z $${tex(a)}$ to $${tex(p / 100)}\\cdot${tex(a)}=${tex(czesc)}$`}</Md></p>
        <p className="text-sm text-slate-600"><Md inline>{`Jakim procentem liczby $${tex(a)}$ jest $${tex(czesc)}$? $\\frac{${tex(czesc)}}{${tex(a)}}\\cdot100\\%=${procTex(p)}$.`}</Md></p>
        {p > 0 && <p className="text-sm text-slate-600"><Md inline>{`Gdy $${procTex(p)}$ liczby to $${tex(czesc)}$, cała liczba to $${tex(czesc)}:${tex(p / 100)}=${tex(a)}$.`}</Md></p>}
        {p > 100 && <p className="text-sm text-emerald-700">Więcej niż 100% to więcej niż całość.</p>}
      </div>
    </div>
  );
}

function Zmiana({ v, set, nr }: { v: number; set: (v: number) => void; nr: number }) {
  const kolor = v >= 0 ? KOL.plus : KOL.minus;
  return <Suwak etykieta={`zmiana ${nr}`} v={v} set={set} min={-50} max={50} step={5} kolor={kolor} jedn="%" />;
}

function TrybZmiany() {
  const [a, setA] = useState(100);
  const [p, setP] = useState(20);
  const [q, setQ] = useState(-20);
  const m1 = 1 + p / 100, m2 = 1 + q / 100;
  const c1 = a * m1, c2 = c1 * m2;
  const laczna = (m1 * m2 - 1) * 100;
  const zle = p + q;
  const max = Math.max(a, c1, c2);
  const H = 120;
  const slupki = [
    { nazwa: "na początku", v: a, kol: "#475569" },
    { nazwa: "po zmianie 1", v: c1, kol: p >= 0 ? KOL.plus : KOL.minus },
    { nazwa: "po zmianie 2", v: c2, kol: KOL.wynik },
  ];
  const znak = (x: number) => (x > 0 ? "+" : x < 0 ? "−" : "");
  return (
    <div className="space-y-3 rounded-lg bg-white p-3 shadow-sm">
      <Suwak etykieta="cena na początku" v={a} set={setA} min={50} max={500} step={10} kolor="#475569" jedn=" zł" />
      <Zmiana v={p} set={setP} nr={1} />
      <Zmiana v={q} set={setQ} nr={2} />
      <svg viewBox="0 0 440 170" className="mx-auto w-full max-w-xl" role="img" aria-label="Słupki ceny po kolejnych zmianach">
        {slupki.map((s, i) => {
          const h = (s.v / max) * H;
          const x = 50 + i * 130;
          return (
            <g key={s.nazwa}>
              <rect x={x} y={140 - h} width={80} height={h} rx={4} fill={s.kol} opacity={0.85} />
              <text x={x + 40} y={134 - h} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1e293b">{zl(s.v)} zł</text>
              <text x={x + 40} y={158} textAnchor="middle" fontSize={12} fill="#64748b">{s.nazwa}</text>
            </g>
          );
        })}
        <line x1={30} x2={430} y1={140} y2={140} stroke="#1e293b" />
      </svg>
      <div aria-live="polite" className="space-y-1 text-base">
        <p><Md inline>{`$${tex(a)}\\cdot${tex(m1)}\\cdot${tex(m2)}=${tex(c2)}$ zł`}</Md></p>
        <p><Md inline>{`Mnożnik łączny: $${tex(m1)}\\cdot${tex(m2)}=${tex(m1 * m2)}$, czyli ${Math.abs(laczna) < 1e-9 ? "bez zmiany" : (laczna > 0 ? "wzrost" : "spadek") + ` o $${procTex(Math.abs(laczna))}$`}.`}</Md></p>
        {Math.abs(zle - laczna) > 1e-9 && (
          <p className="text-sm text-red-700">
            <Md inline>{`Dodanie procentów dałoby $${znak(zle)}${procTex(Math.abs(zle))}$ – to błąd, bo druga zmiana liczy się od ceny po pierwszej.`}</Md>
          </p>
        )}
      </div>
    </div>
  );
}

const TRYBY = [
  { id: "pasek", nazwa: "Procent z liczby" },
  { id: "zmiany", nazwa: "Zmiany ceny po kolei" },
] as const;

export default function Procenty({ tryb: start = "pasek" }: { tryb?: (typeof TRYBY)[number]["id"] }) {
  const [tryb, setTryb] = useState<(typeof TRYBY)[number]["id"]>(start);
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Procenty na pasku</p>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {TRYBY.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tryb} onClick={() => setTryb(t.id)}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${t.id === tryb ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {t.nazwa}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {tryb === "pasek" && <TrybPasek />}
        {tryb === "zmiany" && <TrybZmiany />}
      </div>
    </div>
  );
}
