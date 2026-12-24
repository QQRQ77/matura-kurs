"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";

/* Interaktywne elementy działu Rachunek prawdopodobieństwa i statystyka. */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const GLOWNY = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40";
const ZWYKLY = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Liczba po polsku: przecinek i najwyżej `m` miejsc po nim. */
const pl = (x: number, m = 2) => String(Math.round(x * 10 ** m) / 10 ** m).replace(".", ",");
const nwd = (a: number, b: number): number => (b ? nwd(b, a % b) : a);

/** Ułamek ze skróceniem, np. „6/36 = 1/6”. */
function ulamek(a: number, b: number) {
  const d = nwd(a, b);
  if (a === 0) return `0/${b} = 0`;
  if (a === b) return `${a}/${b} = 1`;
  return d > 1 ? `${a}/${b} = ${a / d}/${b / d}` : `${a}/${b}`;
}

function Licznik({ nazwa, n, min, max, zmien }: { nazwa: string; n: number; min: number; max: number; zmien: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span className="min-w-16 font-medium">{nazwa}</span>
      <button type="button" aria-label={`Mniej: ${nazwa}`} disabled={n <= min} onClick={() => zmien(n - 1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">−</button>
      <span className="w-6 text-center text-lg font-bold" aria-live="polite">{n}</span>
      <button type="button" aria-label={`Więcej: ${nazwa}`} disabled={n >= max} onClick={() => zmien(n + 1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">+</button>
    </div>
  );
}

/* ---------- Tabelka dwóch rzutów kostką ---------- */

const OCZKA = [1, 2, 3, 4, 5, 6];
type Pytanie = { id: string; nazwa: string; op?: "suma" | "iloczyn"; liczba?: [number, number]; pasuje: (a: number, b: number, k: number) => boolean };
const PYTANIA: Pytanie[] = [
  { id: "suma", nazwa: "suma równa…", op: "suma", liczba: [2, 12], pasuje: (a, b, k) => a + b === k },
  { id: "wieksza", nazwa: "suma większa od…", op: "suma", liczba: [2, 12], pasuje: (a, b, k) => a + b > k },
  { id: "iloczyn", nazwa: "iloczyn parzysty", op: "iloczyn", pasuje: (a, b) => (a * b) % 2 === 0 },
  { id: "nieparzysty", nazwa: "iloczyn nieparzysty", op: "iloczyn", pasuje: (a, b) => (a * b) % 2 === 1 },
  { id: "takie-same", nazwa: "dwa razy to samo", pasuje: (a, b) => a === b },
  { id: "szostka", nazwa: "co najmniej jedna szóstka", pasuje: (a, b) => a === 6 || b === 6 },
];

export function DwieKostki() {
  const [nr, setNr] = useState(0);
  const [k, setK] = useState(7);
  const q = PYTANIA[nr];
  const ile = OCZKA.flatMap((a) => OCZKA.map((b) => q.pasuje(a, b, k))).filter(Boolean).length;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Dwa rzuty kostką: zaznacz, co pasuje</p>
      <p className="mt-1 text-sm text-slate-600">Wybierz pytanie. Zielone kratki to wyniki, które pasują.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PYTANIA.map((p, i) => <button key={p.id} type="button" aria-pressed={i === nr} onClick={() => setNr(i)} className={przycisk(i === nr)}>{p.nazwa}</button>)}
      </div>
      {q.liczba && <div className="mt-3"><Licznik nazwa="Liczba" n={k} min={q.liczba[0]} max={q.liczba[1]} zmien={setK} /></div>}
      <div className={KARTA}>
        <Szkic szkic={{ alt: `Tabelka 36 wyników, pasuje ${ile}`, panels: [{ type: "tabelka", kol: OCZKA.map(String), wier: OCZKA.map(String), op: q.op, wyr: OCZKA.map((a) => OCZKA.map((b) => (q.pasuje(a, b, k) ? "1" : "0")).join("")) }] }} />
        <p className="mt-2 text-center text-sm text-slate-600">Wiersz to pierwszy rzut, kolumna to drugi rzut.</p>
        <p className="mt-1 text-center text-lg font-bold text-indigo-900" aria-live="polite">Prawdopodobieństwo: {ulamek(ile, 36)}</p>
      </div>
    </div>
  );
}

/* ---------- Dużo rzutów kostką ---------- */

/** Ile razy wypadła każda ścianka w n rzutach. */
function losuj(n: number) {
  const w = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) w[Math.floor(Math.random() * 6)]++;
  return w;
}

export function RzutyKostka() {
  const [w, setW] = useState([0, 0, 0, 0, 0, 0]);
  const razem = w.reduce((a, x) => a + x, 0);
  const rzuc = (n: number) => {
    const nowe = losuj(n);
    setW(w.map((x, i) => x + nowe[i]));
  };
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Rzucaj kostką: 1, 10 albo 1000 razy</p>
      <p className="mt-1 text-sm text-slate-600">Przy małej liczbie rzutów słupki są nierówne. Przy dużej prawie się wyrównują.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[1, 10, 100, 1000].map((n) => <button key={n} type="button" disabled={razem + n > 20000} onClick={() => rzuc(n)} className={GLOWNY}>{n === 1 ? "Rzuć raz" : `Rzuć ${n} razy`}</button>)}
        <button type="button" onClick={() => setW([0, 0, 0, 0, 0, 0])} className={ZWYKLY}>Od nowa</button>
      </div>
      <div className={KARTA}>
        <div className="flex h-44 items-end gap-2" role="img" aria-label={`Rzutów: ${razem}. Wyniki od 1 do 6: ${w.join(", ")}`}>
          {w.map((x, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end">
              <span className="text-xs text-slate-600">{razem ? `${pl((100 * x) / razem, 1)}%` : ""}</span>
              <div className="w-full rounded-t bg-blue-500" style={{ height: `${razem ? (75 * x) / Math.max(...w) : 0}%` }} />
              <span className="mt-1 font-bold">{i + 1}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-sm" aria-live="polite">Rzutów: <b>{razem}</b>. Każda ścianka ma szansę 1/6, czyli około 16,7%.</p>
      </div>
    </div>
  );
}

/* ---------- Kule w pudełku ---------- */

const KOLORY = [
  { id: "biala", jedna: "białej", nazwa: "białe" },
  { id: "czarna", jedna: "czarnej", nazwa: "czarne" },
  { id: "zielona", jedna: "zielonej", nazwa: "zielone" },
];

export function KulePudelko() {
  const [n, setN] = useState([3, 5, 2]);
  const [cel, setCel] = useState(0);
  const razem = n.reduce((a, x) => a + x, 0);
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Kule w pudełku: jaka jest szansa?</p>
      <p className="mt-1 text-sm text-slate-600">Dokładaj i wyjmuj kule. Patrz, jak zmienia się góra i dół ułamka.</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {KOLORY.map((k, i) => <Licznik key={k.id} nazwa={k.nazwa} n={n[i]} min={razem - n[i] === 0 ? 1 : 0} max={9} zmien={(x) => setN(n.map((y, j) => (j === i ? x : y)))} />)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">Szansa na wylosowanie kuli:</span>
        {KOLORY.map((k, i) => <button key={k.id} type="button" aria-pressed={i === cel} onClick={() => setCel(i)} className={przycisk(i === cel)}>{k.jedna}</button>)}
      </div>
      <div className={KARTA}>
        <Szkic szkic={{ alt: `Kule: ${n[0]} białe, ${n[1]} czarne, ${n[2]} zielone`, panels: [{ type: "kule", kule: KOLORY.map((k, i) => ({ n: n[i], kolor: k.id, label: `${k.nazwa}: ${n[i]}` })).filter((g) => g.n > 0) }] }} />
        <p className="mt-2 text-center text-sm text-slate-600">pasujące kule: {n[cel]}, wszystkie kule: {n.join(" + ")} = {razem}</p>
        <p className="mt-1 text-center text-lg font-bold text-indigo-900" aria-live="polite">{ulamek(n[cel], razem)}</p>
      </div>
    </div>
  );
}

/* ---------- Średnia jako wyrównanie ---------- */

const KLOCEK = 13;
const IMIONA = ["Ala", "Bartek", "Celina", "Darek", "Ewa"];

export function SredniaWyrownanie() {
  const [d, setD] = useState([2, 7, 4, 3, 9]);
  const [rowno, setRowno] = useState(false);
  const suma = d.reduce((a, x) => a + x, 0);
  const sr = suma / d.length;
  const poziom = 158;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Średnia, czyli każdy dostaje po równo</p>
      <p className="mt-1 text-sm text-slate-600">Każdy słupek to cukierki jednej osoby. Zmieniaj ich liczbę, potem rozdaj po równo.</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {d.map((x, i) => <Licznik key={i} nazwa={IMIONA[i]} n={x} min={0} max={10} zmien={(y) => { setD(d.map((z, j) => (j === i ? y : z))); setRowno(false); }} />)}
      </div>
      <div className={KARTA}>
        <svg viewBox="0 0 320 190" className="mx-auto w-full max-w-md" role="img" aria-label={`Cukierki: ${d.join(", ")}. Średnia ${pl(sr)}`}>
          {d.map((x, i) => {
            const h = (rowno ? sr : x) * KLOCEK;
            return (
              <g key={i}>
                <rect x={22 + i * 58} width={42} rx={3} fill={rowno ? "#16a34a" : "#3b82f6"} fillOpacity={0.8} style={{ y: poziom - h, height: h, transition: "all .6s" }} />
                <text x={43 + i * 58} y={175} textAnchor="middle" fontSize={13} fontWeight={600} fill="#1e293b">{IMIONA[i]}</text>
                <text x={43 + i * 58} y={poziom - h - 6} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e293b">{rowno ? pl(sr) : x}</text>
              </g>
            );
          })}
          <line x1={12} x2={308} y1={poziom} y2={poziom} stroke="#1e293b" strokeWidth={2} />
          {!rowno && <line x1={12} x2={308} y1={poziom - sr * KLOCEK} y2={poziom - sr * KLOCEK} stroke="#ea580c" strokeWidth={2} strokeDasharray="6 4" />}
        </svg>
        <p className="mt-1 text-center text-lg font-bold text-indigo-900" aria-live="polite">({d.join(" + ")}) : {d.length} = {suma} : {d.length} = {pl(sr)}</p>
        <div className="mt-3 flex justify-center"><button type="button" onClick={() => setRowno(!rowno)} className={GLOWNY}>{rowno ? "Pokaż, ile kto miał" : "Rozdaj po równo"}</button></div>
      </div>
    </div>
  );
}

/* ---------- Mediana: skreślanie z obu stron ---------- */

const ZESTAWY = [[7, 3, 9, 1, 5], [4, 8, 2, 6, 10, 3], [5, 2, 5, 9, 1, 5, 7], [12, 4, 4, 10]];

export function MedianaKolejka() {
  const [nr, setNr] = useState(0);
  const [krok, setKrok] = useState(0); // 0 = nieułożone, 1 = ułożone, dalej kolejne pary skreślone
  const dane = ZESTAWY[nr];
  const rosnaco = [...dane].sort((a, b) => a - b);
  const n = dane.length;
  const pary = Math.floor((n - 1) / 2);
  const skreslone = Math.max(0, krok - 1);
  const koniec = krok > pary;
  const srodek = n % 2 ? [rosnaco[(n - 1) / 2]] : [rosnaco[n / 2 - 1], rosnaco[n / 2]];
  const lista = krok === 0 ? dane : rosnaco;
  const opis = krok === 0 ? "Liczby są pomieszane. Najpierw ustaw je od najmniejszej do największej."
    : !koniec ? "Teraz skreślaj po jednej liczbie z lewej i z prawej."
    : n % 2 ? `Została jedna liczba. Mediana to ${srodek[0]}.` : `Zostały dwie liczby. Mediana to ich średnia: (${srodek.join(" + ")}) : 2 = ${pl((srodek[0] + srodek[1]) / 2)}.`;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Mediana: ustaw i skreślaj z obu stron</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ZESTAWY.map((z, i) => <button key={i} type="button" aria-pressed={i === nr} onClick={() => { setNr(i); setKrok(0); }} className={przycisk(i === nr)}>{z.length} liczb{z.length < 5 ? "y" : ""}</button>)}
      </div>
      <div className={KARTA}>
        <div className="flex flex-wrap justify-center gap-2">
          {lista.map((x, i) => {
            const poza = krok > 0 && (i < skreslone || i >= n - skreslone);
            const jest = koniec && !poza;
            return <span key={i} className={`flex size-10 items-center justify-center rounded-lg border-2 text-lg font-bold ${jest ? "border-orange-500 bg-orange-100 text-orange-700" : poza ? "border-slate-200 text-slate-400 line-through" : "border-slate-400"}`}>{x}</span>;
          })}
        </div>
        <p className="mt-3 text-center text-sm" aria-live="polite">{opis}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" disabled={koniec} onClick={() => setKrok(krok + 1)} className={GLOWNY}>{krok === 0 ? "Ustaw rosnąco" : "Skreśl z obu stron"}</button>
          <button type="button" onClick={() => setKrok(0)} className={ZWYKLY}>Od nowa</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Diagram ocen ---------- */

export function DiagramOcen() {
  const [ile, setIle] = useState([1, 3, 5, 4, 2, 1]);
  const razem = ile.reduce((a, x) => a + x, 0);
  const oceny = ile.flatMap((n, i) => Array<number>(n).fill(i + 1));
  const suma = oceny.reduce((a, x) => a + x, 0);
  const max = Math.max(...ile);
  const najczestsze = ile.flatMap((n, i) => (n === max ? [i + 1] : []));
  const s = razem % 2 ? [oceny[(razem - 1) / 2]] : [oceny[razem / 2 - 1], oceny[razem / 2]];
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Diagram ocen: zmieniaj słupki i patrz na wyniki</p>
      <p className="mt-1 text-sm text-slate-600">Liczba obok oceny mówi, ilu uczniów ją dostało.</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {ile.map((x, i) => <Licznik key={i} nazwa={`Ocena ${i + 1}`} n={x} min={razem - x === 0 ? 1 : 0} max={7} zmien={(y) => setIle(ile.map((z, j) => (j === i ? y : z)))} />)}
      </div>
      <div className={KARTA}>
        <Szkic szkic={{ alt: `Diagram ocen od 1 do 6, liczba uczniów: ${ile.join(", ")}`, panels: [{ type: "diagram", osX: "ocena", osY: "liczba uczniów", slupki: ile.map((y, i) => ({ x: String(i + 1), y, color: y === max ? "wynik" : "h" })) }] }} />
        <ul className="mt-3 space-y-1 text-sm" aria-live="polite">
          <li><b>Uczniów:</b> {ile.join(" + ")} = {razem}</li>
          <li><b>Średnia:</b> {suma} : {razem} {suma % razem && (100 * suma) % razem ? "≈" : "="} {pl(suma / razem)}</li>
          <li><b>Mediana:</b> {s.length === 1 ? `${s[0]} (uczeń numer ${(razem + 1) / 2})` : `(${s.join(" + ")}) : 2 = ${pl((s[0] + s[1]) / 2)} (uczniowie numer ${razem / 2} i ${razem / 2 + 1})`}</li>
          <li><b>Dominanta:</b> {najczestsze.length === 1 ? najczestsze[0] : `kilka najwyższych słupków: ${najczestsze.join(", ")}`}</li>
        </ul>
      </div>
    </div>
  );
}
