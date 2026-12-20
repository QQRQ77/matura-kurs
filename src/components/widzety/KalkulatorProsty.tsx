"use client";

import { useState } from "react";
import katex from "katex";

/**
 * Kalkulator prosty jak na maturze: cztery działania, procent, pierwiastek kwadratowy i pamięć.
 * Liczy działania po kolei, tak jak naciskasz klawisze (bez kolejności działań), a taśma pokazuje, co policzył.
 * Pod spodem zadania: uczeń liczy na kalkulatorze i sprawdza wynik z wyświetlacza.
 */

type Dz = "+" | "−" | "×" | "÷";
type Stan = { disp: string; acc: number | null; op: Dz | null; operand: boolean; nowy: boolean; mem: number; tasma: string[]; blad: boolean };
const START: Stan = { disp: "0", acc: null, op: null, operand: false, nowy: true, mem: 0, tasma: [], blad: false };

const num = (s: string) => Number(s.replace(",", "."));
function fmt(x: number): string | null {
  if (!Number.isFinite(x) || Math.abs(x) >= 1e10) return null;
  return String(Number(x.toPrecision(10))).replace(".", ",");
}
function licz(a: number, op: Dz, b: number) {
  return op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
}
const dopisz = (t: string[], linia: string) => [...t, linia].slice(-6);

function wykonaj(s: Stan, k: string): Stan {
  if (k === "C") return { ...START, mem: s.mem, tasma: s.tasma };
  if (s.blad) return s;
  const blad = (t = s.tasma): Stan => ({ ...s, disp: "E", blad: true, tasma: dopisz(t, "błąd (np. dzielenie przez 0)") });
  const x = num(s.disp);
  /** Dokończ czekające działanie (jak „=”). */
  const rownaSie = (st: Stan): Stan | null => {
    if (!st.op || st.acc === null || !st.operand) return st;
    const r = licz(st.acc, st.op, num(st.disp));
    const f = fmt(r);
    if (f === null) return null;
    return { ...st, disp: f, acc: null, op: null, operand: true, nowy: true, tasma: dopisz(st.tasma, `${fmt(st.acc)} ${st.op} ${st.disp} = ${f}`) };
  };

  if (/^[0-9]$/.test(k) || k === ",") {
    if (s.nowy) return { ...s, disp: k === "," ? "0," : k, nowy: false, operand: true };
    if (k === "," && s.disp.includes(",")) return s;
    if (s.disp.replace(/[^0-9]/g, "").length >= 10) return s;
    return { ...s, disp: s.disp === "0" && k !== "," ? k : s.disp + k, operand: true };
  }
  if (k === "+" || k === "−" || k === "×" || k === "÷") {
    if (s.op && s.operand) {
      const r = rownaSie(s);
      if (!r) return blad();
      return { ...r, acc: num(r.disp), op: k, operand: false, nowy: true };
    }
    return { ...s, acc: s.op ? s.acc : x, op: k, operand: false, nowy: true };
  }
  if (k === "=") {
    const r = rownaSie(s);
    return r ?? blad();
  }
  if (k === "√") {
    if (x < 0) return blad();
    const f = fmt(Math.sqrt(x))!;
    return { ...s, disp: f, operand: true, nowy: true, tasma: dopisz(s.tasma, `√ ${s.disp} = ${f}`) };
  }
  if (k === "±") return { ...s, disp: fmt(-x) ?? s.disp, operand: true };
  if (k === "%") {
    let r = x / 100;
    let opis = `${s.disp} % = `;
    if (s.op && s.acc !== null) {
      const a = s.acc;
      r = s.op === "×" ? (a * x) / 100 : s.op === "÷" ? a / (x / 100) : s.op === "+" ? a + (a * x) / 100 : a - (a * x) / 100;
      opis = `${fmt(a)} ${s.op} ${s.disp} % = `;
    }
    const f = fmt(r);
    if (f === null) return blad();
    return { ...s, disp: f, acc: null, op: null, operand: true, nowy: true, tasma: dopisz(s.tasma, opis + f) };
  }
  if (k === "M+" || k === "M−") {
    const r = rownaSie(s);
    if (!r) return blad();
    const v = num(r.disp);
    const mem = k === "M+" ? r.mem + v : r.mem - v;
    return { ...r, mem, nowy: true, tasma: dopisz(r.tasma, `${k} ${r.disp} → pamięć = ${fmt(mem)}`) };
  }
  if (k === "MR") return { ...s, disp: fmt(s.mem) ?? "0", operand: true, nowy: true };
  if (k === "MC") return { ...s, mem: 0, tasma: dopisz(s.tasma, "MC → pamięć = 0") };
  return s;
}

const KLAWISZE = [
  ["MC", "MR", "M−", "M+"],
  ["C", "±", "%", "√"],
  ["7", "8", "9", "÷"],
  ["4", "5", "6", "×"],
  ["1", "2", "3", "−"],
  ["0", ",", "=", "+"],
];

type Wyzwanie = { tex: string; wynik: number; klawisze: string; uwaga: string };
const WYZWANIA: Wyzwanie[] = [
  { tex: "2+3\\cdot 4", wynik: 14, klawisze: "3 × 4 = + 2 =", uwaga: "Kalkulator prosty liczy po kolei. Wpisane „2 + 3 × 4 =” da 20, a dobrze jest 14. Mnożenie wpisz pierwsze." },
  { tex: "\\dfrac{12+8}{5}", wynik: 4, klawisze: "12 + 8 = ÷ 5 =", uwaga: "Kreska ułamkowa działa jak nawias: najpierw cały licznik, potem dzielenie." },
  { tex: "15\\%\\ \\text{z liczby}\\ 240", wynik: 36, klawisze: "240 × 15 %   albo   240 × 0,15 =", uwaga: "15% to 0,15. Klawisz % po mnożeniu od razu daje wynik." },
  { tex: "\\sqrt{3^2+4^2}", wynik: 5, klawisze: "3 × 3 = M+   4 × 4 = M+   MR √", uwaga: "Pamięć M+ dodaje wynik do pamięci, MR go przywołuje. Pierwiastek liczysz na końcu z całej sumy." },
  { tex: "\\dfrac{7}{8}\\ \\text{jako ułamek dziesiętny}", wynik: 0.875, klawisze: "7 ÷ 8 =", uwaga: "Ułamek to dzielenie licznika przez mianownik. Przydaje się do porównywania odpowiedzi." },
  { tex: "3{,}14\\cdot 2{,}5^2", wynik: 19.625, klawisze: "2,5 × 2,5 = × 3,14 =", uwaga: "Najpierw potęga (mnożysz liczbę przez siebie), potem reszta." },
  { tex: "\\dfrac{6}{2+1}", wynik: 2, klawisze: "2 + 1 = M+   C   6 ÷ MR =", uwaga: "Mianownik policz wcześniej i schowaj w pamięci. Wpisane „6 ÷ 2 + 1 =” da 4, a to błąd." },
];

function Tex({ tex }: { tex: string }) {
  return <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { throwOnError: false }) }} />;
}

export default function KalkulatorProsty() {
  const [s, setS] = useState<Stan>(START);
  const [wyniki, setWyniki] = useState<Record<number, boolean>>({});
  const [podpowiedz, setPodpowiedz] = useState<Record<number, boolean>>({});
  const nacisnij = (k: string) => setS((st) => wykonaj(st, k));

  return (
    <div className="my-6 rounded-xl border-2 border-indigo-200 bg-white p-5">
      <p className="text-lg font-bold">🧮 Kalkulator prosty: wypróbuj</p>
      <p className="mt-1 text-sm text-slate-600">
        Działa jak prosty kalkulator na maturze: liczy po kolei, w takiej kolejności, w jakiej naciskasz klawisze. Wpisz „2 + 3 × 4 =” i zobacz, co wyjdzie.
      </p>
      <div className="mt-4 flex flex-wrap gap-5">
        <div className="w-64 shrink-0 rounded-2xl bg-slate-800 p-3 shadow-lg">
          <div className="mb-3 rounded-lg bg-lime-100 px-3 py-2 text-right font-mono text-slate-900">
            <div className="flex justify-between text-xs text-slate-500">
              <span>{s.mem !== 0 ? "M" : " "}</span>
              <span>{s.op ?? " "}</span>
            </div>
            <div className="truncate text-3xl" aria-live="polite" aria-label="Wyświetlacz">{s.disp}</div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {KLAWISZE.flat().map((k) => (
              <button key={k} type="button" onClick={() => nacisnij(k)}
                className={`h-11 rounded-lg text-lg font-semibold transition active:scale-95 ${/^[0-9,]$/.test(k) ? "bg-slate-100 text-slate-900 hover:bg-white" : k === "C" ? "bg-rose-500 text-white hover:bg-rose-400" : k === "=" ? "bg-indigo-500 text-white hover:bg-indigo-400" : k.startsWith("M") ? "bg-slate-600 text-sm text-white hover:bg-slate-500" : "bg-amber-400 text-slate-900 hover:bg-amber-300"}`}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-56 flex-1">
          <p className="text-sm font-semibold text-slate-700">Taśma: co policzył kalkulator</p>
          {s.tasma.length === 0 ? (
            <p className="mt-1 text-sm italic text-slate-500">Tu pojawią się kolejne działania.</p>
          ) : (
            <ol className="mt-1 space-y-1 font-mono text-sm" style={{ listStyle: "none", paddingLeft: 0 }}>
              {s.tasma.map((t, i) => <li key={i} className="rounded bg-slate-50 px-2 py-1">{t}</li>)}
            </ol>
          )}
          <p className="mt-3 text-xs text-slate-500">M+ dodaje liczbę z wyświetlacza do pamięci, M− odejmuje, MR pokazuje pamięć, MC ją czyści. C kasuje wpis, ale nie pamięć.</p>
        </div>
      </div>

      <p className="mt-6 font-semibold">Zadania: policz na kalkulatorze powyżej, a potem sprawdź wynik z wyświetlacza</p>
      <ol className="mt-2 space-y-2" style={{ listStyle: "none", paddingLeft: 0 }}>
        {WYZWANIA.map((w, i) => (
          <li key={i} className="rounded-lg border border-slate-200 p-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-slate-500">{i + 1}.</span>
              <span className="text-lg"><Tex tex={w.tex} /></span>
              <span className="ml-auto flex flex-wrap gap-2">
                <button type="button" onClick={() => setWyniki((r) => ({ ...r, [i]: !s.blad && Math.abs(num(s.disp) - w.wynik) < 1e-6 }))}
                  className="rounded-lg bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white">Sprawdź wynik z wyświetlacza</button>
                <button type="button" onClick={() => setPodpowiedz((r) => ({ ...r, [i]: !r[i] }))}
                  className="rounded-lg border-2 border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700">{podpowiedz[i] ? "Ukryj klawisze" : "Pokaż klawisze"}</button>
              </span>
            </div>
            {wyniki[i] !== undefined && (
              <p role="status" className={`mt-2 text-sm font-semibold ${wyniki[i] ? "text-emerald-700" : "text-rose-700"}`}>
                {wyniki[i] ? `Dobrze! Wynik ${String(w.wynik).replace(".", ",")}.` : `Na wyświetlaczu jest ${s.disp}, a to nie jest wynik. Wciśnij C i spróbuj jeszcze raz albo zobacz klawisze.`}
              </p>
            )}
            {(podpowiedz[i] || wyniki[i] !== undefined) && (
              <p className="mt-1 text-sm text-slate-600">
                {podpowiedz[i] && <><b className="font-mono">{w.klawisze}</b>. </>}{w.uwaga}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
