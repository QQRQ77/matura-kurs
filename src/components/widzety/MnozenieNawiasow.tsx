"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Mnożenie nawiasów”: tabelka (model pola prostokąta). Wiersze to wyrazy pierwszego nawiasu, kolumny drugiego.
 * Uczeń odsłania iloczyny po jednym, a na końcu wyrazy podobne (ten sam kolor) są zbierane w wynik.
 */

type Wyraz = { k: number; p: number };
const PRZYKLADY: { a: Wyraz[]; b: Wyraz[] }[] = [
  { a: [{ k: 1, p: 1 }, { k: 3, p: 0 }], b: [{ k: 1, p: 1 }, { k: 2, p: 0 }] },
  { a: [{ k: 2, p: 1 }, { k: -1, p: 0 }], b: [{ k: 1, p: 1 }, { k: 4, p: 0 }] },
  { a: [{ k: 1, p: 1 }, { k: -5, p: 0 }], b: [{ k: 1, p: 1 }, { k: 5, p: 0 }] },
  { a: [{ k: 3, p: 1 }, { k: -2, p: 0 }], b: [{ k: 3, p: 1 }, { k: -2, p: 0 }] },
  { a: [{ k: -2, p: 1 }, { k: 3, p: 0 }], b: [{ k: 4, p: 1 }, { k: 1, p: 0 }] },
  { a: [{ k: 1, p: 1 }, { k: 2, p: 0 }], b: [{ k: 1, p: 2 }, { k: -1, p: 1 }, { k: 3, p: 0 }] },
];
const KOLORY = ["#dc2626", "#16a34a", "#2563eb", "#7c3aed"]; // wyraz wolny, x, x², x³

const jed = (t: Wyraz) => {
  const kk = Math.abs(t.k);
  const lit = t.p === 0 ? "" : t.p === 1 ? "x" : `x^{${t.p}}`;
  return `${t.k < 0 ? "-" : ""}${t.p > 0 && kk === 1 ? "" : kk}${lit}`;
};
const suma = (w: Wyraz[]) => w.map((t, i) => (i && t.k > 0 ? "+" : "") + jed(t)).join("");
const nawias = (w: Wyraz[]) => `(${suma(w)})`;

export default function MnozenieNawiasow() {
  const [nr, setNr] = useState(0);
  const [ile, setIle] = useState(0);
  const { a, b } = PRZYKLADY[nr];
  const komorki = a.flatMap((u, i) => b.map((v, j) => ({ i, j, w: { k: u.k * v.k, p: u.p + v.p } })));
  const wszystkie = ile >= komorki.length;
  const zebrane: Wyraz[] = [];
  for (const kom of komorki) {
    const z = zebrane.find((t) => t.p === kom.w.p);
    if (z) z.k += kom.w.k;
    else zebrane.push({ ...kom.w });
  }
  const wynik = zebrane.filter((t) => t.k !== 0).sort((p, q) => q.p - p.p);
  const rozpisane = komorki.map((kom, n) => (n && kom.w.k > 0 ? "+" : "") + `\\textcolor{${KOLORY[kom.w.p]}}{${jed(kom.w)}}`).join("");
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Mnożenie nawiasów: każdy wyraz przez każdy</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PRZYKLADY.map((p, i) => (
          <button key={i} type="button" onClick={() => { setNr(i); setIle(0); }}
            className={`rounded-md border px-2 py-1 text-sm ${i === nr ? "border-indigo-600 bg-white font-semibold" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{`$${nawias(p.a)}${nawias(p.b)}$`}</Md>
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-3 rounded-lg bg-white p-3 shadow-sm">
        <div className="overflow-x-auto">
          <table className="mx-auto border-collapse text-center text-lg">
            <thead>
              <tr>
                <th className="p-2 text-sm text-slate-500">·</th>
                {b.map((v, j) => <th key={j} className="min-w-20 border-b-2 border-slate-300 p-2 text-amber-700"><Md inline>{`$${jed(v)}$`}</Md></th>)}
              </tr>
            </thead>
            <tbody>
              {a.map((u, i) => (
                <tr key={i}>
                  <th className="border-r-2 border-slate-300 p-2 text-sky-700"><Md inline>{`$${jed(u)}$`}</Md></th>
                  {b.map((_, j) => {
                    const n = i * b.length + j;
                    const kom = komorki[n];
                    const widac = n < ile;
                    return (
                      <td key={j} className="h-14 min-w-20 border border-slate-200 p-2" style={{ background: widac ? `${KOLORY[kom.w.p]}14` : n === ile ? "#fef3c7" : undefined }}>
                        {widac ? <span style={{ color: KOLORY[kom.w.p], fontWeight: 700 }}><Md inline>{`$${jed(kom.w)}$`}</Md></span> : n === ile ? "?" : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={wszystkie} onClick={() => setIle(ile + 1)} className="rounded-md bg-indigo-600 px-3 py-1 text-sm font-semibold text-white disabled:opacity-40">Następny iloczyn</button>
          <button type="button" disabled={wszystkie} onClick={() => setIle(komorki.length)} className="rounded-md border border-slate-300 px-3 py-1 text-sm disabled:opacity-40">Pokaż wszystkie</button>
          <button type="button" onClick={() => setIle(0)} className="rounded-md border border-slate-300 px-3 py-1 text-sm">Od nowa</button>
        </div>
        <div aria-live="polite" className="space-y-1 text-base">
          {!wszystkie && ile < komorki.length && (
            <p className="text-sm text-slate-600">
              <Md inline>{`Teraz: $${jed(a[komorki[ile].i])}\\cdot ${jed(b[komorki[ile].j])}$. Mnożysz liczby, a potęgi $x$ dodajesz.`}</Md>
            </p>
          )}
          {wszystkie && (
            <>
              <p><Md inline>{`$${nawias(a)}${nawias(b)}=${rozpisane}$`}</Md></p>
              <p className="font-bold text-indigo-900"><Md inline>{`$=${wynik.length ? suma(wynik) : "0"}$`}</Md></p>
              <p className="text-sm text-slate-600">Wyrazy w tym samym kolorze są podobne: dodajesz tylko ich liczby.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
