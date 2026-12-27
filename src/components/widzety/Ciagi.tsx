"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";
import type { Panel } from "@/lib/typy";

/* Interaktywne elementy działu Ciągi. Kratki i łuki rysuje panel „ciag” (SzkicCiag.tsx), kropki panel „wykres”. */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const GLOWNY = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Liczba po polsku: przecinek i prawdziwy minus. */
const pl = (x: number) => String(Math.round(x * 1000) / 1000 || 0).replace("-", "−").replace(".", ",");
/** Liczba ujemna w nawiasie, gdy stoi po znaku działania. */
const wNaw = (x: number) => (x < 0 ? `(${pl(x)})` : pl(x));
const zeZnakiem = (x: number) => (x < 0 ? pl(x) : `+${pl(x)}`);
const dol = (n: number) => String(n).replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)]);
const potega = (n: number) => String(n).replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]);
const numery = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

function Ramka({ tytul, opis, children }: { tytul: string; opis: string; children: React.ReactNode }) {
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">{tytul}</p>
      <p className="mt-1 text-sm text-slate-600">{opis}</p>
      {children}
    </div>
  );
}

function Suwak({ nazwa, w, min, max, zmien }: { nazwa: string; w: number; min: number; max: number; zmien: (n: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 font-semibold">{nazwa} = {pl(w)}</span>
      <input type="range" min={min} max={max} value={w} onChange={(e) => zmien(Number(e.target.value))} aria-valuetext={`${nazwa} = ${pl(w)}`} className="h-9 min-w-0 flex-1 accent-indigo-600" />
    </label>
  );
}

function Wybor({ opcje, nr, zmien }: { opcje: string[]; nr: number; zmien: (i: number) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {opcje.map((t, i) => <button key={t} type="button" aria-pressed={i === nr} onClick={() => zmien(i)} className={przycisk(i === nr)}>{t}</button>)}
    </div>
  );
}

const Opis = ({ children }: { children: React.ReactNode }) => <div className="mt-2 space-y-1 text-center text-sm text-slate-700" aria-live="polite">{children}</div>;
const Wzor = ({ children }: { children: React.ReactNode }) => <p className="text-lg font-bold text-indigo-900">{children}</p>;

function Rysunek({ alt, panel, children }: { alt: string; panel: Panel; children: React.ReactNode }) {
  return (
    <div className={KARTA}>
      <Szkic szkic={{ alt, panels: [panel] }} />
      <Opis>{children}</Opis>
    </div>
  );
}

/* ---------- Maszynka: numer wchodzi, wyraz wychodzi ---------- */

const WZORY = [
  { wzor: "3n − 1", f: (n: number) => 3 * n - 1, licz: (n: number) => `3 · ${n} − 1` },
  { wzor: "n² − 4n", f: (n: number) => n * n - 4 * n, licz: (n: number) => `${n}² − 4 · ${n}` },
  { wzor: "10 − 2n", f: (n: number) => 10 - 2 * n, licz: (n: number) => `10 − 2 · ${n}` },
  { wzor: "(−1)ⁿ · n", f: (n: number) => (n % 2 ? -n : n), licz: (n: number) => `(−1)${potega(n)} · ${n}` },
];
const ILE = 7;

export function CiagMaszynka() {
  const [nr, setNr] = useState(0);
  const [n, setN] = useState(3);
  const m = WZORY[nr];
  const y = numery(ILE).map(m.f);
  return (
    <Ramka tytul="Maszynka: wrzuć numer i zobacz wyraz" opis="Wybierz wzór i numer n. Numer wpisujesz zamiast każdego n.">
      <Wybor opcje={WZORY.map((q) => q.wzor)} nr={nr} zmien={setNr} />
      <div className="mt-2"><Suwak nazwa="numer n" w={n} min={1} max={ILE} zmien={setN} /></div>
      <Rysunek
        alt={`Kropki ciągu ${m.wzor}. Zaznaczony wyraz numer ${n}: ${pl(m.f(n))}`}
        panel={{ type: "wykres", x: [-1, ILE + 1], y: [Math.min(-1, ...y) - 1, Math.max(1, ...y) + 1], ky: 5, sy: Math.max(...y) > 12 ? 0.5 : 0.7, punkty: numery(ILE).map((k) => ({ x: k, y: m.f(k), color: k === n ? "r" : "h" })) }}
      >
        <Wzor>a{dol(n)} = {m.licz(n)} = {pl(m.f(n))}</Wzor>
        <p>Wyraz numer {n} to {pl(m.f(n))}. Na rysunku to czerwona kropka nad albo pod liczbą {n}.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Łańcuch: następny z poprzedniego ---------- */

const PRZEPISY = [
  { nazwa: "razy 2, minus 1", start: 3, f: (a: number) => 2 * a - 1, licz: (a: number) => `2 · ${wNaw(a)} − 1`, skok: "·2 −1", wzor: "2 · poprzedni − 1" },
  { nazwa: "plus 4", start: -3, f: (a: number) => a + 4, licz: (a: number) => `${pl(a)} + 4`, skok: "+4", wzor: "poprzedni + 4" },
  { nazwa: "podziel przez 2", start: 64, f: (a: number) => a / 2, licz: (a: number) => `${pl(a)} : 2`, skok: ":2", wzor: "poprzedni : 2" },
];
const NAJWIECEJ = 6;

export function CiagLancuch() {
  const [nr, setNr] = useState(0);
  const [ile, setIle] = useState(1);
  const p = PRZEPISY[nr];
  const w = numery(ile - 1).reduce<number[]>((acc) => [...acc, p.f(acc[acc.length - 1])], [p.start]);
  return (
    <Ramka tytul="Łańcuch: każdy wyraz z poprzedniego" opis="Wybierz przepis i dokładaj wyrazy po jednym. Nie da się żadnego przeskoczyć.">
      <Wybor opcje={PRZEPISY.map((q) => q.nazwa)} nr={nr} zmien={(i) => { setNr(i); setIle(1); }} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={GLOWNY} disabled={ile === NAJWIECEJ} onClick={() => setIle(ile + 1)}>Policz następny wyraz</button>
        <button type="button" className={przycisk(false)} onClick={() => setIle(1)}>Od nowa</button>
      </div>
      <Rysunek
        alt={`Wyrazy ciągu: ${w.map(pl).join("; ")}`}
        panel={{ type: "ciag", ciag: { wyrazy: numery(NAJWIECEJ).map((k) => (k <= ile ? pl(w[k - 1]) : "?")), skoki: numery(ile - 1).map(() => p.skok), podpisy: numery(NAJWIECEJ).map((k) => `a${dol(k)}`) }, wyroznione: [ile - 1] }}
      >
        <Wzor>{ile === 1 ? `Start: a₁ = ${pl(p.start)}` : `a${dol(ile)} = ${p.licz(w[ile - 2])} = ${pl(w[ile - 1])}`}</Wzor>
        <p>Przepis: następny = {p.wzor}.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Kroki: rosnący czy malejący ---------- */

const KROKI = [
  { wzor: "2n + 1", f: (n: number) => 2 * n + 1, roznica: "2", wynik: "Każdy krok jest w górę. Ciąg jest rosnący." },
  { wzor: "9 − 3n", f: (n: number) => 9 - 3 * n, roznica: "−3", wynik: "Każdy krok jest w dół. Ciąg jest malejący." },
  { wzor: "n² − n", f: (n: number) => n * n - n, roznica: "2n", wynik: "2n jest zawsze dodatnie, więc każdy krok jest w górę. Ciąg jest rosnący." },
  { wzor: "n² − 6n", f: (n: number) => n * n - 6 * n, roznica: "2n − 5", wynik: "Najpierw kroki w dół, potem w górę. Ciąg nie jest ani rosnący, ani malejący." },
];

export function CiagKroki() {
  const [nr, setNr] = useState(0);
  const [widac, setWidac] = useState(false);
  const c = KROKI[nr];
  const w = numery(6).map(c.f);
  return (
    <Ramka tytul="W górę czy w dół?" opis="Najpierw zgadnij z liczb w kratkach. Potem odkryj kroki: następny minus poprzedni.">
      <Wybor opcje={KROKI.map((q) => q.wzor)} nr={nr} zmien={(i) => { setNr(i); setWidac(false); }} />
      <div className="mt-3"><button type="button" className={GLOWNY} disabled={widac} onClick={() => setWidac(true)}>Pokaż kroki</button></div>
      <Rysunek
        alt={`Sześć początkowych wyrazów ciągu ${c.wzor}: ${w.map(pl).join("; ")}`}
        panel={{ type: "ciag", ciag: { wyrazy: w.map(pl), skoki: numery(5).map((i) => (widac ? zeZnakiem(w[i] - w[i - 1]) : "?")), podpisy: numery(6).map((k) => `a${dol(k)}`) } }}
      >
        <Wzor>następny − poprzedni = {widac ? c.roznica : "?"}</Wzor>
        <p>{widac ? c.wynik : "Rosnący, malejący, czy ani taki, ani taki?"}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Schody: start i kroki ---------- */

/** Słupki od lewej do prawej; każdy to lista kawałków [wysokość, kolor], podpis pod słupkiem i liczba nad nim. */
function Slupki({ alt, slupki, max }: { alt: string; slupki: { kawalki: [number, string][]; dol: string; gora: string }[]; max: number }) {
  const W = 340, H = 220, y0 = 192, x0 = 10;
  const szer = Math.min(48, (W - 2 * x0) / slupki.length);
  const s = (y0 - 24) / max;
  const lewy = (W - szer * slupki.length) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-md" role="img" aria-label={alt}>
      <title>{alt}</title>
      <g fontFamily="system-ui, sans-serif" textAnchor="middle">
        {slupki.map((q, i) => {
          const x = lewy + i * szer;
          const suma = q.kawalki.reduce((a, [h]) => a + h, 0);
          return (
            <g key={i}>
              {q.kawalki.map(([h, k], j) => {
                const pod = q.kawalki.slice(0, j).reduce((a, [g]) => a + g, 0);
                return <rect key={j} x={x + 2} y={y0 - (pod + h) * s} width={szer - 4} height={h * s} fill={k} fillOpacity={0.75} stroke="#ffffff" strokeWidth={1.5} />;
              })}
              <text x={x + szer / 2} y={y0 - suma * s - 6} fontSize={14} fontWeight={700} fill="#1e293b">{q.gora}</text>
              <text x={x + szer / 2} y={y0 + 18} fontSize={14} fill="#475569">{q.dol}</text>
            </g>
          );
        })}
        <line x1={x0} x2={W - x0} y1={y0} y2={y0} stroke="#1e293b" strokeWidth={2} />
      </g>
    </svg>
  );
}

const NIEBIESKI = "#2563eb", POMARANCZOWY = "#f97316";

export function CiagSchody() {
  const [a1, setA1] = useState(3);
  const [r, setR] = useState(2);
  const [n, setN] = useState(5);
  const an = a1 + (n - 1) * r;
  return (
    <Ramka tytul="Schody: start i takie same kroki" opis="Niebieski kawałek to a₁. Każdy pomarańczowy klocek to jeden krok r.">
      <div className="mt-2">
        <Suwak nazwa="start a₁" w={a1} min={1} max={6} zmien={setA1} />
        <Suwak nazwa="krok r" w={r} min={1} max={4} zmien={setR} />
        <Suwak nazwa="numer n" w={n} min={1} max={8} zmien={setN} />
      </div>
      <div className={KARTA}>
        <Slupki
          alt={`Schody: ${numery(n).map((k) => a1 + (k - 1) * r).join(", ")}`}
          max={Math.max(12, an)}
          slupki={numery(n).map((k) => ({ kawalki: [[a1, NIEBIESKI], ...numery(k - 1).map((): [number, string] => [r, POMARANCZOWY])], dol: `a${dol(k)}`, gora: pl(a1 + (k - 1) * r) }))}
        />
        <Opis>
          <Wzor>a{dol(n)} = {a1} + {n - 1} · {r} = {an}</Wzor>
          <p>Ostatni słupek: start i {n - 1} razy krok. Klocków jest o jeden mniej niż numer.</p>
        </Opis>
      </div>
    </Ramka>
  );
}

/* ---------- Suma: schody i odwrócone schody ---------- */

export function CiagSuma() {
  const [a1, setA1] = useState(1);
  const [r, setR] = useState(1);
  const [n, setN] = useState(5);
  const [dwa, setDwa] = useState(false);
  const w = numery(n).map((k) => a1 + (k - 1) * r);
  const an = w[n - 1], razem = a1 + an, suma = (razem * n) / 2;
  return (
    <Ramka tytul="Suma bez dodawania po kolei" opis="Liczba n mówi, ile wyrazów dodajesz. Dołóż na górę te same schody, ale odwrócone. Powstanie prostokąt.">
      <div className="mt-2">
        <Suwak nazwa="start a₁" w={a1} min={1} max={5} zmien={setA1} />
        <Suwak nazwa="krok r" w={r} min={1} max={3} zmien={setR} />
        <Suwak nazwa="liczba n" w={n} min={2} max={8} zmien={setN} />
      </div>
      <button type="button" aria-pressed={dwa} className={`mt-2 ${GLOWNY}`} onClick={() => setDwa(!dwa)}>{dwa ? "Zabierz odwrócone schody" : "Dołóż odwrócone schody"}</button>
      <div className={KARTA}>
        <Slupki
          alt={`Schody ${w.join(", ")}${dwa ? " i takie same odwrócone schody. Razem prostokąt" : ""}`}
          max={razem}
          slupki={w.map((v, i) => ({ kawalki: dwa ? [[v, NIEBIESKI], [razem - v, POMARANCZOWY]] : [[v, NIEBIESKI]], dol: `a${dol(i + 1)}`, gora: pl(dwa ? razem : v) }))}
        />
        <Opis>
          {dwa ? (
            <>
              <p>Każdy słupek ma teraz {a1} + {an} = {razem}. Słupków jest {n}, a prostokąt to dwie takie same sumy.</p>
              <Wzor>S{dol(n)} = ({a1} + {an}) : 2 · {n} = {pl(suma)}</Wzor>
            </>
          ) : (
            <Wzor>{w.join(" + ")} = ?</Wzor>
          )}
        </Opis>
      </div>
    </Ramka>
  );
}

/* ---------- Mnożnik: ciąg geometryczny ---------- */

const ILORAZY = [
  { t: "2", q: 2, slowa: "Każdy następny jest dwa razy większy." },
  { t: "3", q: 3, slowa: "Każdy następny jest trzy razy większy." },
  { t: "½", q: 0.5, slowa: "Każdy następny to połowa poprzedniego. Wyrazy maleją." },
  { t: "−2", q: -2, slowa: "Mnożnik jest ujemny, więc znaki zmieniają się na przemian." },
];
const STARTY = [1, 4, 5, 32];

export function CiagMnoznik() {
  const [s, setS] = useState(2);
  const [k, setK] = useState(0);
  const [n, setN] = useState(4);
  const a1 = STARTY[s], { t, q, slowa } = ILORAZY[k];
  const w = numery(6).map((i) => a1 * q ** (i - 1));
  const podstawa = q < 0 || q === 0.5 ? `(${t})` : t;
  return (
    <Ramka tytul="Zawsze ten sam mnożnik" opis="Wybierz pierwszy wyraz i iloraz q. Potem zmieniaj numer n i licz strzałki.">
      <p className="mt-3 text-sm font-semibold">Pierwszy wyraz a₁:</p>
      <Wybor opcje={STARTY.map(pl)} nr={s} zmien={setS} />
      <p className="mt-3 text-sm font-semibold">Iloraz q:</p>
      <Wybor opcje={ILORAZY.map((i) => i.t)} nr={k} zmien={setK} />
      <div className="mt-2"><Suwak nazwa="numer n" w={n} min={1} max={6} zmien={setN} /></div>
      <Rysunek
        alt={`Ciąg geometryczny, ${n} początkowych wyrazów: ${w.slice(0, n).map(pl).join("; ")}`}
        panel={{ type: "ciag", ciag: { wyrazy: w.slice(0, n).map(pl), skoki: numery(n - 1).map(() => `·${q < 0 ? podstawa : t}`), podpisy: numery(n).map((i) => `a${dol(i)}`) }, wyroznione: [n - 1] }}
      >
        <Wzor>a{dol(n)} = {a1} · {podstawa}{potega(n - 1)} = {pl(w[n - 1])}</Wzor>
        <p>Strzałek jest {n - 1}, więc potęga to {n - 1}. {slowa}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Trzy wyrazy: znajdź środkowy ---------- */

const TROJKI = [
  { nazwa: "arytmetyczny", geo: false, pary: [[3, 17], [-4, 6], [18, 8]] },
  { nazwa: "geometryczny", geo: true, pary: [[4, 9], [2, 18], [3, 27]] },
];

export function CiagTrzy() {
  const [rodzaj, setRodzaj] = useState(0);
  const [nr, setNr] = useState(0);
  const [b, setB] = useState(2);
  const { geo, pary } = TROJKI[rodzaj];
  const [a, c] = pary[nr];
  const lewa = geo ? b * b : 2 * b, prawa = geo ? a * c : a + c;
  const dobrze = lewa === prawa;
  return (
    <Ramka tytul="Znajdź środkowy wyraz" opis="Przesuwaj środkową liczbę, aż obie strony równania będą takie same.">
      <Wybor opcje={TROJKI.map((t) => `ciąg ${t.nazwa}`)} nr={rodzaj} zmien={(i) => { setRodzaj(i); setNr(0); setB(2); }} />
      <Wybor opcje={pary.map(([x, y]) => `${pl(x)}, ?, ${pl(y)}`)} nr={nr} zmien={(i) => { setNr(i); setB(2); }} />
      <div className="mt-2"><Suwak nazwa="środkowy" w={b} min={-15} max={15} zmien={setB} /></div>
      <Rysunek
        alt={`Trzy wyrazy: ${pl(a)}, ${pl(b)}, ${pl(c)}`}
        panel={{ type: "ciag", ciag: { wyrazy: [a, b, c].map(pl), skoki: geo ? [] : [zeZnakiem(b - a), zeZnakiem(c - b)], podpisy: ["lewy", "środkowy", "prawy"] }, wyroznione: [1] }}
      >
        <Wzor>{geo ? `${wNaw(b)}² = ${pl(lewa)}, a ${a} · ${c} = ${prawa}` : `2 · ${wNaw(b)} = ${pl(lewa)}, a ${pl(a)} + ${c} = ${prawa}`}</Wzor>
        <p className={dobrze ? "font-semibold text-green-700" : ""}>
          {dobrze ? `Zgadza się! To jest ciąg ${TROJKI[rodzaj].nazwa}.${geo ? ` Pasuje też ${pl(-b)}, bo kwadrat gubi minus.` : ""}` : lewa < prawa ? "Po lewej jest za mało. Szukaj dalej." : "Po lewej jest za dużo. Szukaj dalej."}
        </p>
      </Rysunek>
    </Ramka>
  );
}
