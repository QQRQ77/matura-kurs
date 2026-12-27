"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";
import type { KrzywaWykresu, Panel } from "@/lib/typy";

/* Interaktywne elementy działu Geometria analityczna. Rysuje je panel „wykres” (SzkicWykres.tsx). */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

type Punkt = [number, number];
type Kropka = NonNullable<Panel["punkty"]>[number];

/** Liczba po polsku: przecinek i prawdziwy minus. */
const pl = (x: number) => String(Math.round(x * 100) / 100 || 0).replace("-", "−").replace(".", ",");
/** Liczba ujemna w nawiasie, gdy stoi po znaku działania. */
const wNaw = (x: number) => (x < 0 ? `(${pl(x)})` : pl(x));
const pkt = ([x, y]: Punkt) => `(${pl(x)}${Number.isInteger(x) && Number.isInteger(y) ? "," : ";"} ${pl(y)})`;
/** „ + 3” albo „ − 3”; pusty napis dla zera. */
const plus = (x: number) => (x === 0 ? "" : x < 0 ? ` − ${pl(-x)}` : ` + ${pl(x)}`);
const prostaTekst = (a: string, b: number) => (a === "0" ? pl(b) : `${a === "1" ? "" : a === "−1" ? "−" : a}x${plus(b)}`);
/** (x − 2)², a dla środka 0 samo x². */
const kwadrat = (l: string, s: number) => (s === 0 ? `${l}²` : `(${l}${plus(-s)})²`);

const prosta = (a: number, b: number, color = "h"): KrzywaWykresu => ({ fn: "kwadratowa", a: 0, b: a, c: b, color });
const odcinek = (pts: Punkt[], reszta: Partial<KrzywaWykresu> = {}): KrzywaWykresu => ({ pts, konce: "--", ...reszta });
const kropka = ([x, y]: Punkt, label: string, color = "r", poz: Kropka["poz"] = "g"): Kropka => ({ x, y, label, color, poz });
const OSIE = { x: [-6, 6], y: [-6, 6] };

function Ramka({ tytul, opis, children }: { tytul: string; opis: string; children: React.ReactNode }) {
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">{tytul}</p>
      <p className="mt-1 text-sm text-slate-600">{opis}</p>
      {children}
    </div>
  );
}

function Suwak({ nazwa, w, min, max, krok = 1, zmien }: { nazwa: string; w: number; min: number; max: number; krok?: number; zmien: (n: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-20 shrink-0 font-semibold">{nazwa} = {pl(w)}</span>
      <input type="range" min={min} max={max} step={krok} value={w} onChange={(e) => zmien(Number(e.target.value))} aria-valuetext={`${nazwa} = ${pl(w)}`} className="h-9 min-w-0 flex-1 accent-indigo-600" />
    </label>
  );
}

const Suwaki = ({ children }: { children: React.ReactNode }) => <div className="mt-2 grid gap-x-6 sm:grid-cols-2">{children}</div>;

/** Suwaki obu współrzędnych punktu. */
function SuwakiPunktu({ nazwa, p, zakres = 5, zmien }: { nazwa: string; p: Punkt; zakres?: number; zmien: (p: Punkt) => void }) {
  return (
    <>
      <Suwak nazwa={`x ${nazwa}`} w={p[0]} min={-zakres} max={zakres} zmien={(x) => zmien([x, p[1]])} />
      <Suwak nazwa={`y ${nazwa}`} w={p[1]} min={-zakres} max={zakres} zmien={(y) => zmien([p[0], y])} />
    </>
  );
}

function Wybor({ opcje, nr, zmien }: { opcje: string[]; nr: number; zmien: (i: number) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {opcje.map((t, i) => <button key={t} type="button" aria-pressed={i === nr} onClick={() => zmien(i)} className={przycisk(i === nr)}>{t}</button>)}
    </div>
  );
}

const Wzor = ({ children }: { children: React.ReactNode }) => <p className="text-lg font-bold text-indigo-900">{children}</p>;

function Rysunek({ alt, panel, children }: { alt: string; panel: Omit<Panel, "type">; children: React.ReactNode }) {
  return (
    <div className={KARTA}>
      <Szkic szkic={{ alt, panels: [{ type: "wykres", ...OSIE, ...panel }] }} />
      <div className="mt-2 space-y-1 text-center text-sm text-slate-700" aria-live="polite">{children}</div>
    </div>
  );
}

/* ---------- Odległość: schodek i Pitagoras ---------- */

export function GeoOdleglosc() {
  const [a, setA] = useState<Punkt>([-3, -1]);
  const [b, setB] = useState<Punkt>([1, 2]);
  const dx = b[0] - a[0], dy = b[1] - a[1], s = dx * dx + dy * dy;
  const rog: Punkt = [b[0], a[1]];
  const calkowity = Number.isInteger(Math.sqrt(s));
  return (
    <Ramka tytul="Schodek między punktami" opis="Przesuwaj punkty. Zielone to droga w bok, czerwone to droga w górę albo w dół.">
      <Suwaki><SuwakiPunktu nazwa="A" p={a} zmien={setA} /><SuwakiPunktu nazwa="B" p={b} zmien={setB} /></Suwaki>
      <Rysunek
        alt={`Punkty A ${pkt(a)} i B ${pkt(b)} ze schodkiem`}
        panel={{ krzywe: [odcinek([a, rog], { color: "l" }), odcinek([rog, b], { color: "r" }), odcinek([a, b])], punkty: s ? [kropka(a, "A", "r", dy >= 0 ? "d" : "g"), kropka(b, "B", "r", dy >= 0 ? "g" : "d")] : [kropka(a, "A = B")] }}
      >
        <p>W bok: {pl(b[0])} − {wNaw(a[0])} = {pl(dx)}. W pionie: {pl(b[1])} − {wNaw(a[1])} = {pl(dy)}.</p>
        <p>{wNaw(dx)}² + {wNaw(dy)}² = {dx * dx} + {dy * dy} = {s}</p>
        <Wzor>|AB| = √{s} {calkowity ? "=" : "≈"} {pl(Math.sqrt(s))}</Wzor>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Środek odcinka ---------- */

export function GeoSrodek() {
  const [a, setA] = useState<Punkt>([-4, 1]);
  const [b, setB] = useState<Punkt>([2, 5]);
  const s: Punkt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const jeden = a[0] === b[0] && a[1] === b[1];
  return (
    <Ramka tytul="Złap środek" opis="Przesuwaj końce odcinka i patrz, gdzie wędruje środek S.">
      <Suwaki><SuwakiPunktu nazwa="A" p={a} zmien={setA} /><SuwakiPunktu nazwa="B" p={b} zmien={setB} /></Suwaki>
      <Rysunek
        alt={`Odcinek od A ${pkt(a)} do B ${pkt(b)}, środek S ${pkt(s)}`}
        panel={{ krzywe: [odcinek([a, b])], punkty: jeden ? [kropka(a, "A = B = S")] : [kropka(a, "A", "r", a[1] <= b[1] ? "d" : "g"), kropka(b, "B", "r", a[1] <= b[1] ? "g" : "d"), kropka(s, "S", "wynik", "p")] }}
      >
        <p>Iksy: ({pl(a[0])} + {wNaw(b[0])}) : 2 = {pl(s[0])}</p>
        <p>Igreki: ({pl(a[1])} + {wNaw(b[1])}) : 2 = {pl(s[1])}</p>
        <Wzor>S = {pkt(s)}</Wzor>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Dwie proste: równoległe czy nie ---------- */

export function GeoRownolegle() {
  const [d, setD] = useState([1, 3, 2, -2]);
  const [a1, b1, a2, b2] = d;
  const ustaw = (i: number) => (n: number) => setD(d.map((q, j) => (i === j ? n : q)));
  const x = (b2 - b1) / (a1 - a2), wsp: Punkt = [x, a1 * x + b1];
  const widac = a1 !== a2 && wsp.every((v) => Math.abs(v) <= 6);
  return (
    <Ramka tytul="Zrób z nich szyny" opis="Ustaw suwaki tak, żeby proste były równoległe. Która liczba o tym decyduje?">
      <Suwaki>{["a₁", "b₁", "a₂", "b₂"].map((n, i) => <Suwak key={n} nazwa={n} w={d[i]} min={i % 2 ? -5 : -3} max={i % 2 ? 5 : 3} zmien={ustaw(i)} />)}</Suwaki>
      <Rysunek
        alt={`Proste y = ${prostaTekst(pl(a1), b1)} i y = ${prostaTekst(pl(a2), b2)}`}
        panel={{ krzywe: [prosta(a1, b1), prosta(a2, b2, "r")], punkty: widac ? [kropka(wsp, "P", "wynik", "p")] : [] }}
      >
        <p><b className="text-blue-600">y = {prostaTekst(pl(a1), b1)}</b> oraz <b className="text-red-600">y = {prostaTekst(pl(a2), b2)}</b></p>
        {a1 !== a2 ? (
          <><Wzor>Przecinają się w jednym punkcie</Wzor><p>{pl(a1)} ≠ {pl(a2)}, więc stromość jest inna. {widac ? `Spotykają się w ${Number.isInteger(x * 100) ? "" : "okolicy "}${pkt(wsp)}.` : "Spotkają się poza rysunkiem."}</p></>
        ) : b1 !== b2 ? (
          <><Wzor>Równoległe!</Wzor><p>Obie mają a = {pl(a1)}. Nigdy się nie spotkają.</p></>
        ) : (
          <><Wzor>To jedna i ta sama prosta</Wzor><p>Takie samo a i takie samo b.</p></>
        )}
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Okrąg: środek i promień ---------- */

export function GeoOkrag() {
  const [s, setS] = useState<Punkt>([2, 1]);
  const [r, setR] = useState(3);
  return (
    <Ramka tytul="Okrąg i jego równanie" opis="Przesuwaj środek S i zmieniaj promień r. Patrz na znaki w nawiasach.">
      <Suwaki><SuwakiPunktu nazwa="S" p={s} zakres={3} zmien={setS} /><Suwak nazwa="r" w={r} min={1} max={4} zmien={setR} /></Suwaki>
      <Rysunek
        alt={`Okrąg o środku ${pkt(s)} i promieniu ${r}`}
        panel={{ x: [-7, 7], y: [-7, 7], kola: [{ x: s[0], y: s[1], r }], krzywe: [odcinek([s, [s[0] + r, s[1]]], { color: "r" })], punkty: [kropka(s, "S", "wynik", "d")] }}
      >
        <Wzor>{kwadrat("x", s[0])} + {kwadrat("y", s[1])} = {r * r}</Wzor>
        <p>Środek S = {pkt(s)}: w nawiasach znaki są na odwrót.</p>
        <p>Promień {r}, a po prawej stronie {r}² = {r * r}.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Symetrie: trzy lustra ---------- */

const LUSTRA = [
  { nazwa: "oś Ox", f: ([x, y]: Punkt): Punkt => [x, 0 - y], opis: "Iks zostaje. Igrek zmienia znak." },
  { nazwa: "oś Oy", f: ([x, y]: Punkt): Punkt => [0 - x, y], opis: "Igrek zostaje. Iks zmienia znak." },
  { nazwa: "początek układu", f: ([x, y]: Punkt): Punkt => [0 - x, 0 - y], opis: "Zmieniają się oba znaki." },
];

export function GeoSymetria() {
  const [nr, setNr] = useState(0);
  const [a, setA] = useState<Punkt>([3, 2]);
  const l = LUSTRA[nr];
  // choragiewka: trojkat przy punkcie A, zeby bylo widac odwrocenie figury
  const figura: Punkt[] = [a, [a[0] - 2, a[1]], [a[0], a[1] - 1], a];
  const obraz = figura.map(l.f);
  const b = l.f(a);
  return (
    <Ramka tytul="Wybierz lustro" opis="Niebieska figura jest przed lustrem, zielona to jej odbicie.">
      <Wybor opcje={LUSTRA.map((q) => q.nazwa)} nr={nr} zmien={setNr} />
      <Suwaki><SuwakiPunktu nazwa="A" p={a} zmien={setA} /></Suwaki>
      <Rysunek
        alt={`Punkt A ${pkt(a)} i jego obraz B ${pkt(b)}, lustro: ${l.nazwa}`}
        panel={{
          krzywe: [...(nr === 2 ? [] : [odcinek(nr ? [[0, -6], [0, 6]] : [[-6, 0], [6, 0]], { color: "wynik" })]), odcinek(figura, { wypelnij: true }), odcinek(obraz, { wypelnij: true, color: "l" }), odcinek([a, b], { color: "kat", dash: true })],
          punkty: [...(nr === 2 ? [{ x: 0, y: 0, color: "wynik" }] : []), kropka(a, "A"), kropka(b, "B", "l", "d")],
        }}
      >
        <Wzor>{pkt(a)} → {pkt(b)}</Wzor>
        <p>{l.opis}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Pole trójkąta z kratek ---------- */

export function GeoPole() {
  const [b, setB] = useState(4);
  const [c, setC] = useState<Punkt>([1, 4]);
  const A: Punkt = [-4, -2], B: Punkt = [b, -2], spod: Punkt = [c[0], -2];
  const a = b + 4, h = c[1] + 2, obok = c[0] < -4 || c[0] > b;
  return (
    <Ramka tytul="Rozciągaj trójkąt" opis="Zmień podstawę i wierzchołek C. Kiedy pole się nie zmienia?">
      <Suwaki>
        <Suwak nazwa="x B" w={b} min={-2} max={5} zmien={setB} />
        <Suwak nazwa="x C" w={c[0]} min={-5} max={5} zmien={(x) => setC([x, c[1]])} />
        <Suwak nazwa="y C" w={c[1]} min={0} max={5} zmien={(y) => setC([c[0], y])} />
      </Suwaki>
      <Rysunek
        alt={`Trójkąt o wierzchołkach A ${pkt(A)}, B ${pkt(B)}, C ${pkt(c)} z wysokością`}
        panel={{
          y: [-4, 6],
          krzywe: [odcinek([A, B, c, A], { wypelnij: true }), odcinek([c, spod], { color: "r", dash: true }), ...(obok ? [odcinek([c[0] > b ? B : A, spod], { color: "kat", dash: true })] : [])],
          punkty: [kropka(A, "A", "h", "d"), kropka(B, "B", "h", "d"), kropka(c, "C", "h")],
        }}
      >
        <p>Podstawa AB: {pl(b)} − (−4) = {a}. Wysokość: {pl(c[1])} − (−2) = {h}.</p>
        <Wzor>P = ½ · {a} · {h} = {pl((a * h) / 2)}</Wzor>
        <p>{obok ? "Wysokość wypada poza trójkątem, ale wzór działa tak samo." : "Przesuń C w bok: wysokość i pole się nie zmienią."}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Proste prostopadłe ---------- */

const NACHYLENIA = [
  { t: "2", a: 2, o: "½", p: "−½" },
  { t: "½", a: 1 / 2, o: "2", p: "−2" },
  { t: "1", a: 1, o: "1", p: "−1" },
  { t: "−3", a: -3, o: "−⅓", p: "⅓" },
  { t: "−⅔", a: -2 / 3, o: "−3/2", p: "3/2" },
];

export function GeoProstopadle() {
  const [nr, setNr] = useState(0);
  const [b, setB] = useState(1);
  const q = NACHYLENIA[nr];
  return (
    <Ramka tytul="Odwróć i zmień znak" opis="Wybierz liczbę a niebieskiej prostej. Zielona zawsze przecina ją pod kątem prostym.">
      <Wybor opcje={NACHYLENIA.map((n) => `a = ${n.t}`)} nr={nr} zmien={setNr} />
      <div className="mt-2"><Suwak nazwa="b" w={b} min={-3} max={3} zmien={setB} /></div>
      <Rysunek alt={`Prosta o a = ${q.t} i prostopadła do niej o a = ${q.p}`} panel={{ krzywe: [prosta(q.a, b), prosta(-1 / q.a, b, "l")], punkty: [{ x: 0, y: b, color: "wynik" }] }}>
        <p>Niebieska: a = {q.t}. Odwróć: {q.o}. Zmień znak: {q.p}.</p>
        <Wzor>{q.t} · {q.p.startsWith("−") ? `(${q.p})` : q.p} = −1</Wzor>
      </Rysunek>
    </Ramka>
  );
}
