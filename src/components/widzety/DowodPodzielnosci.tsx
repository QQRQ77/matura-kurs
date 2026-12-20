"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Dowód podzielności”: uczeń wybiera tezę, widzi tabelę wartości dla wielu n (z resztą z dzielenia)
 * i odsłania kroki dowodu po jednym. Tabela pokazuje, że teza „działa”, a dowód – dlaczego działa zawsze.
 */

type Teza = { id: string; nazwa: string; f: (n: number) => number; m: number; r: number; kroki: string[] };

const TEZY: Teza[] = [
  { id: "suma3", nazwa: "suma trzech kolejnych liczb jest podzielna przez $3$", f: (n) => 3 * n + 3, m: 3, r: 0,
    kroki: ["Zapis: $n,\\ n+1,\\ n+2$, gdzie $n$ – liczba całkowita.", "$n+(n+1)+(n+2)=3n+3$", "$3n+3=3\\cdot(n+1)$", "$n+1$ jest całkowite, więc suma jest podzielna przez $3$."] },
  { id: "kwadrat", nazwa: "$(2n+1)^2-1$ jest podzielne przez $8$", f: (n) => (2 * n + 1) ** 2 - 1, m: 8, r: 0,
    kroki: ["$n$ – dowolna liczba całkowita.", "$(2n+1)^2-1=4n^2+4n+1-1=4n^2+4n$", "$4n^2+4n=4\\cdot n(n+1)$", "$n(n+1)$ to iloczyn dwóch kolejnych liczb, więc jest parzysty: $n(n+1)=2t$.", "$4\\cdot2t=8t$, więc liczba jest podzielna przez $8$."] },
  { id: "roznica", nazwa: "$(n+3)^2-(n+1)^2$ jest podzielne przez $4$", f: (n) => (n + 3) ** 2 - (n + 1) ** 2, m: 4, r: 0,
    kroki: ["$n$ – dowolna liczba całkowita.", "$(n+3)^2-(n+1)^2=n^2+6n+9-(n^2+2n+1)$", "$=4n+8=4\\cdot(n+2)$", "$n+2$ jest całkowite, więc liczba jest podzielna przez $4$."] },
  { id: "reszta", nazwa: "suma kwadratów trzech kolejnych liczb daje resztę $2$ przy dzieleniu przez $3$", f: (n) => (n - 1) ** 2 + n ** 2 + (n + 1) ** 2, m: 3, r: 2,
    kroki: ["Zapis: $n-1,\\ n,\\ n+1$, gdzie $n$ – liczba całkowita.", "$(n-1)^2+n^2+(n+1)^2=n^2-2n+1+n^2+n^2+2n+1$", "$=3n^2+2=3\\cdot n^2+2$", "$n^2$ jest całkowite, więc suma daje resztę $2$ przy dzieleniu przez $3$."] },
  { id: "cyfry", nazwa: "liczba dwucyfrowa plus odwrócona jest podzielna przez $11$", f: (n) => n, m: 11, r: 0,
    kroki: ["Zapis: $10a+b$ i $10b+a$ ($a$ – cyfra dziesiątek, $b$ – cyfra jedności).", "$(10a+b)+(10b+a)=11a+11b$", "$=11\\cdot(a+b)$", "$a+b$ jest całkowite, więc suma jest podzielna przez $11$."] },
];

const mod = (x: number, m: number) => ((x % m) + m) % m;

export default function DowodPodzielnosci() {
  const [id, setId] = useState(TEZY[1].id);
  const [ile, setIle] = useState(0);
  const t = TEZY.find((x) => x.id === id)!;
  const wiersze = t.id === "cyfry"
    ? [12, 47, 38, 59, 70, 86].map((l) => { const a = Math.floor(l / 10), b = l % 10; const s = l + 10 * b + a; return { lewa: `${l} + ${10 * b + a}`, v: s }; })
    : [-2, -1, 0, 1, 2, 3, 4, 5].map((n) => ({ lewa: `n = ${String(n).replace("-", "−")}`, v: t.f(n) }));
  return (
    <div className="my-6 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
      <p className="font-semibold text-violet-900">Sprawdź tezę i zobacz dowód</p>
      <div className="mt-3 flex flex-col gap-2" role="radiogroup" aria-label="Teza">
        {TEZY.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={x.id === id} onClick={() => { setId(x.id); setIle(0); }}
            className={`rounded-md border px-3 py-1 text-left text-sm ${x.id === id ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{x.nazwa}</Md>
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 rounded-lg bg-white p-3 shadow-sm sm:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">Tabelka (to jeszcze nie dowód)</p>
          <table className="mt-1 w-full text-sm">
            <thead><tr className="text-left text-slate-500"><th className="py-1">{t.id === "cyfry" ? "liczby" : "n"}</th><th>wartość</th><th>= {t.m} · k + r</th></tr></thead>
            <tbody>
              {wiersze.map((w) => {
                const r = mod(w.v, t.m), k = (w.v - r) / t.m;
                return (
                  <tr key={w.lewa} className="border-t border-slate-100">
                    <td className="py-1">{w.lewa}</td><td className="font-semibold">{String(w.v).replace("-", "−")}</td>
                    <td>{t.m} · {String(k).replace("-", "−")} + <b className={r === t.r ? "text-emerald-700" : "text-red-700"}>{r}</b></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-1 text-xs text-slate-600">Reszta wychodzi zawsze {t.r}, ale sprawdziliśmy tylko kilka liczb. Dowód musi działać dla wszystkich.</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-700">Dowód krok po kroku</p>
          <ol className="mt-1 space-y-1 text-sm" style={{ listStyle: "decimal", paddingLeft: "1.25rem" }} aria-live="polite">
            {t.kroki.slice(0, ile).map((k) => <li key={k}><Md inline>{k}</Md></li>)}
          </ol>
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={ile >= t.kroki.length} onClick={() => setIle(ile + 1)}
              className="rounded-md bg-violet-600 px-3 py-1 text-sm font-semibold text-white disabled:opacity-40">Następny krok</button>
            <button type="button" onClick={() => setIle(0)} className="rounded-md border border-slate-300 px-3 py-1 text-sm">Od początku</button>
          </div>
        </div>
      </div>
    </div>
  );
}
