"use client";

import { useEffect, useState } from "react";
import katex from "katex";

/**
 * Animacja kolejności działań: wyrażenie liczy się krok po kroku, a działanie wykonywane w danym kroku jest podświetlone na żółto.
 * Przed każdym krokiem uczeń może sam zgadnąć, które działanie jest następne.
 */

type Krok = { tex: string; regula: string };
/** `tex` to wyrażenie z działaniem podświetlonym (\hl{...}), ostatni krok to sam wynik. */
const PRZYKLADY: { nazwa: string; kroki: Krok[] }[] = [
  {
    nazwa: "2 + 3 · 4",
    kroki: [
      { tex: "2+\\hl{3\\cdot4}", regula: "Mnożenie ma pierwszeństwo przed dodawaniem." },
      { tex: "\\hl{2+12}", regula: "Zostało dodawanie." },
      { tex: "14", regula: "Wynik. Gdybyś dodał najpierw, dostałbyś błędne 20." },
    ],
  },
  {
    nazwa: "24 : 4 · 2",
    kroki: [
      { tex: "\\hl{24:4}\\cdot2", regula: "Mnożenie i dzielenie są równorzędne: liczymy po kolei od lewej." },
      { tex: "\\hl{6\\cdot2}", regula: "Teraz mnożenie." },
      { tex: "12", regula: "Wynik. Błędne 3 wychodzi, gdy najpierw pomnożysz 4 · 2." },
    ],
  },
  {
    nazwa: "2 + 3 · (5 − 1)²",
    kroki: [
      { tex: "2+3\\cdot(\\hl{5-1})^2", regula: "Najpierw nawias." },
      { tex: "2+3\\cdot\\hl{4^2}", regula: "Potem potęga." },
      { tex: "2+\\hl{3\\cdot16}", regula: "Potem mnożenie." },
      { tex: "\\hl{2+48}", regula: "Na końcu dodawanie." },
      { tex: "50", regula: "Wynik." },
    ],
  },
  {
    nazwa: "18 − 12 : 3 · 2 + 1",
    kroki: [
      { tex: "18-\\hl{12:3}\\cdot2+1", regula: "Dzielenie i mnożenie przed dodawaniem i odejmowaniem, od lewej: najpierw dzielenie." },
      { tex: "18-\\hl{4\\cdot2}+1", regula: "Teraz mnożenie." },
      { tex: "\\hl{18-8}+1", regula: "Odejmowanie i dodawanie też od lewej." },
      { tex: "\\hl{10+1}", regula: "Ostatnie dodawanie." },
      { tex: "11", regula: "Wynik." },
    ],
  },
  {
    nazwa: "−2² + (−3) · (−4)",
    kroki: [
      { tex: "-\\hl{2^2}+(-3)\\cdot(-4)", regula: "Potęga dotyczy tylko liczby 2, a minus zostaje przed nią." },
      { tex: "-4+\\hl{(-3)\\cdot(-4)}", regula: "Mnożenie: minus razy minus daje plus." },
      { tex: "\\hl{-4+12}", regula: "Dodawanie." },
      { tex: "8", regula: "Wynik." },
    ],
  },
  {
    nazwa: "(12 − 4) / (6 : 3)",
    kroki: [
      { tex: "\\dfrac{\\hl{12-4}}{6:3}", regula: "Kreska ułamkowa działa jak nawias: osobno liczymy licznik…" },
      { tex: "\\dfrac{8}{\\hl{6:3}}", regula: "…i osobno mianownik." },
      { tex: "\\hl{\\dfrac{8}{2}}", regula: "Na końcu dzielimy licznik przez mianownik." },
      { tex: "4", regula: "Wynik." },
    ],
  },
];

/** Zamienia każde \hl{X} na żółte tło wokół X (licząc nawiasy klamrowe). Wzór renderuje KaTeX bez Markdownu, bo \colorbox zawiera $…$. */
function podswietl(s: string) {
  const start = s.indexOf("\\hl{");
  if (start < 0) return s;
  let i = start + 4, gl = 1;
  while (i < s.length && gl > 0) {
    if (s[i] === "{") gl++;
    if (s[i] === "}") gl--;
    i++;
  }
  const srodek = s.slice(start + 4, i - 1);
  return podswietl(s.slice(0, start) + `\\colorbox{#fde68a}{$\\displaystyle ${srodek}$}` + s.slice(i));
}

export default function KolejnoscDzialan() {
  const [nr, setNr] = useState(0);
  const [krok, setKrok] = useState(0);
  const [gra, setGra] = useState(false);
  const kroki = PRZYKLADY[nr].kroki;
  const koniec = krok === kroki.length - 1;

  useEffect(() => {
    if (!gra || koniec) return;
    const t = setTimeout(() => setKrok((k) => k + 1), 1600);
    return () => clearTimeout(t);
  }, [gra, koniec, krok]);

  function wybierz(i: number) {
    setNr(i);
    setKrok(0);
    setGra(false);
  }

  return (
    <div className="my-6 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
      <p className="font-semibold text-violet-900">Animacja: co liczymy najpierw?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PRZYKLADY.map((p, i) => (
          <button key={p.nazwa} type="button" onClick={() => wybierz(i)}
            className={`rounded-md border px-2 py-1 text-sm ${i === nr ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {p.nazwa}
          </button>
        ))}
      </div>

      <ol className="mt-4 space-y-1">
        {kroki.slice(0, krok + 1).map((k, i) => (
          <li key={i} className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg px-3 py-2 ${i === krok ? "bg-white shadow-sm" : "opacity-60"}`}>
            <span className="min-w-48 text-xl">
              <span dangerouslySetInnerHTML={{ __html: katex.renderToString(`${i > 0 ? "=\\," : ""}${podswietl(k.tex)}`, { throwOnError: false }) }} />
            </span>
            <span className={`text-sm ${i === krok ? "text-slate-700" : "text-slate-500"}`}>{k.regula}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={koniec || (gra && !koniec)} onClick={() => setGra(true)}
          className="rounded-lg bg-violet-700 px-4 py-1.5 font-semibold text-white disabled:opacity-40">▶ Licz po kolei</button>
        <button type="button" disabled={koniec || gra} onClick={() => setKrok((k) => k + 1)}
          className="rounded-lg border border-violet-300 bg-white px-3 py-1.5 font-semibold text-violet-800 disabled:opacity-40">Jeden krok</button>
        <button type="button" onClick={() => { setGra(false); setKrok(0); }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700">↺ Od nowa</button>
      </div>
      <p className="mt-2 text-sm text-slate-600">Zanim klikniesz „Jeden krok”, powiedz sobie, które działanie będzie podświetlone jako następne.</p>
    </div>
  );
}
