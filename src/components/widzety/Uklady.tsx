"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";

/* Interaktywne elementy działu Układy równań. */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const GLOWNY = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40";
const ZWYKLY = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

const pl = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−");
/** Liczba w środku działania: ujemna dostaje nawias. */
const wNawiasie = (x: number) => (x < 0 ? `(${pl(x)})` : pl(x));

/** Równanie a·x + b·y = c. */
type Rownanie = [a: number, b: number, c: number];

/** Suma wyrazów, np. „2x − 3y”; wyrazy z zerem znikają. */
function suma(wyrazy: [number, string][]) {
  const t = wyrazy.filter(([k]) => k !== 0).map(([k, z], i) => {
    const m = Math.abs(k);
    const liczba = z && m === 1 ? "" : pl(m);
    return `${i === 0 ? (k < 0 ? "−" : "") : k < 0 ? " − " : " + "}${liczba}${z}`;
  });
  return t.join("") || "0";
}
const zapis = ([a, b, c]: Rownanie) => `${suma([[a, "x"], [b, "y"]])} = ${pl(c)}`;

function Licznik({ nazwa, n, min, max, zmien }: { nazwa: string; n: number; min: number; max: number; zmien: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span className="font-medium">{nazwa}</span>
      <button type="button" aria-label={`Mniej: ${nazwa}`} disabled={n <= min} onClick={() => zmien(n - 1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">−</button>
      <span className="w-7 text-center text-lg font-bold" aria-live="polite">{pl(n)}</span>
      <button type="button" aria-label={`Więcej: ${nazwa}`} disabled={n >= max} onClick={() => zmien(n + 1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">+</button>
    </div>
  );
}

/* ---------- Szukanie pary liczb ---------- */

const PARY: [Rownanie, Rownanie][] = [
  [[1, 1, 7], [1, -1, 3]],
  [[2, 1, 8], [1, 1, 5]],
  [[1, 2, 4], [1, -1, 1]],
  [[3, 1, 5], [1, 1, -1]],
  [[2, 3, 0], [1, 1, 1]],
];

export function UkladPara() {
  const [nr, setNr] = useState(0);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const dobre = PARY[nr].map(([a, b, c]) => a * x + b * y === c);
  const ile = dobre.filter(Boolean).length;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Znajdź parę liczb, która pasuje do obu równań</p>
      <p className="mt-1 text-sm text-slate-600">Zmieniaj x i y. Oba równania mają być zielone jednocześnie.</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <Licznik nazwa="x" n={x} min={-9} max={9} zmien={setX} />
        <Licznik nazwa="y" n={y} min={-9} max={9} zmien={setY} />
      </div>
      <div className={`${KARTA} space-y-2`}>
        {PARY[nr].map((r, i) => (
          <div key={i} className={`rounded-md border-2 p-2 ${dobre[i] ? "border-emerald-500 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}>
            <span className="text-lg font-bold">{zapis(r)}</span>
            <span className="block text-sm text-slate-700">
              teraz po lewej jest {pl(r[0] * x + r[1] * y)}, a ma być {pl(r[2])} {dobre[i] ? "✓ pasuje" : "✗ nie pasuje"}
            </span>
          </div>
        ))}
        <p className="text-center font-semibold text-indigo-900" aria-live="polite">
          {ile === 2 ? `Brawo! Rozwiązanie: x = ${pl(x)} i y = ${pl(y)}.` : ile === 1 ? "Pasuje tylko jedno równanie. To jeszcze nie rozwiązanie." : "Szukaj dalej."}
        </p>
      </div>
      <button type="button" onClick={() => { setNr((nr + 1) % PARY.length); setX(0); setY(0); }} className={`${ZWYKLY} mt-3`}>Następny układ</button>
    </div>
  );
}

/* ---------- Podstawianie krok po kroku ---------- */

type Pokaz = { uklad: [string, string]; kroki: { opis: string; rachunek: string }[] };
const PODSTAWIANIE: Pokaz[] = [
  { uklad: ["y = 2x", "x + y = 12"], kroki: [
    { opis: "y jest już samo. Wiemy, że y to 2x.", rachunek: "y = 2x" },
    { opis: "W drugim równaniu zamiast y wkładamy 2x.", rachunek: "x + (2x) = 12" },
    { opis: "Została jedna niewiadoma. Liczymy x.", rachunek: "3x = 12, więc x = 4" },
    { opis: "Wracamy po y: wstawiamy x = 4.", rachunek: "y = 2 · 4 = 8" },
    { opis: "Sprawdzamy w drugim równaniu.", rachunek: "4 + 8 = 12 ✓" },
  ] },
  { uklad: ["x − y = 1", "2x + y = 11"], kroki: [
    { opis: "Z pierwszego równania robimy samo x. Dodajemy y do obu stron.", rachunek: "x = y + 1" },
    { opis: "W drugim równaniu zamiast x wkładamy cały nawias.", rachunek: "2(y + 1) + y = 11" },
    { opis: "Mnożymy nawias i liczymy y.", rachunek: "2y + 2 + y = 11, więc 3y = 9 i y = 3" },
    { opis: "Wracamy po x: wstawiamy y = 3.", rachunek: "x = 3 + 1 = 4" },
    { opis: "Sprawdzamy w drugim równaniu.", rachunek: "2 · 4 + 3 = 11 ✓" },
  ] },
  { uklad: ["3x + y = 5", "x − 2y = 4"], kroki: [
    { opis: "W pierwszym równaniu y nie ma przed sobą liczby. Robimy samo y.", rachunek: "y = 5 − 3x" },
    { opis: "W drugim równaniu zamiast y wkładamy nawias.", rachunek: "x − 2(5 − 3x) = 4" },
    { opis: "Minus przed nawiasem zmienia znaki w środku.", rachunek: "x − 10 + 6x = 4, więc 7x = 14 i x = 2" },
    { opis: "Wracamy po y: wstawiamy x = 2.", rachunek: "y = 5 − 3 · 2 = −1" },
    { opis: "Sprawdzamy w drugim równaniu.", rachunek: "2 − 2 · (−1) = 2 + 2 = 4 ✓" },
  ] },
];

export function UkladPodstawianie() {
  const [nr, setNr] = useState(0);
  const [krok, setKrok] = useState(0);
  const p = PODSTAWIANIE[nr];
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Podstawianie krok po kroku</p>
      <p className="mt-1 text-sm text-slate-600">Wybierz układ. Zanim klikniesz „Następny krok”, spróbuj zgadnąć, co będzie dalej.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PODSTAWIANIE.map((_, i) => <button key={i} type="button" aria-pressed={i === nr} onClick={() => { setNr(i); setKrok(0); }} className={przycisk(i === nr)}>Układ {i + 1}</button>)}
      </div>
      <div className={KARTA}>
        <div className="border-l-4 border-indigo-500 pl-3 text-lg font-bold"><p>{p.uklad[0]}</p><p>{p.uklad[1]}</p></div>
        <ol className="mt-3 space-y-2" style={{ listStyle: "none", paddingLeft: 0 }} aria-live="polite">
          {p.kroki.slice(0, krok).map((k, i) => (
            <li key={i} className={`rounded-md border p-2 ${i === krok - 1 ? "border-amber-400 bg-amber-50" : "border-slate-200"}`}>
              <span className="block text-sm text-slate-600">{i + 1}. {k.opis}</span>
              <span className="text-lg font-bold">{k.rachunek}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={krok === p.kroki.length} onClick={() => setKrok(krok + 1)} className={GLOWNY}>Następny krok</button>
        <button type="button" disabled={krok === 0} onClick={() => setKrok(0)} className={ZWYKLY}>Od początku</button>
      </div>
    </div>
  );
}

/* ---------- Mnożenie równań i dodawanie stronami ---------- */

const DODAWANIE: [Rownanie, Rownanie][] = [
  [[1, 1, 9], [1, -1, 3]],
  [[2, 1, 7], [1, 1, 4]],
  [[2, 3, 13], [1, -2, -4]],
  [[3, 2, 16], [2, 3, 14]],
];

export function UkladDodawanie() {
  const [nr, setNr] = useState(0);
  const [m, setM] = useState([1, 1]);
  const rowne = DODAWANIE[nr].map((r, i) => r.map((v) => v * m[i]) as Rownanie);
  const s = rowne[0].map((v, i) => v + rowne[1][i]) as Rownanie;
  const zero = m[0] === 0 || m[1] === 0;
  const zostalo = zero ? null : s[0] === 0 && s[1] !== 0 ? { znika: "x", zostaje: "y", wynik: s[2] / s[1], przy: s[1] } : s[1] === 0 && s[0] !== 0 ? { znika: "y", zostaje: "x", wynik: s[2] / s[0], przy: s[0] } : null;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Pomnóż równania tak, żeby jedna litera zniknęła</p>
      <p className="mt-1 text-sm text-slate-600">Wybierz, przez ile mnożysz każde równanie. Strona sama doda je do siebie.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {DODAWANIE.map((_, i) => <button key={i} type="button" aria-pressed={i === nr} onClick={() => { setNr(i); setM([1, 1]); }} className={przycisk(i === nr)}>Układ {i + 1}</button>)}
      </div>
      <div className={KARTA}>
        {DODAWANIE[nr].map((r, i) => (
          <div key={i} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-slate-100 py-2">
            <span className="w-32 text-lg font-bold">{zapis(r)}</span>
            <Licznik nazwa="razy" n={m[i]} min={-4} max={4} zmien={(n) => setM(m.map((v, j) => (j === i ? n : v)))} />
            <span className="text-lg font-bold text-blue-700">{zapis(rowne[i])}</span>
          </div>
        ))}
        <p className={`mt-3 rounded-md p-2 text-center text-lg font-bold ${zostalo ? "bg-emerald-50 text-emerald-900" : "bg-slate-100"}`} aria-live="polite">po dodaniu: {zapis(s)}</p>
        <p className="mt-2 text-center text-sm">
          {zero ? "Nie mnóż przez 0, bo stracisz całe równanie."
            : zostalo ? `Znika ${zostalo.znika}! ${zostalo.przy === 1 ? "Od razu" : `Dzielisz przez ${wNawiasie(zostalo.przy)} i`} masz ${zostalo.zostaje} = ${pl(zostalo.wynik)}.`
            : "Dalej są dwie litery. Przy jednej z nich zrób liczby przeciwne, np. 2 i −2."}
        </p>
      </div>
    </div>
  );
}

/* ---------- Dwie proste ---------- */

const kierunkowa = (a: number, b: number) => `y = ${a || b ? suma([[a, "x"], [b, ""]]) : "0"}`;

export function UkladProste() {
  const [p, setP] = useState([1, 1, -1, 3]);
  const [a, b, c, d] = p;
  const zmien = (i: number) => (n: number) => setP(p.map((v, j) => (j === i ? n : v)));
  const x = a === c ? null : (d - b) / (a - c);
  const y = x === null ? 0 : a * x + b;
  const widac = x !== null && Math.abs(x) <= 6 && Math.abs(y) <= 6;
  const opis = x !== null ? `Proste przecinają się w jednym punkcie. Jedno rozwiązanie: x = ${pl(x)}, y = ${pl(y)}.${widac ? "" : " Ten punkt leży poza rysunkiem."}`
    : b === d ? "To jedna i ta sama prosta. Rozwiązań jest nieskończenie wiele." : "Proste są równoległe i nigdy się nie spotkają. Rozwiązań nie ma.";
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Przesuwaj proste i patrz, ile jest rozwiązań</p>
      <p className="mt-1 text-sm text-slate-600">Zrób po kolei: jeden punkt wspólny, proste równoległe, dwie takie same proste.</p>
      <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <div className="space-y-1 text-blue-700"><p className="font-bold">{kierunkowa(a, b)}</p><Licznik nazwa="liczba przy x" n={a} min={-3} max={3} zmien={zmien(0)} /><Licznik nazwa="liczba bez x" n={b} min={-4} max={4} zmien={zmien(1)} /></div>
        <div className="space-y-1 text-red-700"><p className="font-bold">{kierunkowa(c, d)}</p><Licznik nazwa="liczba przy x" n={c} min={-3} max={3} zmien={zmien(2)} /><Licznik nazwa="liczba bez x" n={d} min={-4} max={4} zmien={zmien(3)} /></div>
      </div>
      <div className={KARTA}>
        <Szkic szkic={{ alt: `Proste ${kierunkowa(a, b)} oraz ${kierunkowa(c, d)}`, panels: [{ type: "proste", zakres: 6, proste: [{ a, b }, { a: c, b: d, dash: x === null && b === d }], punkty: widac ? [{ x: x!, y }] : [] }] }} />
        <p className="mt-2 text-center font-semibold text-indigo-900" aria-live="polite">{opis}</p>
      </div>
    </div>
  );
}

/* ---------- Tłumacz: ze zdania na równanie ---------- */

type Zdanie = { zdanie: string; opcje: string[]; dobra: number; dlaczego: string };
const ZDANIA: Zdanie[] = [
  { zdanie: "Ola (x) i Kuba (y) mają razem 40 zł.", opcje: ["x − y = 40", "x + y = 40", "x = y + 40"], dobra: 1, dlaczego: "„Razem” to dodawanie." },
  { zdanie: "Ola (x) ma o 6 zł więcej niż Kuba (y).", opcje: ["x = y + 6", "y = x + 6", "x = 6y"], dobra: 0, dlaczego: "Ola ma więcej. Do pieniędzy Kuby dodajesz 6 i masz tyle, co Ola." },
  { zdanie: "Ola (x) ma 3 razy więcej niż Kuba (y).", opcje: ["y = 3x", "x = y + 3", "x = 3y"], dobra: 2, dlaczego: "Ola ma więcej. Pieniądze Kuby razy 3 to pieniądze Oli." },
  { zdanie: "3 bułki po x zł i 2 soki po y zł kosztują 19 zł.", opcje: ["3x + 2y = 19", "x + y = 19", "5(x + y) = 19"], dobra: 0, dlaczego: "Ile sztuk razy cena jednej, a potem dodajesz." },
  { zdanie: "Sok (y) jest o 2 zł tańszy od kanapki (x).", opcje: ["y = x + 2", "y = 2x", "y = x − 2"], dobra: 2, dlaczego: "Tańszy, czyli od ceny kanapki odejmujesz 2." },
  { zdanie: "Prostokąt o bokach x i y ma obwód 30.", opcje: ["x + y = 30", "2x + 2y = 30", "x · y = 30"], dobra: 1, dlaczego: "Obwód to wszystkie cztery boki: dwa razy x i dwa razy y." },
  { zdanie: "Połowa liczby x jest równa liczbie y.", opcje: ["x : 2 = y", "2x = y", "x − 2 = y"], dobra: 0, dlaczego: "Połowa to dzielenie przez 2." },
  { zdanie: "20% liczby x i 50% liczby y to razem 70.", opcje: ["20x + 50y = 70", "0,2x + 0,5y = 70", "0,7(x + y) = 70"], dobra: 1, dlaczego: "20% to 0,2, a 50% to 0,5. Każdy procent liczysz od innej liczby." },
];

export function UkladTlumacz() {
  const [nr, setNr] = useState(0);
  const [wybor, setWybor] = useState<number | null>(null);
  const [punkty, setPunkty] = useState(0);
  const koniec = nr === ZDANIA.length;
  const z = ZDANIA[Math.min(nr, ZDANIA.length - 1)];
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Tłumacz: ze zdania na równanie</p>
      <p className="mt-1 text-sm text-slate-600">Osiem krótkich zdań. Do każdego wybierz równanie.</p>
      {koniec ? (
        <div className={KARTA}>
          <p className="text-center text-lg font-bold" aria-live="polite">Koniec! Dobre odpowiedzi: {punkty} z {ZDANIA.length}.</p>
        </div>
      ) : (
        <div className={KARTA}>
          <p className="text-sm text-slate-500">Zdanie {nr + 1} z {ZDANIA.length}</p>
          <p className="mt-1 text-lg font-semibold">{z.zdanie}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {z.opcje.map((o, i) => (
              <button key={o} type="button" disabled={wybor !== null} onClick={() => { setWybor(i); if (i === z.dobra) setPunkty(punkty + 1); }}
                className={`rounded-md border-2 px-3 py-2 font-bold ${wybor === null ? "border-slate-300 bg-white hover:border-indigo-400" : i === z.dobra ? "border-emerald-500 bg-emerald-50" : i === wybor ? "border-rose-400 bg-rose-50" : "border-slate-200 opacity-60"}`}>{o}</button>
            ))}
          </div>
          {wybor !== null && <p role="status" className="mt-3 text-sm"><b>{wybor === z.dobra ? "Dobrze! " : "Jeszcze nie. "}</b>{z.dlaczego}</p>}
        </div>
      )}
      <div className="mt-3">
        {koniec ? <button type="button" onClick={() => { setNr(0); setWybor(null); setPunkty(0); }} className={ZWYKLY}>Jeszcze raz</button>
          : <button type="button" disabled={wybor === null} onClick={() => { setNr(nr + 1); setWybor(null); }} className={GLOWNY}>{nr + 1 === ZDANIA.length ? "Zobacz wynik" : "Następne zdanie"}</button>}
      </div>
    </div>
  );
}

/* ---------- Dwie kwoty i dwa procenty ---------- */

const RAZEM = 1000;
const CELE = [{ p: 10, q: 30, x: 600 }, { p: 5, q: 25, x: 300 }, { p: 20, q: 50, x: 800 }];

export function UkladProcenty() {
  const [nr, setNr] = useState(0);
  const [x, setX] = useState(500);
  const { p, q, x: dobre } = CELE[nr];
  const cel = (p * dobre + q * (RAZEM - dobre)) / 100;
  const y = RAZEM - x;
  const teraz = (p * x + q * y) / 100;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Podziel 1000 zł na dwie części</p>
      <p className="mt-1 text-sm text-slate-600">Ania wydała {p}% swojej części, a Bartek {q}% swojej. Razem wydali {pl(cel)} zł. Ile dostało każde z nich?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {CELE.map((_, i) => <button key={i} type="button" aria-pressed={i === nr} onClick={() => { setNr(i); setX(500); }} className={przycisk(i === nr)}>Zagadka {i + 1}</button>)}
      </div>
      <div className={KARTA}>
        <label className="block text-sm font-medium">Część Ani: x = {x} zł
          <input type="range" min={0} max={RAZEM} step={50} value={x} onChange={(e) => setX(Number(e.target.value))} className="mt-1 w-full" />
        </label>
        <div className="mt-2 flex h-10 overflow-hidden rounded-md text-sm font-bold text-white" aria-hidden>
          <div className="flex items-center justify-center overflow-hidden bg-blue-600" style={{ width: `${x / 10}%` }}>{x > 100 && `x = ${x}`}</div>
          <div className="flex items-center justify-center overflow-hidden bg-red-600" style={{ width: `${y / 10}%` }}>{y > 100 && `y = ${y}`}</div>
        </div>
        <p className="mt-3">x + y = {x} + {y} = {RAZEM} ✓</p>
        <p className={teraz === cel ? "font-bold text-emerald-800" : ""}>
          {pl(p / 100)}x + {pl(q / 100)}y = {pl((p * x) / 100)} + {pl((q * y) / 100)} = {pl(teraz)} {teraz === cel ? "✓" : `(ma być ${pl(cel)})`}
        </p>
        <p className="mt-2 text-center font-semibold text-indigo-900" aria-live="polite">
          {teraz === cel ? `Zgadza się! Ania dostała ${x} zł, a Bartek ${y} zł.` : teraz < cel ? "Za mało wydane. Daj więcej osobie, która wydała większy procent." : "Za dużo wydane. Daj więcej osobie, która wydała mniejszy procent."}
        </p>
      </div>
    </div>
  );
}
