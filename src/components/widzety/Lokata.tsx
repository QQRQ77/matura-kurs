"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Lokata”: kapitał, oprocentowanie roczne, liczba lat i kapitalizacja.
 * Słupki rok po roku: procent składany (wzór z karty CKE) obok procentu prostego.
 * Przełącznik „spadek wartości” zamienia mnożnik na 1 − p/100.
 */

const zl = (v: number) => v.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tex = (v: number, n = 4) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", "{,}");
const KAP = [
  { k: 1, nazwa: "roczna" },
  { k: 2, nazwa: "półroczna" },
  { k: 4, nazwa: "kwartalna" },
  { k: 12, nazwa: "miesięczna" },
];

function Suwak({ etykieta, v, set, min, max, step = 1, jedn = "", kolor = "#475569" }: { etykieta: string; v: number; set: (v: number) => void; min: number; max: number; step?: number; jedn?: string; kolor?: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-32 font-semibold" style={{ color: kolor }}>{etykieta}</span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} className="flex-1" style={{ accentColor: kolor }} />
      <span className="w-24 text-right font-bold">{v.toLocaleString("pl-PL")}{jedn}</span>
    </label>
  );
}

export default function Lokata() {
  const [K, setK] = useState(1000);
  const [p, setP] = useState(10);
  const [n, setN] = useState(5);
  const [k, setKap] = useState(1);
  const [spadek, setSpadek] = useState(false);
  const pk = p / k;
  const m = spadek ? 1 - p / 100 : 1 + pk / 100;
  const lata = Array.from({ length: n + 1 }, (_, i) => i);
  const skl = lata.map((i) => K * m ** (spadek ? i : i * k));
  const prosty = lata.map((i) => (spadek ? K - (K * p * i) / 100 : K + (K * p * i) / 100));
  const max = Math.max(...skl, ...prosty, K);
  const H = 150;
  const szer = 380 / (n + 1);
  const okr = spadek ? n : n * k;
  const nazwa = KAP.find((x) => x.k === k)!.nazwa;
  return (
    <div className="my-6 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
      <p className="font-semibold text-emerald-900">{spadek ? "Spadek wartości rok po roku" : "Lokata rok po roku"}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Rodzaj zmiany">
        {[false, true].map((s) => (
          <button key={String(s)} type="button" aria-pressed={spadek === s} onClick={() => setSpadek(s)}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${spadek === s ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {s ? "Spadek wartości" : "Lokata"}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-3 rounded-lg bg-white p-3 shadow-sm">
        <Suwak etykieta={spadek ? "wartość na start" : "kapitał K"} v={K} set={setK} min={500} max={20000} step={500} jedn=" zł" />
        <Suwak etykieta={spadek ? "spadek rocznie" : "procent w skali roku"} v={p} set={setP} min={1} max={30} jedn="%" kolor="#16a34a" />
        <Suwak etykieta="liczba lat n" v={n} set={setN} min={1} max={10} kolor="#2563eb" />
        {!spadek && (
          <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Kapitalizacja">
            <span className="w-32 font-semibold text-slate-600">kapitalizacja</span>
            {KAP.map((x) => (
              <button key={x.k} type="button" aria-pressed={k === x.k} onClick={() => setKap(x.k)}
                className={`rounded-md border px-2 py-1 font-semibold ${k === x.k ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
                {x.nazwa}
              </button>
            ))}
          </div>
        )}
        <svg viewBox="0 0 440 200" className="mx-auto w-full max-w-2xl" role="img" aria-label="Słupki kwoty w kolejnych latach">
          {lata.map((i) => {
            const x = 40 + i * szer;
            const w = Math.min(26, szer / 2 - 3);
            const h1 = (skl[i] / max) * H, h2 = (Math.max(prosty[i], 0) / max) * H;
            return (
              <g key={i}>
                <rect x={x} y={170 - h1} width={w} height={h1} rx={3} fill={spadek ? "#dc2626" : "#16a34a"} opacity={0.85} />
                <rect x={x + w + 2} y={170 - h2} width={w} height={h2} rx={3} fill="#94a3b8" />
                <text x={x + w} y={186} textAnchor="middle" fontSize={11} fill="#64748b">{i}</text>
              </g>
            );
          })}
          <line x1={30} x2={430} y1={170} y2={170} stroke="#1e293b" />
          <text x={430} y={198} textAnchor="end" fontSize={11} fill="#64748b">lata</text>
        </svg>
        <p className="flex flex-wrap gap-4 text-xs text-slate-600">
          <span><span className="mr-1 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: spadek ? "#dc2626" : "#16a34a" }} />{spadek ? "spadek o p% od wartości z poprzedniego roku" : "procent składany"}</span>
          <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-slate-400 align-middle" />{spadek ? "błędnie: odejmowanie p% wartości początkowej" : "procent prosty (odsetki tylko od K)"}</span>
        </p>
        <div aria-live="polite" className="space-y-1 text-base">
          {!spadek && k > 1 && (
            <p className="text-sm text-slate-600"><Md inline>{`Kapitalizacja ${nazwa}: na okres $${tex(p)}\\%:${k}=${tex(pk)}\\%$, okresów $${n}\\cdot${k}=${okr}$.`}</Md></p>
          )}
          <p><Md inline>{`$${spadek ? "W" : "K"}_{${n}}=${K.toLocaleString("pl-PL").replace(/\s/g, "\\,")}\\cdot${tex(m, 6)}^{${okr}}\\approx${zl(skl[n]).replace(/\s/g, "\\,").replace(",", "{,}")}$ zł`}</Md></p>
          <p className="text-sm text-slate-600">
            {spadek
              ? <>Po {n} latach zostaje {Math.round((skl[n] / K) * 1000) / 10}% wartości, a nie {Math.max(0, 100 - p * n)}%.</>
              : <>Zysk: {zl(skl[n] - K)} zł. Przy procencie prostym byłoby {zl(prosty[n] - K)} zł.</>}
          </p>
        </div>
      </div>
    </div>
  );
}
