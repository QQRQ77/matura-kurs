"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";
import type { KrzywaWykresu, Panel } from "@/lib/typy";

/* Interaktywne elementy działu Funkcje. Wszystkie wykresy rysuje panel „wykres” (SzkicWykres.tsx). */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const GLOWNY = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Liczba po polsku: przecinek, prawdziwy minus, najwyżej dwa miejsca po przecinku. */
const pl = (x: number) => String(Math.round(x * 100) / 100 || 0).replace("-", "−").replace(".", ",");
/** Składnik sumy ze znakiem, np. „ + 3” albo „ − 2”; zero znika. */
const plus = (x: number, co = "") => (x === 0 ? "" : ` ${x > 0 ? "+" : "−"} ${co && Math.abs(x) === 1 ? "" : pl(Math.abs(x))}${co}`);
const razy = (a: number, co: string) => (a === 1 ? co : a === -1 ? `−${co}` : `${pl(a)}${co}`);
const wNawiasie = (p: number) => (p === 0 ? "x" : `(x${plus(-p)})`);
const wzorLiniowej = (a: number, b: number) => (a === 0 ? pl(b) : razy(a, "x") + plus(b));
const wzorKanoniczny = (a: number, p: number, q: number) => `${razy(a, wNawiasie(p))}²${plus(q)}`;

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

function Wykres({ alt, panel, children }: { alt: string; panel: Omit<Panel, "type">; children?: React.ReactNode }) {
  return (
    <div className={KARTA}>
      <Szkic szkic={{ alt, panels: [{ type: "wykres", ...panel }] }} />
      <div className="mt-2 text-center text-sm text-slate-700" aria-live="polite">{children}</div>
    </div>
  );
}
const Wzor = ({ children }: { children: React.ReactNode }) => <p className="text-lg font-bold text-indigo-900">{children}</p>;
const prosta = (a: number, b: number, reszta: Partial<KrzywaWykresu> = {}): KrzywaWykresu => ({ fn: "kwadratowa", a: 0, b: a, c: b, ...reszta });

/* ---------- Maszynka: x wchodzi, f(x) wychodzi ---------- */

const MASZYNKI = [
  { nazwa: "2x − 1", f: (x: number) => 2 * x - 1, opis: (x: string) => `2 · ${x} − 1`, k: prosta(2, -1) },
  { nazwa: "x² − 2", f: (x: number) => x * x - 2, opis: (x: string) => `${x}² − 2`, k: { fn: "kwadratowa", a: 1, b: 0, c: -2 } as KrzywaWykresu },
  { nazwa: "−x + 3", f: (x: number) => -x + 3, opis: (x: string) => `−${x} + 3`, k: prosta(-1, 3) },
];

export function Maszynka() {
  const [nr, setNr] = useState(0);
  const [x, setX] = useState(2);
  const m = MASZYNKI[nr], y = m.f(x);
  const wpis = x < 0 ? `(${pl(x)})` : pl(x);
  const widac = Math.abs(y) <= 7;
  return (
    <Ramka tytul="Maszynka: wrzuć liczbę i zobacz, co wypadnie" opis="Wybierz przepis i liczbę x. Każda para (x, wynik) to jeden punkt wykresu.">
      <div className="mt-3 flex flex-wrap gap-2">
        {MASZYNKI.map((q, i) => <button key={q.nazwa} type="button" aria-pressed={i === nr} onClick={() => setNr(i)} className={przycisk(i === nr)}>f(x) = {q.nazwa}</button>)}
      </div>
      <div className="mt-2"><Suwak nazwa="x" w={x} min={-3} max={4} zmien={setX} /></div>
      <Wykres alt={`Wykres funkcji ${m.nazwa} i punkt (${pl(x)}, ${pl(y)})`} panel={{ x: [-4, 5], y: [-7, 7], krzywe: [m.k], punkty: widac ? [{ x, y, label: `(${pl(x)}, ${pl(y)})`, poz: x > 1 ? "l" : "p" }] : [] }}>
        <Wzor>f({pl(x)}) = {m.opis(wpis)} = {pl(y)}</Wzor>
        {!widac && <p>Ten punkt leży już poza rysunkiem.</p>}
      </Wykres>
    </Ramka>
  );
}

/* ---------- Spacer po wykresie ---------- */

const WEZLY = [[-5, -2], [-4, 0], [-2, 3], [0, 1], [2, -2], [3, 0], [5, 4]];
const odcinki = WEZLY.slice(1).map((q, i) => ({ od: WEZLY[i], do: q }));
const wartoscLamanej = (x: number) => {
  const o = odcinki.find((q) => x >= q.od[0] && x <= q.do[0]) ?? odcinki[0];
  return o.od[1] + ((o.do[1] - o.od[1]) * (x - o.od[0])) / (o.do[0] - o.od[0]);
};

export function SpacerPoWykresie() {
  const [x, setX] = useState(-5);
  const y = wartoscLamanej(x);
  const naKoncu = x === 5;
  const o = odcinki.find((q) => x >= q.od[0] && x < q.do[0]);
  const szczyt = x === -2 ? "Jesteś na szczycie. Tu linia zmienia kierunek." : x === 2 ? "Jesteś w dołku. Tu linia zmienia kierunek." : null;
  return (
    <Ramka tytul="Spacer po wykresie" opis="Przesuwaj x od lewej do prawej. Patrz na wysokość i na to, czy idziesz pod górę.">
      <div className="mt-2"><Suwak nazwa="x" w={x} min={-5} max={5} krok={0.5} zmien={setX} /></div>
      <Wykres alt={`Łamana i punkt o x równym ${pl(x)} na wysokości ${pl(y)}`} panel={{ x: [-6, 6], y: [-3, 5], krzywe: [{ pts: WEZLY }], punkty: [{ x, y }], linie: [{ x, od: Math.min(0, y), do: Math.max(0, y), color: "r" }] }}>
        <Wzor>f({pl(x)}) = {pl(y)}</Wzor>
        <p>{y > 0 ? "Wykres jest nad osią x: wartość dodatnia." : y < 0 ? "Wykres jest pod osią x: wartość ujemna." : "Wykres jest na osi x: to miejsce zerowe!"}</p>
        <p>{szczyt ?? (naKoncu ? "To prawy koniec wykresu." : o && o.do[1] > o.od[1] ? "Idziesz pod górę: funkcja rośnie." : "Idziesz w dół: funkcja maleje.")}</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Pozioma kreska: gdzie f(x) > m ---------- */

export function PoziomaKreska() {
  const [m, setM] = useState(0);
  const [nad, setNad] = useState(true);
  const przec = odcinki.flatMap(({ od, do: d }) => ((od[1] - m) * (d[1] - m) < 0 ? [od[0] + ((m - od[1]) * (d[0] - od[0])) / (d[1] - od[1])] : []));
  const wezly = WEZLY.filter((q) => q[1] === m).map((q) => q[0]);
  const punkty = [...przec, ...wezly].sort((a, b) => a - b);
  const granice = [...new Set([-5, ...punkty, 5])].sort((a, b) => a - b);
  const pasma = granice.slice(1).map((g, i) => ({ od: granice[i], do: g })).filter((q) => (wartoscLamanej((q.od + q.do) / 2) > m) === nad);
  const naw = (v: number, lewy: boolean) => (wartoscLamanej(v) === m || punkty.includes(v) ? (lewy ? "(" : ")") : lewy ? "[" : "]");
  /** Dokładny zapis miejsca przecięcia: ułamek zwykły zamiast zaokrąglenia. */
  const dokl = (v: number) => {
    const mian = [1, 2, 3, 4, 5].find((n) => Math.abs(v * n - Math.round(v * n)) < 1e-9);
    return mian && mian > 1 ? `${pl(Math.round(v * mian))}/${mian}` : pl(v);
  };
  const zapis = pasma.map((q) => `${naw(q.od, true)}${dokl(q.od)}; ${dokl(q.do)}${naw(q.do, false)}`).join(" ∪ ");
  return (
    <Ramka tytul="Pozioma kreska" opis="Ustaw kreskę na wysokości m. Zaznaczony kawałek osi x to odpowiedź.">
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={nad} onClick={() => setNad(true)} className={przycisk(nad)}>f(x) &gt; m (nad kreską)</button>
        <button type="button" aria-pressed={!nad} onClick={() => setNad(false)} className={przycisk(!nad)}>f(x) &lt; m (pod kreską)</button>
      </div>
      <div className="mt-2"><Suwak nazwa="m" w={m} min={-2} max={3} zmien={setM} /></div>
      <Wykres alt={`Łamana i pozioma prosta na wysokości ${pl(m)}`} panel={{ x: [-6, 6], y: [-3, 5], krzywe: [{ pts: WEZLY }], pasma, linie: [{ y: m, color: "r", label: `y = ${pl(m)}` }], punkty: punkty.map((x) => ({ x, y: m, pusty: true })) }}>
        <Wzor>f(x) {nad ? ">" : "<"} {pl(m)} dla x z: {zapis || "nigdzie"}</Wzor>
        <p>Równanie f(x) = {pl(m)}: tyle rozwiązań, ile punktów na kresce, czyli {punkty.length}.</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Przesuwanie wykresu ---------- */

const KSZTALTY: { nazwa: string; f: (p: number, q: number, kolor?: string, dash?: boolean) => KrzywaWykresu }[] = [
  { nazwa: "łamana", f: (p, q, color, dash) => ({ pts: [[-2, 0], [-1, 2], [1, -1], [2, 1]].map(([a, b]) => [a + p, b + q]), color, dash }) },
  { nazwa: "parabola", f: (p, q, color, dash) => ({ fn: "kwadratowa", a: 1, b: -2 * p, c: p * p + q, color, dash }) },
];

export function PrzesuwanieWykresu() {
  const [nr, setNr] = useState(0);
  const [p, setP] = useState(3);
  const [q, setQ] = useState(0);
  const slowa = [p && `o ${pl(Math.abs(p))} w ${p > 0 ? "prawo" : "lewo"}`, q && `o ${pl(Math.abs(q))} w ${q > 0 ? "górę" : "dół"}`].filter(Boolean).join(" i ");
  return (
    <Ramka tytul="Przesuń wykres" opis="Szary wykres to f. Niebieski to wykres po przesunięciu. Patrz, co się zmienia we wzorze.">
      <div className="mt-3 flex flex-wrap gap-2">
        {KSZTALTY.map((k, i) => <button key={k.nazwa} type="button" aria-pressed={i === nr} onClick={() => setNr(i)} className={przycisk(i === nr)}>{k.nazwa}</button>)}
      </div>
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        <Suwak nazwa="w poziomie" w={p} min={-4} max={4} zmien={setP} />
        <Suwak nazwa="w pionie" w={q} min={-4} max={4} zmien={setQ} />
      </div>
      <Wykres alt={`Wykres funkcji f i wykres przesunięty ${slowa || "o zero"}`} panel={{ x: [-7, 7], y: [-6, 7], krzywe: [KSZTALTY[nr].f(0, 0, "m", true), KSZTALTY[nr].f(p, q)] }}>
        <Wzor>g(x) = f({p === 0 ? "x" : `x${plus(-p)}`}){plus(q)}</Wzor>
        <p>{slowa ? `Przesunięcie ${slowa}.` : "Wykres stoi w miejscu."}{p !== 0 && " W nawiasie znak jest na odwrót."}</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Prosta y = ax + b ---------- */

export function ProstaAB() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const zero = a === 0 ? null : -b / a;
  return (
    <Ramka tytul="Pokręć liczbami a i b" opis="a przechyla prostą, b podnosi ją i opuszcza.">
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        <Suwak nazwa="a" w={a} min={-3} max={3} krok={0.5} zmien={setA} />
        <Suwak nazwa="b" w={b} min={-4} max={4} zmien={setB} />
      </div>
      <Wykres alt={`Prosta y = ${wzorLiniowej(a, b)}`} panel={{ x: [-6, 6], y: [-6, 6], krzywe: [prosta(a, b)], punkty: [{ x: 0, y: b, label: `b = ${pl(b)}`, color: "l", poz: "p" }, ...(zero !== null && Math.abs(zero) <= 6 && b !== 0 ? [{ x: zero, y: 0 }] : [])], linie: a ? [{ y: b, od: 0, do: 1, color: "kat" }, { x: 1, od: Math.min(b, b + a), do: Math.max(b, b + a), color: "kat" }] : [] }}>
        <Wzor>f(x) = {wzorLiniowej(a, b)}</Wzor>
        <p>{a > 0 ? `Rosnąca: krok w prawo to ${pl(a)} w górę.` : a < 0 ? `Malejąca: krok w prawo to ${pl(-a)} w dół.` : "Stała: prosta jest pozioma."}</p>
        <p>{zero !== null ? `Miejsce zerowe: x = ${pl(zero)}` : b === 0 ? "Wartość jest zawsze równa 0." : "Nie ma miejsc zerowych."}</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Prosta przez dwa punkty ---------- */

export function DwaPunkty() {
  const [d, setD] = useState([-2, -1, 2, 3]);
  const [x1, y1, x2, y2] = d;
  const ustaw = (i: number) => (n: number) => setD(d.map((q, j) => (i === j ? n : q)));
  const a = (y2 - y1) / (x2 - x1), b = y1 - a * x1;
  const pion = x1 === x2;
  return (
    <Ramka tytul="Prosta przez dwa punkty" opis="Ustaw punkty A i B. Policz schodek: ile w górę i ile w prawo.">
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        {["x A", "y A", "x B", "y B"].map((n, i) => <Suwak key={n} nazwa={n} w={d[i]} min={-5} max={5} zmien={ustaw(i)} />)}
      </div>
      <Wykres alt={`Punkty A (${pl(x1)}, ${pl(y1)}) i B (${pl(x2)}, ${pl(y2)})`} panel={{ x: [-6, 6], y: [-6, 6], krzywe: pion ? [] : [prosta(a, b)], punkty: [{ x: x1, y: y1, label: "A" }, { x: x2, y: y2, label: "B" }], linie: pion ? [] : [{ y: y1, od: Math.min(x1, x2), do: Math.max(x1, x2), color: "l" }, { x: x2, od: Math.min(y1, y2), do: Math.max(y1, y2), color: "kat" }] }}>
        {pion ? <p>Punkty leżą jeden nad drugim. Pionowa kreska nie jest wykresem funkcji.</p> : (
          <>
            <p>a = (w górę) : (w prawo) = {pl(y2 - y1)} : {x2 - x1 < 0 ? `(${pl(x2 - x1)})` : pl(x2 - x1)} = {pl(a)}</p>
            <Wzor>f(x) = {wzorLiniowej(a, b)}</Wzor>
            {(!Number.isInteger(a * 100) || !Number.isInteger(b * 100)) && <p>Wynik jest zaokrąglony.</p>}
          </>
        )}
      </Wykres>
    </Ramka>
  );
}

/* ---------- Parabola: wierzchołek i ramiona ---------- */

export function ParabolaWierzcholek() {
  const [a, setA] = useState(1);
  const [p, setP] = useState(2);
  const [q, setQ] = useState(-1);
  return (
    <Ramka tytul="Złap parabolę za wierzchołek" opis="p przesuwa w bok, q w górę i w dół, a otwiera ramiona.">
      <div className="mt-2 flex flex-wrap gap-2">
        {[-2, -1, -0.5, 0.5, 1, 2].map((n) => <button key={n} type="button" aria-pressed={n === a} onClick={() => setA(n)} className={przycisk(n === a)}>a = {pl(n)}</button>)}
      </div>
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        <Suwak nazwa="p" w={p} min={-4} max={4} zmien={setP} />
        <Suwak nazwa="q" w={q} min={-4} max={4} zmien={setQ} />
      </div>
      <Wykres alt={`Parabola o wierzchołku (${pl(p)}, ${pl(q)})`} panel={{ x: [-6, 6], y: [-6, 6], krzywe: [{ fn: "kwadratowa", a, b: -2 * a * p, c: a * p * p + q }], punkty: [{ x: p, y: q, label: "W", poz: a > 0 ? "d" : "g" }], linie: [{ x: p }] }}>
        <Wzor>f(x) = {wzorKanoniczny(a, p, q)}</Wzor>
        <p>Wierzchołek: ({pl(p)}, {pl(q)}). Ramiona w {a > 0 ? "górę" : "dół"}. Oś symetrii: x = {pl(p)}.</p>
        <p>Zbiór wartości: {a > 0 ? `[${pl(q)}; +∞)` : `(−∞; ${pl(q)}]`}</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Parabola: delta i miejsca zerowe ---------- */

export function ParabolaDelta() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const delta = b * b - 4 * a * c;
  const p = -b / (2 * a), q = -delta / (4 * a);
  const s = Math.sqrt(Math.max(0, delta));
  const zera = delta > 0 ? [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((x, y) => x - y) : delta === 0 ? [p] : [];
  return (
    <Ramka tytul="Co mówi delta?" opis="Zmieniaj a, b i c. Zobacz, kiedy parabola dotyka osi x.">
      <div className="mt-2 flex flex-wrap gap-2">
        {[-1, 1, 2].map((n) => <button key={n} type="button" aria-pressed={n === a} onClick={() => setA(n)} className={przycisk(n === a)}>a = {pl(n)}</button>)}
      </div>
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        <Suwak nazwa="b" w={b} min={-6} max={6} zmien={setB} />
        <Suwak nazwa="c" w={c} min={-5} max={5} zmien={setC} />
      </div>
      <Wykres alt={`Parabola, delta równa ${pl(delta)}`} panel={{ x: [-7, 7], y: [-8, 8], krzywe: [{ fn: "kwadratowa", a, b, c }], punkty: [...zera.filter((x) => Math.abs(x) <= 7).map((x) => ({ x, y: 0 })), { x: 0, y: c, color: "l" }] }}>
        <Wzor>f(x) = {razy(a, "x²")}{plus(b, "x")}{plus(c)}</Wzor>
        <p>Δ = {b < 0 ? `(${pl(b)})` : pl(b)}² − 4 · {a < 0 ? `(${pl(a)})` : pl(a)} · {c < 0 ? `(${pl(c)})` : pl(c)} = <b>{pl(delta)}</b></p>
        <p>{delta > 0 ? `Delta dodatnia: dwa miejsca zerowe, ${pl(zera[0])} i ${pl(zera[1])}` : delta === 0 ? `Delta zero: jedno miejsce zerowe, ${pl(p)}` : "Delta ujemna: parabola nie dotyka osi x."}</p>
        <p>Wierzchołek: ({pl(p)}, {pl(q)}){[...zera, p, q].some((v) => !Number.isInteger(v * 100)) && " (liczby zaokrąglone)"}</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Największa i najmniejsza wartość na przedziale ---------- */

export function ParabolaPrzedzial() {
  const [m, setM] = useState(0);
  const [n, setN] = useState(3);
  const [dol, setDol] = useState(false);
  const f = (x: number) => (dol ? -(x - 1) * (x - 1) + 4 : (x - 1) * (x - 1) - 3);
  const srodek = m <= 1 && 1 <= n;
  const kand = [m, n, ...(srodek ? [1] : [])].map((x) => ({ x, y: f(x) }));
  const max = Math.max(...kand.map((q) => q.y)), min = Math.min(...kand.map((q) => q.y));
  return (
    <Ramka tytul="Najwyżej i najniżej w przedziale" opis="Liczy się tylko kawałek paraboli między końcami przedziału.">
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!dol} onClick={() => setDol(false)} className={przycisk(!dol)}>ramiona w górę</button>
        <button type="button" aria-pressed={dol} onClick={() => setDol(true)} className={przycisk(dol)}>ramiona w dół</button>
      </div>
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        <Suwak nazwa="od" w={m} min={-2} max={3} zmien={(v) => { setM(v); if (n <= v) setN(v + 1); }} />
        <Suwak nazwa="do" w={n} min={-1} max={4} zmien={(v) => { setN(v); if (m >= v) setM(v - 1); }} />
      </div>
      <Wykres alt={`Parabola i jej kawałek od ${pl(m)} do ${pl(n)}`} panel={{ x: [-4, 6], y: [-6, 7], krzywe: [{ fn: "kwadratowa", a: dol ? -1 : 1, b: dol ? 2 : -2, c: dol ? 3 : -2, color: "m", dash: true }, { fn: "kwadratowa", a: dol ? -1 : 1, b: dol ? 2 : -2, c: dol ? 3 : -2, od: m, do: n }], pasma: [{ od: m, do: n }], punkty: kand.map((q) => ({ ...q, color: q.y === max ? "l" : q.y === min ? "r" : "m" })) }}>
        <Wzor>f(x) = {wzorKanoniczny(dol ? -1 : 1, 1, dol ? 4 : -3)}, x z [{pl(m)}; {pl(n)}]</Wzor>
        <p>f({pl(m)}) = {pl(f(m))}, f({pl(n)}) = {pl(f(n))}{srodek && m !== 1 && n !== 1 ? `, wierzchołek: f(1) = ${pl(f(1))}` : ""}</p>
        <p>Największa: <b>{pl(max)}</b>. Najmniejsza: <b>{pl(min)}</b>. {srodek ? "" : "Wierzchołek leży poza przedziałem, więc się nie liczy."}</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Funkcja wykładnicza ---------- */

export function Wykladnicza() {
  const [a, setA] = useState(2);
  const [x, setX] = useState(1);
  const y = a ** x;
  const nazwa = a === 0.5 ? "½" : pl(a);
  return (
    <Ramka tytul="Potęga jako wykres" opis="Wybierz podstawę a i chodź po wykresie suwakiem x.">
      <div className="mt-3 flex flex-wrap gap-2">
        {[0.5, 1.5, 2, 3].map((n) => <button key={n} type="button" aria-pressed={n === a} onClick={() => setA(n)} className={przycisk(n === a)}>a = {n === 0.5 ? "½" : pl(n)}</button>)}
      </div>
      <div className="mt-2"><Suwak nazwa="x" w={x} min={-3} max={3} zmien={setX} /></div>
      <Wykres alt={`Wykres potęgi o podstawie ${nazwa}`} panel={{ x: [-5, 5], y: [-1, 9], krzywe: [{ fn: "wykladnicza", a, b: 1, c: 0 }], punkty: [{ x: 0, y: 1, color: "l" }, ...(y <= 9 ? [{ x, y }] : [])] }}>
        <Wzor>{nazwa}<sup>{pl(x)}</sup> {Number.isInteger(y * 100) ? "=" : "≈"} {pl(y)}</Wzor>
        <p>{a > 1 ? `Każdy krok w prawo mnoży wysokość przez ${nazwa}. Funkcja rośnie.` : "Każdy krok w prawo zostawia połowę wysokości. Funkcja maleje."}</p>
        <p>Zawsze przechodzi przez (0, 1) i nigdy nie dotyka osi x.</p>
      </Wykres>
    </Ramka>
  );
}

/* ---------- Proporcjonalność odwrotna: pizza dla kilku osób ---------- */

export function PodzialPizzy() {
  const [n, setN] = useState(3);
  const wszystkie = 12;
  return (
    <Ramka tytul="12 kawałków pizzy" opis="Im więcej osób, tym mniej dla każdej. Iloczyn się nie zmienia.">
      <div className="mt-2 flex items-center gap-3">
        <button type="button" disabled={n <= 1} onClick={() => setN(n - 1)} className={GLOWNY} aria-label="Jedna osoba mniej">−</button>
        <span className="min-w-20 text-center font-bold" aria-live="polite">osoby: {n}</span>
        <button type="button" disabled={n >= 12} onClick={() => setN(n + 1)} className={GLOWNY} aria-label="Jedna osoba więcej">+</button>
      </div>
      <Wykres alt={`Hiperbola i punkt (${n}, ${pl(wszystkie / n)})`} panel={{ x: [0, 13], y: [0, 13], kx: 2, ky: 2, osX: "osoby", osY: "kawałki", krzywe: [{ fn: "odwrotna", a: wszystkie }], punkty: [{ x: n, y: wszystkie / n }] }}>
        <Wzor>12 : {n} {Number.isInteger((wszystkie / n) * 100) ? "=" : "≈"} {pl(wszystkie / n)}</Wzor>
        <p>osoby · kawałki na osobę = 12, zawsze</p>
      </Wykres>
    </Ramka>
  );
}
