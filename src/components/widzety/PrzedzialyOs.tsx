"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * „Przedziały na osi”: trzy tryby.
 * 1. Zaznacz przedział: uczeń ustawia końce (liczba albo nieskończoność) i rodzaj kropki,
 *    a widget pokazuje zapis z nawiasami, nierówność i liczby całkowite w przedziale.
 * 2. Działania: dwa przedziały A i B oraz suma, część wspólna i różnice, na trzech osiach jedna pod drugą.
 * 3. Zgadnij zapis: losowy przedział na osi i cztery zapisy do wyboru.
 */

export type Przedzial = { a: number | null; b: number | null; ca: boolean; cb: boolean };

const MIN = -6;
const MAX = 6;

function nalezy(p: Przedzial, x: number) {
  const lewy = p.a === null || x > p.a || (p.ca && x === p.a);
  const prawy = p.b === null || x < p.b || (p.cb && x === p.b);
  return lewy && prawy;
}

/** Zbiór opisany warunkiem f zapisany jako lista rozłącznych przedziałów (końce tylko w punktach krytycznych). */
export function jakoPrzedzialy(f: (x: number) => boolean, krytyczne: number[]): Przedzial[] {
  const c = [...new Set(krytyczne)].sort((u, v) => u - v);
  if (c.length === 0) return f(0) ? [{ a: null, b: null, ca: false, cb: false }] : [];
  // kawałki: (−∞, c0), {c0}, (c0, c1), {c1}, …, (cn, +∞)
  type Kawalek = { punkt: boolean; lo: number | null; hi: number | null; jest: boolean };
  const kaw: Kawalek[] = [];
  c.forEach((v, i) => {
    const lo = i === 0 ? null : c[i - 1];
    const srodek = lo === null ? v - 1 : (lo + v) / 2;
    kaw.push({ punkt: false, lo, hi: v, jest: f(srodek) });
    kaw.push({ punkt: true, lo: v, hi: v, jest: f(v) });
  });
  kaw.push({ punkt: false, lo: c[c.length - 1], hi: null, jest: f(c[c.length - 1] + 1) });
  const wynik: Przedzial[] = [];
  let biezacy: Przedzial | null = null;
  kaw.forEach((k, i) => {
    if (k.jest && !biezacy) biezacy = { a: k.lo, b: null, ca: k.punkt, cb: false };
    if (k.jest && biezacy) {
      biezacy.b = k.hi;
      biezacy.cb = k.punkt;
    }
    const nastepny = kaw[i + 1];
    if (biezacy && (!nastepny || !nastepny.jest)) {
      wynik.push(biezacy);
      biezacy = null;
    }
  });
  return wynik;
}

const liczbaTex = (v: number) => String(v);

export function przedzialTex(p: Przedzial) {
  if (p.a !== null && p.a === p.b) return `\\{${liczbaTex(p.a)}\\}`;
  const lewy = p.a === null ? "(-\\infty" : `${p.ca ? "[" : "("}${liczbaTex(p.a)}`;
  const prawy = p.b === null ? "+\\infty)" : `${liczbaTex(p.b)}${p.cb ? "]" : ")"}`;
  return `${lewy},\\ ${prawy}`;
}

export function zbiorTex(z: Przedzial[]) {
  if (z.length === 0) return "\\varnothing";
  if (z.length === 1 && z[0].a === null && z[0].b === null) return "(-\\infty,\\ +\\infty)=\\mathbb{R}";
  return z.map(przedzialTex).join("\\cup ");
}

function nierownoscTex(p: Przedzial) {
  if (p.a === null && p.b === null) return "x\\ \\text{dowolna liczba}";
  if (p.a === null) return `x${p.cb ? "\\le " : "<"}${p.b}`;
  if (p.b === null) return `x${p.ca ? "\\ge " : ">"}${p.a}`;
  return `${p.a}${p.ca ? "\\le " : "<"}x${p.cb ? "\\le " : "<"}${p.b}`;
}

/* ---------- oś liczbowa ---------- */

const KOLORY = { A: "#2563eb", B: "#16a34a", W: "#ea580c" };

function Os({ paski }: { paski: { label?: string; kolor: string; zbior: Przedzial[] }[] }) {
  const szer = 430;
  const lm = paski.some((p) => p.label) ? 58 : 10;
  const x0 = lm, x1 = szer - 26;
  const X = (v: number) => x0 + 14 + ((v - (MIN - 1)) / (MAX - MIN + 2)) * (x1 - x0 - 28);
  const y = (i: number) => 34 + i * 50;
  const wys = y(paski.length - 1) + 28;
  const ticks = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);
  return (
    <svg viewBox={`0 0 ${szer} ${wys}`} className="w-full" role="img" aria-label="Oś liczbowa z zaznaczonymi przedziałami">
      {paski.map((p, i) => (
        <g key={i}>
          {p.label && <text x={4} y={y(i) + 5} fontSize={15} fontWeight={700} fill={p.kolor}>{p.label}</text>}
          <line x1={x0} x2={x1 + 8} y1={y(i)} y2={y(i)} stroke="#1e293b" strokeWidth={1.5} />
          <path d={`M${x1 + 8},${y(i) - 4} L${x1 + 16},${y(i)} L${x1 + 8},${y(i) + 4} Z`} fill="#1e293b" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={X(t)} x2={X(t)} y1={y(i) - 3} y2={y(i) + 3} stroke="#64748b" />
              <text x={X(t)} y={y(i) + 19} textAnchor="middle" fontSize={13} fill="#64748b">{String(t).replace("-", "−")}</text>
            </g>
          ))}
          {p.zbior.map((q, j) => {
            const xa = q.a === null ? x0 : X(q.a);
            const xb = q.b === null ? x1 + 4 : X(q.b);
            const punkt = q.a !== null && q.a === q.b;
            return (
              <g key={j}>
                {!punkt && <line x1={xa} x2={xb} y1={y(i) - 8} y2={y(i) - 8} stroke={p.kolor} strokeWidth={6} opacity={0.85} />}
                {q.a === null && <path d={`M${x0 - 2},${y(i) - 8} l9,-5 v10 Z`} fill={p.kolor} />}
                {q.b === null && <path d={`M${x1 + 6},${y(i) - 8} l-9,-5 v10 Z`} fill={p.kolor} />}
                {q.a !== null && <circle cx={xa} cy={y(i) - 8} r={6} fill={q.ca || punkt ? p.kolor : "#fff"} stroke={p.kolor} strokeWidth={2.5} />}
                {q.b !== null && !punkt && <circle cx={xb} cy={y(i) - 8} r={6} fill={q.cb ? p.kolor : "#fff"} stroke={p.kolor} strokeWidth={2.5} />}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/* ---------- edytor jednego przedziału ---------- */

const przycisk = "rounded-md border border-slate-300 bg-white px-2 py-1 text-sm font-semibold hover:bg-slate-50";
const przyciskWl = "rounded-md border border-indigo-600 bg-indigo-600 px-2 py-1 text-sm font-semibold text-white hover:bg-indigo-700";

function Koniec({ nazwa, v, zamkn, ustaw, nieskon, granica }: {
  nazwa: string; v: number | null; zamkn: boolean; nieskon: string;
  ustaw: (v: number | null, zamkn: boolean) => void; granica: (v: number) => boolean;
}) {
  const krok = (d: number) => {
    const n = (v ?? (d > 0 ? MIN - 1 : MAX + 1)) + d;
    if (n >= MIN && n <= MAX && granica(n)) ustaw(n, zamkn);
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-24 text-sm text-slate-600">{nazwa}</span>
      <button type="button" className={przycisk} onClick={() => krok(-1)} aria-label={`${nazwa}: o 1 w lewo`}>−1</button>
      <span className="w-12 text-center font-bold"><Md inline>{v === null ? `$${nieskon}$` : `$${v}$`}</Md></span>
      <button type="button" className={przycisk} onClick={() => krok(1)} aria-label={`${nazwa}: o 1 w prawo`}>+1</button>
      <button type="button" className={v === null ? przyciskWl : przycisk}
        onClick={() => ustaw(v === null ? (nieskon.startsWith("-") ? MIN + 1 : MAX - 1) : null, false)} aria-pressed={v === null}>
        <Md inline>{`$${nieskon}$`}</Md>
      </button>
      {v !== null && (
        <button type="button" className={przycisk} onClick={() => ustaw(v, !zamkn)}>
          {zamkn ? "● należy" : "○ nie należy"}
        </button>
      )}
    </div>
  );
}

function Edytor({ p, set, kolor, nazwa }: { p: Przedzial; set: (p: Przedzial) => void; kolor: string; nazwa?: string }) {
  return (
    <div className="space-y-1.5 rounded-lg bg-white p-3 shadow-sm">
      {nazwa && <p className="text-sm font-bold" style={{ color: kolor }}>Przedział {nazwa}: <Md inline>{`$${przedzialTex(p)}$`}</Md></p>}
      <Koniec nazwa="Lewy koniec" v={p.a} zamkn={p.ca} nieskon="-\infty" granica={(n) => p.b === null || n < p.b}
        ustaw={(a, ca) => set({ ...p, a, ca: a === null ? false : ca })} />
      <Koniec nazwa="Prawy koniec" v={p.b} zamkn={p.cb} nieskon="+\infty" granica={(n) => p.a === null || n > p.a}
        ustaw={(b, cb) => set({ ...p, b, cb: b === null ? false : cb })} />
    </div>
  );
}

/* ---------- tryby ---------- */

function TrybZaznacz() {
  const [p, setP] = useState<Przedzial>({ a: -2, b: 3, ca: true, cb: false });
  const calkowite = p.a !== null && p.b !== null
    ? Array.from({ length: p.b - p.a + 1 }, (_, i) => p.a! + i).filter((x) => nalezy(p, x))
    : null;
  return (
    <div className="space-y-3">
      <Edytor p={p} set={setP} kolor={KOLORY.A} />
      <div className="rounded-lg bg-white p-3 shadow-sm">
        <Os paski={[{ kolor: KOLORY.A, zbior: [p] }]} />
        <div className="grid gap-1 text-base sm:grid-cols-2" aria-live="polite">
          <p>Zapis przedziału: <Md inline>{`$${przedzialTex(p)}$`}</Md></p>
          <p>Nierówność: <Md inline>{`$${nierownoscTex(p)}$`}</Md></p>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {calkowite
            ? <>Liczby całkowite w przedziale ({calkowite.length}): <Md inline>{calkowite.length ? `$${calkowite.join(",\\ ")}$` : "brak"}</Md></>
            : "Przedział nieograniczony: należy do niego nieskończenie wiele liczb całkowitych."}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Kropka pełna (●) i nawias kwadratowy: koniec należy. Kropka pusta (○) i nawias okrągły: nie należy. Przy <Md inline>{"$\\infty$"}</Md> zawsze nawias okrągły.
        </p>
      </div>
    </div>
  );
}

type Dzialanie = "suma" | "wspolna" | "AminusB" | "BminusA";
const DZIALANIA: { id: Dzialanie; tex: string; opis: string }[] = [
  { id: "suma", tex: "A\\cup B", opis: "suma: liczby z A lub z B (wystarczy jeden przedział)" },
  { id: "wspolna", tex: "A\\cap B", opis: "część wspólna: liczby, które są w A i w B jednocześnie" },
  { id: "AminusB", tex: "A\\setminus B", opis: "różnica: liczby z A, których nie ma w B" },
  { id: "BminusA", tex: "B\\setminus A", opis: "różnica: liczby z B, których nie ma w A" },
];

function TrybDzialania() {
  const [A, setA] = useState<Przedzial>({ a: -3, b: 2, ca: true, cb: true });
  const [B, setB] = useState<Przedzial>({ a: 0, b: null, ca: false, cb: false });
  const [d, setD] = useState<Dzialanie>("wspolna");
  const f = (x: number) => {
    const a = nalezy(A, x), b = nalezy(B, x);
    return d === "suma" ? a || b : d === "wspolna" ? a && b : d === "AminusB" ? a && !b : b && !a;
  };
  const kryt = [A.a, A.b, B.a, B.b].filter((v): v is number => v !== null);
  const wynik = jakoPrzedzialy(f, kryt);
  const dz = DZIALANIA.find((x) => x.id === d)!;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        <Edytor p={A} set={setA} kolor={KOLORY.A} nazwa="A" />
        <Edytor p={B} set={setB} kolor={KOLORY.B} nazwa="B" />
      </div>
      <div className="flex flex-wrap gap-2">
        {DZIALANIA.map((x) => (
          <button key={x.id} type="button" onClick={() => setD(x.id)} aria-pressed={x.id === d}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${x.id === d ? "border-orange-600 bg-orange-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{`$${x.tex}$`}</Md>
          </button>
        ))}
      </div>
      <div className="rounded-lg bg-white p-3 shadow-sm">
        <Os paski={[
          { label: "A", kolor: KOLORY.A, zbior: [A] },
          { label: "B", kolor: KOLORY.B, zbior: [B] },
          { label: d === "suma" ? "A ∪ B" : d === "wspolna" ? "A ∩ B" : d === "AminusB" ? "A \\ B" : "B \\ A", kolor: KOLORY.W, zbior: wynik },
        ]} />
        <p className="text-base" aria-live="polite"><Md inline>{`$${dz.tex}=${zbiorTex(wynik)}$`}</Md></p>
        <p className="mt-1 text-sm text-slate-600">To jest {dz.opis}. Patrz na obie osie naraz: w kolumnie nad liczbą sprawdzasz, czy jest w A i czy jest w B.</p>
      </div>
    </div>
  );
}

const ZAGADKI: Przedzial[] = [{ a: -1, b: 4, ca: false, cb: true }];

function losowyPrzedzial(): Przedzial {
  const r = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const rodzaj = r(0, 3);
  if (rodzaj === 0) return { a: null, b: r(-4, 4), ca: false, cb: Math.random() < 0.5 };
  if (rodzaj === 1) return { a: r(-4, 4), b: null, ca: Math.random() < 0.5, cb: false };
  const a = r(-5, 3);
  return { a, b: r(a + 1, 5), ca: Math.random() < 0.5, cb: Math.random() < 0.5 };
}

function bledneZapisy(p: Przedzial): Przedzial[] {
  const kand: Przedzial[] = [
    { ...p, ca: p.a === null ? false : !p.ca, cb: p.b === null ? false : !p.cb },
    { ...p, ca: p.a === null ? false : !p.ca },
    { ...p, cb: p.b === null ? false : !p.cb },
    { a: p.b === null ? null : -p.b, b: p.a === null ? null : -p.a, ca: p.cb, cb: p.ca },
    p.a === null ? { a: p.b, b: null, ca: p.cb, cb: false } : p.b === null ? { a: null, b: p.a, ca: false, cb: p.ca } : { a: p.a, b: null, ca: p.ca, cb: false },
  ];
  const t = przedzialTex(p);
  const wynik: Przedzial[] = [];
  for (const k of kand) if (przedzialTex(k) !== t && !wynik.some((w) => przedzialTex(w) === przedzialTex(k))) wynik.push(k);
  return wynik.slice(0, 3);
}

function TrybZgadnij() {
  const [p, setP] = useState<Przedzial>(ZAGADKI[0]);
  const [kolej, setKolej] = useState(0);
  const [wybor, setWybor] = useState<number | null>(null);
  const [punkty, setPunkty] = useState({ dobre: 0, wszystkie: 0 });
  const opcje = [p, ...bledneZapisy(p)];
  // kolejność odpowiedzi zależy od numeru zagadki, żeby poprawna nie stała zawsze na tym samym miejscu
  const ulozone = opcje.map((o, i) => ({ o, i })).sort((u, v) => ((u.i * 7 + kolej * 3) % 5) - ((v.i * 7 + kolej * 3) % 5));
  const wybierz = (i: number) => {
    if (wybor !== null) return;
    setWybor(i);
    setPunkty((s) => ({ dobre: s.dobre + (i === 0 ? 1 : 0), wszystkie: s.wszystkie + 1 }));
  };
  const dalej = () => {
    let n = losowyPrzedzial();
    while (przedzialTex(n) === przedzialTex(p)) n = losowyPrzedzial();
    setP(n);
    setKolej((k) => k + 1);
    setWybor(null);
  };
  return (
    <div className="space-y-3 rounded-lg bg-white p-3 shadow-sm">
      <p className="text-sm text-slate-600">Który zapis opisuje przedział zaznaczony na osi?</p>
      <Os paski={[{ kolor: KOLORY.A, zbior: [p] }]} />
      <div className="grid gap-2 sm:grid-cols-2">
        {ulozone.map(({ o, i }) => {
          let styl = "border-slate-300 hover:border-indigo-400 hover:bg-indigo-50";
          if (wybor !== null && i === 0) styl = "border-emerald-500 bg-emerald-50";
          else if (wybor === i) styl = "border-rose-500 bg-rose-50";
          return (
            <button key={i} type="button" onClick={() => wybierz(i)} disabled={wybor !== null}
              className={`rounded-lg border-2 px-3 py-2 text-left text-lg ${styl}`}>
              <Md inline>{`$${przedzialTex(o)}$`}</Md>
            </button>
          );
        })}
      </div>
      {wybor !== null && (
        <div aria-live="polite" className={`rounded-lg p-3 text-sm ${wybor === 0 ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          {wybor === 0 ? "Dobrze! " : "Niestety nie. "}
          Odczytaj końce od lewej do prawej. Kropka pełna to nawias kwadratowy, pusta to okrągły, a strzałka do końca osi to <Md inline>{"$\\infty$"}</Md> z nawiasem okrągłym.
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-600">Wynik: {punkty.dobre} / {punkty.wszystkie}</span>
        <button type="button" onClick={dalej} className="rounded-md bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800">
          {wybor === null ? "Pomiń" : "Następny przedział"}
        </button>
      </div>
    </div>
  );
}

const TRYBY = [
  { id: "zaznacz", nazwa: "Zaznacz przedział" },
  { id: "dzialania", nazwa: "Suma, część wspólna, różnica" },
  { id: "zgadnij", nazwa: "Zgadnij zapis" },
] as const;

export default function PrzedzialyOs({ tryb: start = "zaznacz" }: { tryb?: (typeof TRYBY)[number]["id"] }) {
  const [tryb, setTryb] = useState<(typeof TRYBY)[number]["id"]>(start);
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">Przedziały na osi liczbowej</p>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {TRYBY.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tryb} onClick={() => setTryb(t.id)}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${t.id === tryb ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {t.nazwa}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {tryb === "zaznacz" && <TrybZaznacz />}
        {tryb === "dzialania" && <TrybDzialania />}
        {tryb === "zgadnij" && <TrybZgadnij />}
      </div>
    </div>
  );
}
