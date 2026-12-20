"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Podstawianie”: wartość wyrażenia liczona krok po kroku. Uczeń wybiera wyrażenie i liczbę x,
 * widzi podstawienie w nawiasach, potęgi, mnożenia i wynik. Tryb „Policz sam” losuje x i sprawdza wpisany wynik.
 */

type Wyraz = { k: number; p: number };
const WYRAZENIA: { nazwa: string; wyrazy: Wyraz[] }[] = [
  { nazwa: "x² − 3x + 1", wyrazy: [{ k: 1, p: 2 }, { k: -3, p: 1 }, { k: 1, p: 0 }] },
  { nazwa: "2x² + x − 5", wyrazy: [{ k: 2, p: 2 }, { k: 1, p: 1 }, { k: -5, p: 0 }] },
  { nazwa: "−x² + 4x", wyrazy: [{ k: -1, p: 2 }, { k: 4, p: 1 }] },
  { nazwa: "x³ − 2x", wyrazy: [{ k: 1, p: 3 }, { k: -2, p: 1 }] },
  { nazwa: "3 − 2x²", wyrazy: [{ k: -2, p: 2 }, { k: 3, p: 0 }] },
];

const liczba = (v: number) => (v < 0 ? `-${Math.abs(v)}` : `${v}`);
const wN = (v: number) => (v < 0 ? `(${liczba(v)})` : `${v}`);
const pot = (p: number) => (p === 1 ? "" : `^{${p}}`);

/** Zapis wyrazu ze znakiem: pierwszy bez plusa. */
function zWyrazem(i: number, k: number, srodek: string) {
  const znak = k < 0 ? "-" : i ? "+" : "";
  const kk = Math.abs(k);
  if (srodek === "") return `${znak}${kk}`;
  return `${znak}${kk === 1 ? "" : `${kk}\\cdot `}${srodek}`;
}

function kroki(w: Wyraz[], v: number) {
  const tex0 = w.map((t, i) => zWyrazem(i, t.k, t.p === 0 ? "" : `x${pot(t.p)}`)).join("");
  const tex1 = w.map((t, i) => zWyrazem(i, t.k, t.p === 0 ? "" : `\\textcolor{#d97706}{${wN(v)}}${pot(t.p)}`)).join("");
  const tex2 = w.map((t, i) => zWyrazem(i, t.k, t.p === 0 ? "" : wN(v ** t.p))).join("");
  const wartosci = w.map((t) => t.k * v ** t.p);
  const tex3 = wartosci.map((z, i) => (i === 0 ? liczba(z) : z < 0 ? `-${Math.abs(z)}` : `+${z}`)).join("");
  const wynik = wartosci.reduce((s, z) => s + z, 0);
  return { tex0, tex1, tex2, tex3, wynik };
}

export default function Podstawianie() {
  const [nr, setNr] = useState(0);
  const [v, setV] = useState(-2);
  const [tryb, setTryb] = useState<"pokaz" | "sam">("pokaz");
  const [los, setLos] = useState(-3);
  const [wpis, setWpis] = useState("");
  const [ocena, setOcena] = useState<null | boolean>(null);
  const w = WYRAZENIA[nr].wyrazy;
  const xv = tryb === "pokaz" ? v : los;
  const k = kroki(w, xv);
  const sprawdz = () => setOcena(Number(wpis.replace(",", ".").replace("−", "-")) === k.wynik);
  const losuj = () => {
    setLos(Math.floor(Math.random() * 9) - 4);
    setNr(Math.floor(Math.random() * WYRAZENIA.length));
    setWpis("");
    setOcena(null);
  };
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Podstawianie liczby do wyrażenia</p>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {(["pokaz", "sam"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === tryb} onClick={() => { setTryb(t); if (t === "sam") losuj(); }}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${t === tryb ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {t === "pokaz" ? "Krok po kroku" : "Policz sam"}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-3 rounded-lg bg-white p-3 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {WYRAZENIA.map((e, i) => (
            <button key={e.nazwa} type="button" onClick={() => { setNr(i); setOcena(null); }}
              className={`rounded-md border px-2 py-1 text-sm ${i === nr ? "border-indigo-600 bg-indigo-50 font-semibold" : "border-slate-300 hover:bg-slate-50"}`}>
              {e.nazwa}
            </button>
          ))}
        </div>
        {tryb === "pokaz" ? (
          <>
            <label className="flex items-center gap-2 text-sm">
              <span className="w-10 font-semibold text-blue-700">x =</span>
              <input type="range" min={-5} max={5} step={1} value={v} onChange={(e) => setV(Number(e.target.value))} className="flex-1" style={{ accentColor: "#2563eb" }} />
              <span className="w-10 text-right font-bold">{v < 0 ? `−${-v}` : v}</span>
            </label>
            <ol className="space-y-2 text-base" style={{ listStyle: "none", paddingLeft: 0 }} aria-live="polite">
              <li><span className="mr-2 text-sm text-slate-500">wyrażenie:</span><Md inline>{`$${k.tex0}$`}</Md></li>
              <li><span className="mr-2 text-sm text-slate-500">1. podstaw w nawiasie:</span><Md inline>{`$${k.tex1}$`}</Md></li>
              <li><span className="mr-2 text-sm text-slate-500">2. potęgi:</span><Md inline>{`$${k.tex2}$`}</Md></li>
              <li><span className="mr-2 text-sm text-slate-500">3. mnożenie:</span><Md inline>{`$${k.tex3}$`}</Md></li>
              <li className="font-bold text-indigo-900"><span className="mr-2 text-sm font-normal text-slate-500">4. wynik:</span><Md inline>{`$${liczba(k.wynik)}$`}</Md></li>
            </ol>
            {v < 0 && w.some((t) => t.p === 2) && (
              <p className="rounded-md bg-amber-50 p-2 text-sm text-amber-900">
                <Md inline>{`Nawias jest ważny: $(${liczba(v)})^2=${v * v}$, a $${liczba(v)}^2=-${v * v}$ (bez nawiasu do kwadratu idzie tylko $${-v}$).`}</Md>
              </p>
            )}
          </>
        ) : (
          <div className="space-y-2">
            <p><Md inline>{`Oblicz wartość wyrażenia $${k.tex0}$ dla $x=${liczba(los)}$.`}</Md></p>
            <div className="flex flex-wrap items-center gap-2">
              <input value={wpis} onChange={(e) => { setWpis(e.target.value); setOcena(null); }} inputMode="decimal" aria-label="Twój wynik"
                className="w-28 rounded-md border border-slate-300 px-2 py-1" />
              <button type="button" onClick={sprawdz} className="rounded-md bg-indigo-600 px-3 py-1 text-sm font-semibold text-white">Sprawdź</button>
              <button type="button" onClick={losuj} className="rounded-md border border-slate-300 px-3 py-1 text-sm">Nowe zadanie</button>
            </div>
            {ocena !== null && (
              <div aria-live="polite" className={`rounded-md p-2 text-sm ${ocena ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
                {ocena ? "Dobrze!" : "Jeszcze nie. Zobacz rachunek:"}
                {!ocena && (
                  <p className="mt-1"><Md inline>{`$${k.tex1}=${k.tex2}=${k.tex3}=${liczba(k.wynik)}$`}</Md></p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
