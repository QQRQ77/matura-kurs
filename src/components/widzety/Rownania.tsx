"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";

/* Interaktywne elementy działu Równania i nierówności. */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const GLOWNY = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40";
const ZWYKLY = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

const pl = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−");
const zNawiasem = (x: number) => (x < 0 ? `(${pl(x)})` : pl(x));

function Licznik({ nazwa, n, min, max, bezZera, zmien }: { nazwa: string; n: number; min: number; max: number; bezZera?: boolean; zmien: (n: number) => void }) {
  const krok = (d: number) => zmien(bezZera && n + d === 0 ? n + 2 * d : n + d);
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span className="min-w-6 font-semibold">{nazwa}</span>
      <button type="button" aria-label={`Mniej: ${nazwa}`} disabled={n <= min} onClick={() => krok(-1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">−</button>
      <span className="w-8 text-center text-lg font-bold" aria-live="polite">{pl(n)}</span>
      <button type="button" aria-label={`Więcej: ${nazwa}`} disabled={n >= max} onClick={() => krok(1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">+</button>
    </div>
  );
}

/* ---------- Waga: rozwiąż równanie, robiąc to samo po obu stronach ---------- */

type Strony = { a: number; b: number; c: number; d: number }; // ax + b = cx + d
const WAGI: Strony[] = [
  { a: 2, b: 3, c: 1, d: 7 },
  { a: 3, b: 1, c: 1, d: 7 },
  { a: 4, b: 2, c: 1, d: 8 },
  { a: 1, b: 6, c: 3, d: 2 },
];
const strona = (x: number, l: number) => [x ? `${x === 1 ? "" : x}x` : "", l || !x ? String(l) : ""].filter(Boolean).join(" + ");
const zapis = (s: Strony) => `${strona(s.a, s.b)} = ${strona(s.c, s.d)}`;
const rzeczy = (x: number, l: number) => [...Array<string>(x).fill("x"), ...Array<string>(l).fill("1")];

export function WagaRownanie() {
  const [nr, setNr] = useState(0);
  const [kroki, setKroki] = useState<Strony[]>([WAGI[0]]);
  const s = kroki[kroki.length - 1];
  const nowe = (i: number) => {
    setNr(i);
    setKroki([WAGI[i]]);
  };
  const zrob = (t: Strony) => setKroki([...kroki, t]);
  // same iksy po jednej stronie, same liczby po drugiej
  const [x, liczba] = s.c === 0 && s.b === 0 ? [s.a, s.d] : s.a === 0 && s.d === 0 ? [s.c, s.b] : [0, 0];
  const gotowe = x === 1;
  const podziel = () => zrob(s.c === 0 ? { a: 1, b: 0, c: 0, d: liczba / x } : { a: 0, b: liczba / x, c: 1, d: 0 });
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Zostaw na wadze samo x</p>
      <p className="mt-1 text-sm text-slate-600">Zdejmuj to samo z obu szalek. Waga cały czas stoi równo. Kółko waży 1.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {WAGI.map((w, i) => <button key={i} type="button" aria-pressed={i === nr} onClick={() => nowe(i)} className={przycisk(i === nr)}>{zapis(w)}</button>)}
      </div>
      <div className={KARTA}>
        <Szkic szkic={{ alt: `Waga: ${zapis(s)}`, panels: [{ type: "waga", waga: { lewa: rzeczy(s.a, s.b), prawa: rzeczy(s.c, s.d) } }] }} />
        <ol style={{ listStyle: "none", padding: 0 }} className="mt-2 text-center">
          {kroki.map((k, i) => <li key={i} className={i === kroki.length - 1 ? "text-lg font-bold text-indigo-900" : "text-sm text-slate-500"}>{zapis(k)}</li>)}
        </ol>
        <p className="mt-1 text-center text-sm font-semibold text-emerald-700" aria-live="polite">{gotowe ? `Gotowe! Pudełko waży ${liczba}.` : ""}</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={!s.a || !s.c} onClick={() => zrob({ ...s, a: s.a - 1, c: s.c - 1 })} className={GLOWNY}>Zdejmij x z obu stron</button>
        <button type="button" disabled={!s.b || !s.d} onClick={() => zrob({ ...s, b: s.b - 1, d: s.d - 1 })} className={GLOWNY}>Zdejmij 1 z obu stron</button>
        <button type="button" disabled={x < 2 || liczba % x !== 0} onClick={podziel} className={GLOWNY}>{x >= 2 ? `Podziel przez ${x}` : "Podziel"}</button>
        <button type="button" onClick={() => nowe(nr)} className={ZWYKLY}>Od nowa</button>
      </div>
    </div>
  );
}

/* ---------- Delta: ile rozwiązań ma równanie kwadratowe ---------- */

const wyraz = (k: number, z: string, pierwszy = false) => (k === 0 ? "" : `${k < 0 ? (pierwszy ? "−" : " − ") : pierwszy ? "" : " + "}${Math.abs(k) === 1 && z ? "" : Math.abs(k)}${z}`);

export function DeltaKalkulator() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-5);
  const [c, setC] = useState(6);
  const D = b * b - 4 * a * c;
  const xs = D < 0 ? [] : D === 0 ? [-b / (2 * a) || 0] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].sort((p, q) => p - q);
  const dokladne = xs.every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9);
  const znak = dokladne ? "=" : "≈";
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Zmieniaj a, b, c i patrz na deltę</p>
      <p className="mt-1 text-sm text-slate-600">Kiedy delta jest ujemna, parabola nie dotyka osi. Wtedy nie ma rozwiązań.</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        <Licznik nazwa="a" n={a} min={-3} max={3} bezZera zmien={setA} />
        <Licznik nazwa="b" n={b} min={-9} max={9} zmien={setB} />
        <Licznik nazwa="c" n={c} min={-9} max={9} zmien={setC} />
      </div>
      <div className={KARTA} aria-live="polite">
        <p className="text-center text-lg font-bold">{wyraz(a, "x²", true)}{wyraz(b, "x")}{wyraz(c, "")} = 0</p>
        <p className="mt-1 text-center">Δ = {zNawiasem(b)}² − 4 · {zNawiasem(a)} · {zNawiasem(c)} = <b className={D > 0 ? "text-emerald-700" : D === 0 ? "text-amber-700" : "text-rose-700"}>{pl(D)}</b></p>
        <Szkic szkic={{ alt: `Parabola, miejsc zerowych: ${xs.length}`, panels: [{ type: "znaki", znaki: { ramiona: a > 0 ? "gora" : "dol", zera: xs.map(pl) } }] }} />
        <p className="mt-1 text-center font-semibold text-indigo-900">
          {D > 0 ? `Dwa rozwiązania: x ${znak} ${pl(xs[0])} lub x ${znak} ${pl(xs[1])}` : D === 0 ? `Jedno rozwiązanie: x ${znak} ${pl(xs[0])}` : "Brak rozwiązań"}
        </p>
      </div>
    </div>
  );
}

/* ---------- Nierówność kwadratowa: odczyt z rysunku ---------- */

const ZNAKI = [">", "≥", "<", "≤"] as const;

export function ParabolaNierownosc() {
  const [ramiona, setRamiona] = useState<"gora" | "dol">("gora");
  const [z, setZ] = useState<(typeof ZNAKI)[number]>("<");
  const [p, setP] = useState(-1);
  const [q, setQ] = useState(3);
  const nad = z === ">" || z === "≥";
  const pelne = z === "≥" || z === "≤";
  const [o, k] = pelne ? ["[", "]"] : ["(", ")"];
  const jeden = p === q;
  const zewnatrz = nad === (ramiona === "gora");
  const [x1, x2] = [pl(p), pl(q)];
  const wynik = jeden
    ? zewnatrz ? (pelne ? "wszystkie liczby rzeczywiste" : `(−∞, ${x1}) ∪ (${x1}, +∞)`) : pelne ? `tylko x = ${x1}` : "brak rozwiązań"
    : zewnatrz ? `(−∞, ${x1}${k} ∪ ${o}${x2}, +∞)` : `${o}${x1}, ${x2}${k}`;
  const nawias = (x: number) => (x === 0 ? "x" : `(x ${x > 0 ? "−" : "+"} ${Math.abs(x)})`);
  const wzor = `${ramiona === "gora" ? "" : "−"}${jeden ? `${nawias(p)}²` : p !== 0 && q === 0 ? `x${nawias(p)}` : `${nawias(p)}${nawias(q)}`}`;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Odczytaj rozwiązanie z paraboli</p>
      <p className="mt-1 text-sm text-slate-600">Zmień znak albo ramiona. Zielone to rozwiązanie nierówności.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={ramiona === "gora"} onClick={() => setRamiona("gora")} className={przycisk(ramiona === "gora")}>ramiona w górę</button>
        <button type="button" aria-pressed={ramiona === "dol"} onClick={() => setRamiona("dol")} className={przycisk(ramiona === "dol")}>ramiona w dół</button>
        {ZNAKI.map((t) => <button key={t} type="button" aria-pressed={t === z} onClick={() => setZ(t)} className={przycisk(t === z)}>{t} 0</button>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        <Licznik nazwa="x₁" n={p} min={-9} max={q} zmien={setP} />
        <Licznik nazwa="x₂" n={q} min={p} max={9} zmien={setQ} />
      </div>
      <div className={KARTA} aria-live="polite">
        <p className="text-center text-lg font-bold">{wzor} {z} 0</p>
        <Szkic szkic={{ alt: `Parabola z zaznaczonym rozwiązaniem: ${wynik}`, panels: [{ type: "znaki", znaki: { ramiona, zera: jeden ? [x1] : [x1, x2], rozw: nad ? "nad" : "pod", pelne } }] }} />
        <p className="mt-1 text-center text-sm text-slate-600">Szukamy części {nad ? "nad osią (plus)" : "pod osią (minus)"}. Kropki są {pelne ? "pełne" : "puste"}.</p>
        <p className="mt-1 text-center text-lg font-bold text-emerald-700">{wynik}</p>
      </div>
    </div>
  );
}

/* ---------- Ułamek równy zero: góra zero, dół nie ---------- */

type Ulamek = { gora: string; dol: string; g: (x: number) => number; d: (x: number) => number };
const ULAMKI: Ulamek[] = [
  { gora: "(x − 1)(x + 2)", dol: "x − 3", g: (x) => (x - 1) * (x + 2), d: (x) => x - 3 },
  { gora: "(x − 2)(x + 1)", dol: "x − 2", g: (x) => (x - 2) * (x + 1), d: (x) => x - 2 },
  { gora: "x² − 9", dol: "x + 3", g: (x) => x * x - 9, d: (x) => x + 3 },
  { gora: "x² − 4", dol: "x² − 4", g: (x) => x * x - 4, d: (x) => x * x - 4 },
];
const LICZBY = [-3, -2, -1, 0, 1, 2, 3];

export function UlamekZero() {
  const [nr, setNr] = useState(0);
  const [x, setX] = useState<number | null>(null);
  const u = ULAMKI[nr];
  const ocena = (v: number) => (u.d(v) === 0 ? "zakazana" : u.g(v) === 0 ? "dobra" : "nie");
  const kolor = { dobra: "border-emerald-500 bg-emerald-50 text-emerald-800", zakazana: "border-rose-500 bg-rose-50 text-rose-800", nie: "border-slate-300 bg-slate-50 text-slate-700" };
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Kiedy ten ułamek jest zerem?</p>
      <p className="mt-1 text-sm text-slate-600">Wstaw liczbę. Góra ma być zerem, a dół nie może być zerem.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ULAMKI.map((w, i) => (
          <button key={i} type="button" aria-pressed={i === nr} aria-label={`Ułamek: góra ${w.gora}, dół ${w.dol}`} onClick={() => { setNr(i); setX(null); }} className={przycisk(i === nr)}>
            <span className="block border-b border-current px-1">{w.gora}</span>
            <span className="block px-1">{w.dol}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-medium">x =</span>
        {LICZBY.map((v) => <button key={v} type="button" aria-pressed={v === x} onClick={() => setX(v)} className={przycisk(v === x)}>{pl(v)}</button>)}
      </div>
      <div className={KARTA} aria-live="polite">
        {x === null ? <p className="text-center text-slate-500">Kliknij liczbę.</p> : (
          <>
            <p className="text-center">góra = <b>{pl(u.g(x))}</b>, dół = <b>{pl(u.d(x))}</b></p>
            <p className={`mt-2 rounded-lg border p-2 text-center font-semibold ${kolor[ocena(x)]}`}>
              {ocena(x) === "zakazana" ? "Dół jest zerem. Tej liczby nie wolno wstawić." : ocena(x) === "dobra" ? `Góra jest zerem, dół nie. x = ${pl(x)} to rozwiązanie!` : "Góra nie jest zerem. To nie jest rozwiązanie."}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
