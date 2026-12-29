"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";

/* Interaktywne elementy działu Optymalizacja. Uczeń zmienia x, widzi rysunek i zostawia ślady na wykresie.
   Dopiero potem odsłania całą parabolę i sprawdza, gdzie jest szczyt albo dołek. */

const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Liczba po polsku: przecinek i najwyżej dwa miejsca po przecinku. */
const pl = (x: number) => String(Math.round(x * 100) / 100 || 0).replace("-", "−").replace(".", ",");
/** Liczba z odmienionym słowem: 1 osoba, 2 osoby, 5 osób. */
const ile = (n: number, [jeden, dwa, piec]: string[]) =>
  `${n} ${n === 1 ? jeden : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? dwa : piec}`;
const OSOBY = ["osoba", "osoby", "osób"], POKOJE = ["pokój", "pokoje", "pokoi"];
const C = "#dc2626", N = "#2563eb", Z = "#16a34a", K = "#1e293b", P = "#ea580c", M = "#64748b";

type Wariant = {
  nazwa: string;
  opis: string;
  /** Co oznacza x, np. „cena”. */
  co: string;
  min: number;
  max: number;
  krok: number;
  start: number;
  /** Funkcja ax² + bx + c. */
  kf: [number, number, number];
  y: [number, number];
  kx: number;
  ky: number;
  xMax: number;
  osY: string;
  jedn: string;
  /** Szukamy najmniejszej wartości zamiast największej. */
  dolek?: boolean;
  /** Mnożnik do wypisania wyniku, np. π przy walcu. */
  po?: string;
  limit?: { max: number; opis: string };
  rachunek: (x: number) => string;
  rysunek: (x: number) => React.ReactNode;
  brawo: string;
};

function Badacz({ tytul, warianty }: { tytul: string; warianty: Wariant[] }) {
  const [nr, setNr] = useState(0);
  const [x, setX] = useState(warianty[0].start);
  const [byly, setByly] = useState<number[]>([warianty[0].start]);
  const [cala, setCala] = useState(false);
  const [limit, setLimit] = useState(false);
  const w = warianty[nr];
  const litera = w.co.slice(-1);
  const [a, b, c] = w.kf;
  const f = (t: number) => a * t * t + b * t + c;
  const max = limit && w.limit ? w.limit.max : w.max;
  const lepszy = (s: number, t: number) => (w.dolek ? f(s) < f(t) : f(s) > f(t));
  const rekord = byly.reduce((n, t) => (lepszy(t, n) ? t : n), byly[0]);
  let cel = w.min;
  for (let t = w.min; t <= max + 1e-9; t += w.krok) if (lepszy(t, cel)) cel = t;
  const trafiony = Math.abs(f(x) - f(cel)) < 1e-9;

  const wyczysc = (n: number) => { setX(n); setByly([n]); setCala(false); };
  const wybierz = (i: number) => { setNr(i); setLimit(false); wyczysc(warianty[i].start); };
  const zmien = (n: number) => { setX(n); setByly((s) => (s.includes(n) ? s : [...s, n])); };

  const j = 232 / w.xMax;
  const slowo = w.dolek ? "najmniej" : "najwięcej";
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">{tytul}</p>
      {warianty.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {warianty.map((q, i) => <button key={q.nazwa} type="button" aria-pressed={i === nr} onClick={() => wybierz(i)} className={przycisk(i === nr)}>{q.nazwa}</button>)}
        </div>
      )}
      <p className="mt-2 text-sm text-slate-600">{w.opis}</p>
      <label className="mt-2 flex items-center gap-3 text-sm">
        <span className="w-28 shrink-0 font-semibold">{w.co} = {pl(x)}</span>
        <input type="range" min={w.min} max={max} step={w.krok} value={x} onChange={(e) => zmien(Number(e.target.value))} aria-valuetext={`${w.co} = ${pl(x)}`} className="h-9 min-w-0 flex-1 accent-indigo-600" />
      </label>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-white p-3 shadow-sm">{w.rysunek(x)}</div>
        <div className="rounded-lg bg-white p-3 shadow-sm">
          <Szkic
            szkic={{
              alt: `Wykres: dla ${litera} równego ${pl(x)} wartość ${pl(f(x))}`,
              panels: [{
                type: "wykres", x: [0, w.xMax], y: w.y, kx: w.kx, ky: w.ky, j, sy: 150 / ((w.y[1] - w.y[0]) * j), osX: litera, osY: w.osY,
                krzywe: cala ? [{ fn: "kwadratowa", a, b, c, od: w.min, do: max, konce: "--" }] : [],
                punkty: [...byly.filter((t) => t !== x && t <= max).map((t) => ({ x: t, y: f(t), color: "l" as const })), { x, y: f(x), color: "r" as const }],
              }],
            }}
          />
        </div>
      </div>
      <div className="mt-3 text-center text-sm text-slate-700" aria-live="polite">
        <p className="text-lg font-bold text-indigo-900">{w.rachunek(x)}</p>
        {trafiony
          ? <p className="font-semibold text-green-700">Tu jest {slowo}! {limit ? "Do szczytu nie wolno dojść, więc bierzesz ostatnią dozwoloną liczbę." : w.brawo}</p>
          : <p>Twój najlepszy wynik: {pl(f(rekord))}{w.po} {w.jedn}, dla {litera} = {pl(rekord)}. Szukaj dalej.</p>}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button type="button" aria-pressed={cala} onClick={() => setCala(!cala)} className={przycisk(cala)}>{cala ? "Ukryj parabolę" : "Pokaż całą parabolę"}</button>
        {w.limit && <button type="button" aria-pressed={limit} onClick={() => { setLimit(!limit); wyczysc(w.start); }} className={przycisk(limit)}>{w.limit.opis}</button>}
        <button type="button" onClick={() => wyczysc(w.start)} className={przycisk(false)}>Od nowa</button>
      </div>
    </div>
  );
}

const Rys = ({ alt, children, h = 176 }: { alt: string; children: React.ReactNode; h?: number }) => (
  <svg viewBox={`0 0 280 ${h}`} role="img" aria-label={alt} className="mx-auto block w-full max-w-xs" fontFamily="system-ui, sans-serif" fontSize={14} fontWeight={700} textAnchor="middle">{children}</svg>
);
const Odc = ({ p, k, dash }: { p: [number, number, number, number]; k: string; dash?: boolean }) => <line x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} stroke={k} strokeWidth={4} strokeLinecap="round" strokeDasharray={dash ? "2 8" : undefined} />;

/* ---------- Szczyt paraboli: stoisko z lemoniadą ---------- */

/** Prostokąt „cena razy liczba”: jego pole to pieniądze w kasie. */
function Iloczyn({ wys, sze, maxW, maxS, opisW, opisS }: { wys: number; sze: number; maxW: number; maxS: number; opisW: string; opisS: string }) {
  const h = (wys / maxW) * 120, s = (sze / maxS) * 190;
  return (
    <Rys alt={`Prostokąt: ${opisW} razy ${opisS}`}>
      <rect x={60} y={140 - h} width={s} height={h} fill="#dcfce7" stroke={Z} strokeWidth={2.5} />
      <text x={52} y={144 - h / 2} textAnchor="end" fill={C}>{opisW}</text>
      <text x={60 + Math.max(s / 2, 34)} y={162} fill={N}>{opisS}</text>
      {s > 60 && h > 24 && <text x={60 + s / 2} y={145 - h / 2} fill={Z}>do kasy</text>}
    </Rys>
  );
}

export function OptSzczyt() {
  return (
    <Badacz
      tytul="Jaka cena lemoniady jest najlepsza?"
      warianty={[{
        nazwa: "lemoniada", opis: "Przy cenie x zł kupi 12 − x osób. Przesuwaj cenę i szukaj największej ilości pieniędzy. Zielone kropki to Twoje próby.",
        co: "cena x", min: 0, max: 12, krok: 1, start: 1, kf: [-1, 12, 0], y: [0, 44], kx: 2, ky: 10, xMax: 13, osY: "zł w kasie", jedn: "zł",
        limit: { max: 4, opis: "Cena najwyżej 4 zł" },
        rachunek: (x) => `${pl(x)} zł · ${ile(12 - x, OSOBY)} = ${pl(x * (12 - x))} zł`,
        rysunek: (x) => <Iloczyn wys={x} sze={12 - x} maxW={12} maxS={12} opisW={`${x} zł`} opisS={ile(12 - x, OSOBY)} />,
        brawo: "To środek między 0 i 12.",
      }]}
    />
  );
}

/* ---------- Ogrodzenie ---------- */

function Ogrod({ x, y, ile, sciana, skala }: { x: number; y: number; ile: number; sciana?: boolean; skala: number }) {
  // przy ścianie bok y leży poziomo, w pozostałych układach poziomo leży x
  const s = (sciana ? y : x) * skala, h = (sciana ? x : y) * skala, X = 140 - (s * ile) / 2, Y = 84 - h / 2;
  const kp = sciana ? C : N, kh = sciana ? N : C;
  return (
    <Rys alt={`Ogrodzenie: x równe ${pl(x)}, y równe ${pl(y)}`}>
      <rect x={X} y={Y} width={s * ile} height={h} fill="#dcfce7" />
      <Odc p={[X, Y + h, X + s * ile, Y + h]} k={kp} />
      <Odc p={[X, Y, X + s * ile, Y]} k={sciana ? M : kp} />
      {Array.from({ length: ile + 1 }, (_, i) => <Odc key={i} p={[X + s * i, Y, X + s * i, Y + h]} k={kh} />)}
      {sciana && <text x={140} y={Y - 8} fill={M}>ściana</text>}
      <text x={X + s / 2} y={Y + h + 19} fill={kp}>{pl(sciana ? y : x)}</text>
      <text x={X - 8} y={Y + h / 2 + 5} textAnchor="end" fill={kh}>{pl(sciana ? x : y)}</text>
    </Rys>
  );
}

export function OptOgrodek() {
  return (
    <Badacz
      tytul="Zbuduj największy ogródek"
      warianty={[
        { nazwa: "Dookoła", opis: "Masz 40 m siatki na cztery boki. Drugi bok to y = 20 − x.", co: "bok x", min: 1, max: 19, krok: 1, start: 2, kf: [-1, 20, 0], y: [0, 120], kx: 5, ky: 20, xMax: 21, osY: "pole (m²)", jedn: "m²", rachunek: (x) => `${x} · ${20 - x} = ${x * (20 - x)} m²`, rysunek: (x) => <Ogrod x={x} y={20 - x} ile={1} skala={7} />, brawo: "Wyszedł kwadrat 10 na 10." },
        { nazwa: "Przy ścianie", opis: "Masz 40 m siatki na trzy boki. Bok przy ścianie to y = 40 − 2x.", co: "bok x", min: 1, max: 19, krok: 1, start: 2, kf: [-2, 40, 0], y: [0, 240], kx: 5, ky: 50, xMax: 21, osY: "pole (m²)", jedn: "m²", rachunek: (x) => `${x} · ${40 - 2 * x} = ${x * (40 - 2 * x)} m²`, rysunek: (x) => <Ogrod x={x} y={40 - 2 * x} ile={1} sciana skala={5.4} />, brawo: "Bok przy ścianie jest dwa razy dłuższy." },
        { nazwa: "Dwa wybiegi", opis: "Masz 48 m siatki. Dwa wybiegi mają wspólną ścianę: 4x + 3y = 48.", co: "bok x", min: 1.5, max: 10.5, krok: 1.5, start: 1.5, kf: [-8 / 3, 32, 0], y: [0, 120], kx: 2, ky: 20, xMax: 13, osY: "pole (m²)", jedn: "m²", rachunek: (x) => `2 · ${pl(x)} · ${pl(16 - (4 * x) / 3)} = ${pl(2 * x * (16 - (4 * x) / 3))} m²`, rysunek: (x) => <Ogrod x={x} y={16 - (4 * x) / 3} ile={2} skala={8.6} />, brawo: "Każdy wybieg ma 6 m na 8 m." },
      ]}
    />
  );
}

/* ---------- Cena i liczba klientów ---------- */

export function OptCena() {
  return (
    <Badacz
      tytul="Zmieniaj cenę i patrz na kasę"
      warianty={[
        { nazwa: "Obniżki w kinie", opis: "Bilet za 20 zł, 100 osób. Każda obniżka o 1 zł to 10 osób więcej. x to liczba obniżek.", co: "obniżek x", min: 0, max: 20, krok: 1, start: 0, kf: [-10, 100, 2000], y: [0, 2600], kx: 5, ky: 500, xMax: 21, osY: "zł", jedn: "zł", rachunek: (x) => `${20 - x} zł · ${100 + 10 * x} osób = ${(20 - x) * (100 + 10 * x)} zł`, rysunek: (x) => <Iloczyn wys={20 - x} sze={100 + 10 * x} maxW={20} maxS={300} opisW={`${20 - x} zł`} opisS={`${100 + 10 * x} osób`} />, brawo: "Najlepsza cena to 20 − 5 = 15 zł." },
        { nazwa: "Podwyżki w pensjonacie", opis: "50 pokoi po 100 zł. Każda podwyżka o 10 zł to 1 pusty pokój. x to liczba podwyżek.", co: "podwyżek x", min: 0, max: 50, krok: 2, start: 0, kf: [-10, 400, 5000], y: [0, 9900], kx: 10, ky: 2000, xMax: 52, osY: "zł", jedn: "zł", rachunek: (x) => `${100 + 10 * x} zł · ${ile(50 - x, POKOJE)} = ${(100 + 10 * x) * (50 - x)} zł`, rysunek: (x) => <Iloczyn wys={100 + 10 * x} sze={50 - x} maxW={600} maxS={50} opisW={`${100 + 10 * x} zł`} opisS={ile(50 - x, POKOJE)} />, brawo: "Najlepsza cena to 100 + 10 · 20 = 300 zł." },
      ]}
    />
  );
}

/* ---------- Figura w figurze ---------- */

function WTrojkacie({ x }: { x: number }) {
  const s = 27, X = 34, Y = 146, y = 4 - x / 2, q = (a: number, b: number) => `${X + s * a},${Y - s * b}`;
  return (
    <Rys alt={`Prostokąt ${pl(x)} na ${pl(y)} w trójkącie`}>
      <polygon points={`${q(0, 0)} ${q(8, 0)} ${q(0, 4)}`} fill="#f8fafc" stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={X} y={Y - s * y} width={s * x} height={s * y} fill="#dcfce7" stroke={Z} strokeWidth={2.5} />
      <text x={X + (s * x) / 2} y={Y + 18} fill={C}>{pl(x)}</text>
      <text x={X - 7} y={Y - (s * y) / 2 + 5} textAnchor="end" fill={N}>{pl(y)}</text>
    </Rys>
  );
}

function WKwadracie({ x }: { x: number }) {
  const s = 17, X = 72, Y = 150, q = (a: number, b: number) => `${X + s * a},${Y - s * b}`;
  return (
    <Rys alt={`Trójkąt DEF w kwadracie dla x równego ${pl(x)}`}>
      <rect x={X} y={Y - 8 * s} width={8 * s} height={8 * s} fill="#f8fafc" stroke={K} strokeWidth={2.5} />
      <polygon points={`${q(0, 8)} ${q(x, 0)} ${q(8, 2 * x)}`} fill="#ffedd5" stroke={P} strokeWidth={2.5} strokeLinejoin="round" />
      <Odc p={[X, Y, X + s * x, Y]} k={C} />
      <Odc p={[X + 8 * s, Y, X + 8 * s, Y - 2 * x * s]} k={N} />
      <text x={X + s * x} y={Y + 18} fill={K}>E</text>
      <text x={X - 8} y={Y + 10} textAnchor="end" fill={C}>AE = {pl(x)}</text>
      <text x={X + 8 * s + 8} y={Y - 2 * x * s + 5} textAnchor="start" fill={K}>F</text>
      <text x={X + 8 * s + 8} y={Y + 10} textAnchor="start" fill={N}>BF = {pl(2 * x)}</text>
      <text x={X - 10} y={Y - 8 * s + 6} textAnchor="end" fill={K}>D</text>
    </Rys>
  );
}

export function OptFigury() {
  return (
    <Badacz
      tytul="Rozciągaj figurę i szukaj najlepszego pola"
      warianty={[
        { nazwa: "Prostokąt w trójkącie", opis: "Trójkąt ma boki 8 i 4. Zmieniaj bok prostokąta. Szukasz największego pola.", co: "bok x", min: 0.5, max: 7.5, krok: 0.5, start: 1, kf: [-0.5, 4, 0], y: [0, 10], kx: 2, ky: 2, xMax: 9, osY: "pole", jedn: "cm²", rachunek: (x) => `${pl(x)} · ${pl(4 - x / 2)} = ${pl(x * (4 - x / 2))} cm²`, rysunek: (x) => <WTrojkacie x={x} />, brawo: "To dokładnie połowa pola trójkąta." },
        { nazwa: "Trójkąt w kwadracie", opis: "Kwadrat ma bok 8. AE = x, BF = 2x. Tym razem szukasz najmniejszego pola.", co: "odcinek x", min: 0.25, max: 3.75, krok: 0.25, start: 0.25, kf: [1, -4, 32], y: [0, 38], kx: 1, ky: 10, xMax: 4.5, osY: "pole", jedn: "cm²", dolek: true, rachunek: (x) => `64 − rogi = ${pl(x * x - 4 * x + 32)} cm²`, rysunek: (x) => <WKwadracie x={x} />, brawo: "To dno dołka: x = 2." },
      ]}
    />
  );
}

/* ---------- Pudełko i puszka ---------- */

function Pudelko({ x }: { x: number }) {
  const s = 15, y = 8 - x, d = 3 * s * 0.6, w = x * s, h = y * s, X = 132 - (w + d) / 2, Y = 152;
  return (
    <Rys alt={`Pudełko o krawędziach 3, ${pl(x)} i ${pl(y)}`}>
      <polygon points={`${X},${Y - h} ${X + d},${Y - h - d} ${X + w + d},${Y - h - d} ${X + w},${Y - h}`} fill="#ffedd5" stroke={P} strokeWidth={2} strokeLinejoin="round" />
      <polygon points={`${X + w},${Y} ${X + w + d},${Y - d} ${X + w + d},${Y - h - d} ${X + w},${Y - h}`} fill="#dcfce7" stroke={Z} strokeWidth={2} strokeLinejoin="round" />
      <rect x={X} y={Y - h} width={w} height={h} fill="#dbeafe" stroke={N} strokeWidth={2} />
      <text x={X + w / 2} y={Y + 18} fill={C}>{pl(x)}</text>
      <text x={X - 7} y={Y - h / 2 + 5} textAnchor="end" fill={N}>{pl(y)}</text>
      <text x={X + w + d / 2 + 8} y={Y - d / 2 + 12} textAnchor="start" fill={K}>3</text>
    </Rys>
  );
}

function Puszka({ r }: { r: number }) {
  const s = 11.5, h = 12 - 2 * r, R = r * s, H = h * s, e = R * 0.24, X = 140, Y = 150 - e;
  return (
    <Rys alt={`Walec o promieniu ${pl(r)} i wysokości ${pl(h)}`} h={184}>
      <path d={`M${X - R},${Y - H} V${Y} A${R},${e} 0 0 0 ${X + R},${Y} V${Y - H}`} fill="#dbeafe" stroke={N} strokeWidth={2.5} />
      <ellipse cx={X} cy={Y - H} rx={R} ry={e} fill="#dcfce7" stroke={Z} strokeWidth={2.5} />
      <text x={X - R - 8} y={Y - H / 2 + 5} textAnchor="end" fill={N}>h = {pl(h)}</text>
      <text x={X} y={Y + e + 20} fill={C}>średnica {pl(2 * r)}</text>
    </Rys>
  );
}

export function OptPudelko() {
  return (
    <Badacz
      tytul="Pudełko i puszka: znajdź najlepszy wymiar"
      warianty={[
        { nazwa: "Pudełko", opis: "Krawędzie 3, x i 8 − x (w cm). Szukasz największej objętości.", co: "krawędź x", min: 0.5, max: 7.5, krok: 0.5, start: 1, kf: [-3, 24, 0], y: [0, 58], kx: 2, ky: 10, xMax: 9, osY: "objętość", jedn: "cm³", rachunek: (x) => `3 · ${pl(x)} · ${pl(8 - x)} = ${pl(3 * x * (8 - x))} cm³`, rysunek: (x) => <Pudelko x={x} />, brawo: "Obie zmieniane krawędzie są równe." },
        { nazwa: "Puszka", opis: "Średnica i wysokość mają razem 12 cm. Szukasz największej etykiety, czyli pola bocznego.", co: "promień r", min: 0.5, max: 5.5, krok: 0.5, start: 0.5, kf: [-4, 24, 0], y: [0, 44], kx: 1, ky: 10, xMax: 6.6, osY: "liczba przed π", jedn: "cm²", po: "π", rachunek: (r) => `2π · ${pl(r)} · ${pl(12 - 2 * r)} = ${pl(2 * r * (12 - 2 * r))}π cm²`, rysunek: (r) => <Puszka r={r} />, brawo: "Średnica jest równa wysokości." },
      ]}
    />
  );
}
