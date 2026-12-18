"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * Suwak logarytmiczny o podstawie 2: liczby leżą na linijce w odległości równej ich logarytmowi.
 * Przesunięcie dolnej linijki o log₂x i odczyt nad y daje x·y, czyli log₂(x·y) = log₂x + log₂y.
 */

const MAX = 10; // ostatnia kreska: 2^10 = 1024
const J = 56; // szerokość jednego wykładnika w pikselach
const L = 24; // lewy margines
const LICZBY = [1, 2, 4, 8, 16, 32];

function Linijka({ y, przesun, kolor, ile, podpis }: { y: number; przesun: number; kolor: string; ile: number; podpis: string }) {
  return (
    <g style={{ transform: `translateX(${przesun * J}px)`, transition: "transform 0.8s ease-in-out" }}>
      <rect x={L - 12} y={y} width={ile * J + 24} height={44} rx={6} fill={kolor} fillOpacity={0.08} stroke={kolor} strokeOpacity={0.6} />
      {Array.from({ length: ile + 1 }, (_, k) => (
        <g key={k}>
          <line x1={L + k * J} x2={L + k * J} y1={y === 20 ? y + 44 : y} y2={y === 20 ? y + 30 : y + 14} stroke={kolor} strokeWidth={2} />
          <text x={L + k * J} y={y === 20 ? y + 24 : y + 32} fontSize={14} textAnchor="middle" fill="#1e293b" fontWeight={600}>{2 ** k}</text>
        </g>
      ))}
      <text x={L - 6} y={y === 20 ? y - 6 : y + 60} fontSize={12} fill={kolor}>{podpis}</text>
    </g>
  );
}

export default function SuwakLogarytmiczny() {
  const [x, setX] = useState(8);
  const [y, setY] = useState(16);
  const [krok, setKrok] = useState(0);
  const lx = Math.log2(x);
  const ly = Math.log2(y);
  const W = L * 2 + MAX * J + 16;

  const wybor = (co: "x" | "y", v: number) => {
    if (co === "x") setX(v); else setY(v);
    setKrok(0);
  };

  return (
    <div className="my-6 rounded-xl border border-sky-200 bg-sky-50/40 p-4">
      <p className="font-semibold text-sky-900">Suwak logarytmiczny: mnożenie zamienione na dodawanie</p>
      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {(["x", "y"] as const).map((co) => (
          <div key={co} className="flex flex-wrap items-center gap-1">
            <span className="w-24 text-slate-600">{co === "x" ? "Pierwsza liczba:" : "Druga liczba:"}</span>
            {LICZBY.map((v) => {
              const akt = (co === "x" ? x : y) === v;
              return (
                <button key={v} type="button" onClick={() => wybor(co, v)} aria-pressed={akt}
                  className={`rounded-md border px-2 py-0.5 font-semibold ${akt ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
                  {v}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg bg-white p-2 shadow-sm">
        <svg viewBox={`0 0 ${W} 192`} className="min-w-[560px]" role="img" aria-label={`Suwak logarytmiczny: ${x} razy ${y}`}>
          <Linijka y={20} przesun={0} kolor="#0284c7" ile={MAX} podpis="linijka górna (nieruchoma)" />
          <Linijka y={96} przesun={krok >= 1 ? lx : 0} kolor="#7c3aed" ile={MAX - 5} podpis="linijka dolna (przesuwana)" />
          {krok >= 1 && (
            <g>
              <line x1={L} x2={L + lx * J} y1={74} y2={74} stroke="#dc2626" strokeWidth={4} />
              <text x={L + (lx * J) / 2} y={90} fontSize={12} textAnchor="middle" fill="#dc2626" fontWeight={700}>{`log₂${x} = ${lx}`}</text>
            </g>
          )}
          {krok >= 2 && (
            <g>
              <line x1={L + lx * J} x2={L + (lx + ly) * J} y1={168} y2={168} stroke="#16a34a" strokeWidth={4} />
              <text x={L + (lx + ly / 2) * J} y={186} fontSize={12} textAnchor="middle" fill="#16a34a" fontWeight={700}>{`log₂${y} = ${ly}`}</text>
              {lx + ly <= MAX && <rect x={L + (lx + ly) * J - 20} y={22} width={40} height={120} rx={6} fill="none" stroke="#f59e0b" strokeWidth={3} />}
            </g>
          )}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={krok >= 2} onClick={() => setKrok((k) => k + 1)}
          className="rounded-md bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">
          {krok === 0 ? `Krok 1: przesuń dolną linijkę o log₂${x}` : krok === 1 ? `Krok 2: znajdź ${y} na dolnej linijce` : "Gotowe"}
        </button>
        <button type="button" onClick={() => setKrok(0)} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm">Od nowa</button>
      </div>
      <div className="mt-3 rounded-lg bg-white p-3 text-sm shadow-sm" aria-live="polite">
        {krok === 0 && <p>Na obu linijkach liczba <Md inline>{"$2^k$"}</Md> stoi w odległości <Md inline>{"$k$"}</Md> kratek od jedynki. Odległość to logarytm. Kliknij „Krok 1”.</p>}
        {krok === 1 && <p>Jedynka dolnej linijki stoi teraz pod <Md inline>{`$${x}$`}</Md>: przesunęliśmy ją o <Md inline>{`$\\log_2 ${x}=${lx}$`}</Md> kratki.</p>}
        {krok === 2 && lx + ly <= MAX && (
          <Md>{`Nad $${y}$ na dolnej linijce czytasz $${x * y}$. Odległości się dodały:\n$$\n\\log_2(${x}\\cdot${y})=\\log_2${x}+\\log_2${y}=${lx}+${ly}=${lx + ly},\\quad 2^{${lx + ly}}=${x * y}\n$$`}</Md>
        )}
        {krok === 2 && lx + ly > MAX && <p>Wynik <Md inline>{`$${x * y}=2^{${lx + ly}}$`}</Md> wychodzi poza linijkę. Wybierz mniejsze liczby.</p>}
      </div>
    </div>
  );
}
