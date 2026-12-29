/**
 * Panel „wykres” (używany w Szkic.tsx): układ współrzędnych z wykresem funkcji.
 * Krzywa to łamana albo gładka linia przez podane punkty (`pts`) lub wzór (`fn` ze współczynnikami a, b, c).
 * Ten sam opis rysuje generator lekcji (wykres.py) jako plik SVG.
 */
import type { KrzywaWykresu, Panel } from "@/lib/typy";

const KOL: Record<string, string> = { h: "#2563eb", r: "#dc2626", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#1e293b", m: "#64748b" };
const W = 280; // szerokość panelu
const GORA = 14;
const pl = (v: number) => String(Math.round(v * 1000) / 1000).replace("-", "−").replace(".", ",");

function uklad(p: Panel) {
  const [x0, x1] = p.x ?? [-5, 5];
  const [y0, y1] = p.y ?? [-5, 5];
  const lewy = x0 >= 0 && !p.bezLiczb ? 24 : 0; // miejsce na liczby na lewo od osi y
  const j = Math.min((W - 24 - lewy) / (x1 - x0), p.j ?? 24);
  const h = (y1 - y0) * j * (p.sy ?? 1);
  return { x0, x1, y0, y1, j, h, lx: (W + lewy - (x1 - x0) * j) / 2 };
}

export const wymiaryWykresu = (p: Panel) => ({ w: W, h: GORA + uklad(p).h + 20 + (p.caption ? 24 : 0) });

/** Wartość funkcji danej wzorem; null poza dziedziną. */
export function wartoscFunkcji(k: KrzywaWykresu, x: number): number | null {
  const { a = 0, b = 0, c = 0 } = k;
  if (k.fn === "kwadratowa") return a * x * x + b * x + c;
  if (k.fn === "wykladnicza") return b * a ** x + c;
  if (k.fn === "odwrotna") return x === 0 ? null : a / x;
  return x > 0 ? Math.log(x) / Math.log(a) : null;
}

/** Nachylenia w węzłach gładkiej krzywej: 0 w ekstremach, inaczej średnia harmoniczna (krzywa nie wychodzi poza węzły). */
export function styczne(p: number[][]) {
  const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  return p.map((_, i) => (i === 0 ? d[0] : i === p.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
}

export default function SzkicWykres({ p }: { p: Panel }) {
  const { x0, x1, y0, y1, j, h, lx } = uklad(p);
  const X = (v: number) => lx + (v - x0) * j;
  const Y = (v: number) => GORA + ((y1 - v) * h) / (y1 - y0);
  const kx = p.kx ?? 1, ky = p.ky ?? 1;
  const ox = Math.max(x0, Math.min(0, x1)), oy = Math.max(y0, Math.min(0, y1));
  const dzialki = (a: number, b: number, k: number) => Array.from({ length: Math.floor(b / k) - Math.ceil(a / k) + 1 }, (_, i) => (Math.ceil(a / k) + i) * k);
  const xs = dzialki(x0, x1, kx), ys = dzialki(y0, y1, ky);

  function sciezka(k: KrzywaWykresu) {
    if (k.fn) {
      const od = Math.max(x0, k.od ?? x0), d = Math.min(x1, k.do ?? x1);
      let s = "", rysuje = false;
      for (let i = 0; i <= 120; i++) {
        const x = od + ((d - od) * i) / 120;
        const y = wartoscFunkcji(k, x);
        if (y === null || y > y1 || y < y0) { rysuje = false; continue; }
        s += `${rysuje ? "L" : "M"}${X(x).toFixed(1)},${Y(y).toFixed(1)}`;
        rysuje = true;
      }
      return s;
    }
    const q = k.pts ?? [];
    if (!k.gladka) return q.map((a, i) => `${i ? "L" : "M"}${X(a[0])},${Y(a[1])}`).join("");
    const m = styczne(q);
    return q.map((a, i) => {
      if (!i) return `M${X(a[0])},${Y(a[1])}`;
      const b = q[i - 1], e = (a[0] - b[0]) / 3;
      return `C${X(b[0] + e)},${Y(b[1] + m[i - 1] * e)} ${X(a[0] - e)},${Y(a[1] - m[i] * e)} ${X(a[0])},${Y(a[1])}`;
    }).join("");
  }
  function konce(k: KrzywaWykresu): { x: number; y: number; pelny: boolean }[] {
    const t = k.konce ?? "pp";
    const w = k.fn
      ? [k.od, k.do].map((x) => (x === undefined ? null : [x, wartoscFunkcji(k, x) ?? 0]))
      : [k.pts?.[0] ?? null, k.pts?.[k.pts.length - 1] ?? null];
    return w.flatMap((q, i) => (q && t[i] !== "-" ? [{ x: q[0], y: q[1], pelny: t[i] === "p" }] : []));
  }

  return (
    <g fontFamily="system-ui, sans-serif">
      {!p.bezSiatki && xs.map((v) => <line key={`x${v}`} x1={X(v)} x2={X(v)} y1={Y(y1)} y2={Y(y0)} stroke="#dbe2ea" />)}
      {!p.bezSiatki && ys.map((v) => <line key={`y${v}`} x1={X(x0)} x2={X(x1)} y1={Y(v)} y2={Y(v)} stroke="#dbe2ea" />)}
      {p.pasma?.map((q, i) =>
        q.os === "y"
          ? <rect key={i} x={X(ox) - 6} width={12} y={Y(q.do)} height={Y(q.od) - Y(q.do)} fill={KOL[q.color ?? "wynik"]} opacity={0.45} />
          : <rect key={i} x={X(q.od)} width={X(q.do) - X(q.od)} y={Y(oy) - 6} height={12} fill={KOL[q.color ?? "wynik"]} opacity={0.45} />,
      )}
      <line x1={X(x0)} x2={X(x1) + 4} y1={Y(oy)} y2={Y(oy)} stroke={KOL.k} strokeWidth={1.6} />
      <path d={`M${X(x1) + 10},${Y(oy)} l-8,-4 v8 Z`} fill={KOL.k} />
      <line x1={X(ox)} x2={X(ox)} y1={Y(y0)} y2={Y(y1) - 4} stroke={KOL.k} strokeWidth={1.6} />
      <path d={`M${X(ox)},${Y(y1) - 11} l-4,8 h8 Z`} fill={KOL.k} />
      {!p.bezLiczb && (
        <g fontSize={j >= 18 ? 12 : 11} fill={KOL.m}>
          {xs.filter((v) => v && v > x0 && v < x1).map((v) => <text key={v} x={X(v)} y={Y(oy) + 14} textAnchor="middle">{pl(v)}</text>)}
          {ys.filter((v) => v && v > y0 && v < y1).map((v) => <text key={v} x={X(ox) - 5} y={Y(v) + 4} textAnchor="end">{pl(v)}</text>)}
          <text x={X(ox) - 5} y={Y(oy) + 14} textAnchor="end">0</text>
        </g>
      )}
      <text x={X(x1) + (p.osX ? 4 : 2)} y={Y(oy) - 9} textAnchor={p.osX ? "end" : "middle"} fontSize={13} fontStyle={p.osX ? undefined : "italic"} fill={KOL.k}>{p.osX ?? "x"}</text>
      <text x={X(ox) + 9} y={Y(y1) + 1} fontSize={13} fontStyle={p.osY ? undefined : "italic"} fill={KOL.k}>{p.osY ?? "y"}</text>
      {p.linie?.map((l, i) => {
        const k = KOL[l.color ?? "kat"];
        const [a, b, c, d] = l.x !== undefined ? [X(l.x), Y(l.od ?? y0), X(l.x), Y(l.do ?? y1)] : [X(l.od ?? x0), Y(l.y ?? 0), X(l.do ?? x1), Y(l.y ?? 0)];
        return (
          <g key={i}>
            <line x1={a} y1={b} x2={c} y2={d} stroke={k} strokeWidth={2} strokeDasharray={l.ciagla ? undefined : "6 4"} />
            {l.label && <text x={l.x !== undefined ? a + 5 : X(x1) - 2} y={l.x !== undefined ? Y(y1) + 14 : b - 6} textAnchor={l.x !== undefined ? "start" : "end"} fontSize={13} fontWeight={700} fill={k}>{l.label}</text>}
          </g>
        );
      })}
      {p.kola?.map((q, i) => {
        const kolor = KOL[q.color ?? "h"];
        return <circle key={i} cx={X(q.x)} cy={Y(q.y)} r={q.r * j} fill={kolor} fillOpacity={0.08} stroke={kolor} strokeWidth={2.6} strokeDasharray={q.dash ? "7 5" : undefined} />;
      })}
      {p.krzywe?.map((k, i) => {
        const kolor = KOL[k.color ?? "h"];
        return (
          <g key={i}>
            <path d={sciezka(k)} fill={k.wypelnij ? kolor : "none"} fillOpacity={0.12} stroke={kolor} strokeWidth={2.8} strokeLinejoin="round" strokeDasharray={k.dash ? "7 5" : undefined} />
            {konce(k).map((q, n) => <circle key={n} cx={X(q.x)} cy={Y(q.y)} r={4.2} fill={q.pelny ? kolor : "#fff"} stroke={kolor} strokeWidth={2.2} />)}
          </g>
        );
      })}
      {p.punkty?.map((q, i) => {
        const kolor = KOL[q.color ?? "r"];
        const [dx, dy, kot] = ({ g: [0, -10, "middle"], d: [0, 20, "middle"], p: [9, 5, "start"], l: [-9, 5, "end"] } as const)[q.poz ?? "g"];
        return (
          <g key={i}>
            <circle cx={X(q.x)} cy={Y(q.y)} r={4.8} fill={q.pusty ? "#fff" : kolor} stroke={kolor} strokeWidth={2.2} />
            {q.label && <text x={X(q.x) + dx} y={Y(q.y) + dy} textAnchor={kot} fontSize={13} fontWeight={700} fill={kolor} paintOrder="stroke" stroke="#fff" strokeWidth={3}>{q.label}</text>}
          </g>
        );
      })}
      {p.nazwa && <text x={X(p.nazwa.x)} y={Y(p.nazwa.y)} textAnchor="middle" fontSize={13} fontWeight={700} fill={KOL.h} paintOrder="stroke" stroke="#fff" strokeWidth={3}>{p.nazwa.label}</text>}
    </g>
  );
}
