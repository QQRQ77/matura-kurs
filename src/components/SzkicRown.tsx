/**
 * Panele rysunków do równań i nierówności (używane w Szkic.tsx):
 * „waga” – równanie jako waga szalkowa z pudełkami x i odważnikami,
 * „znaki” – parabola na osi x z miejscami zerowymi, znakami + i − oraz zieloną częścią, która jest rozwiązaniem.
 */
import type { Panel } from "@/lib/typy";

const KOL = { x: "#7c3aed", liczba: "#2563eb", kontur: "#1e293b", szary: "#64748b", dobry: "#16a34a", punkt: "#dc2626" };

const TYPY = ["waga", "znaki"];
export const jestRown = (p: Panel) => TYPY.includes(p.type);

const W = 300;
const NA_RZAD = 4;
const rzedow = (p: Panel) => Math.max(1, Math.ceil(Math.max(p.waga?.lewa.length ?? 0, p.waga?.prawa.length ?? 0) / NA_RZAD));

export function wymiaryRown(p: Panel): { w: number; h: number } {
  const podpis = p.caption ? 24 : 0;
  return { w: W, h: (p.type === "waga" ? 72 + rzedow(p) * 28 : 138) + podpis };
}

function Szalka({ cx, y, rzeczy }: { cx: number; y: number; rzeczy: string[] }) {
  return (
    <g>
      {rzeczy.map((t, i) => {
        const r = Math.floor(i / NA_RZAD);
        const wRzedzie = Math.min(NA_RZAD, rzeczy.length - r * NA_RZAD);
        const x = cx - (wRzedzie * 28 - 2) / 2 + (i % NA_RZAD) * 28;
        const yy = y - 26 - r * 28;
        const pudelko = t === "x";
        return (
          <g key={i}>
            {pudelko ? <rect x={x} y={yy} width={26} height={26} rx={3} fill="#ede9fe" stroke={KOL.x} strokeWidth={2} /> : <circle cx={x + 13} cy={yy + 13} r={13} fill="#dbeafe" stroke={KOL.liczba} strokeWidth={2} />}
            <text x={x + 13} y={yy + 18} textAnchor="middle" fontSize={t.length > 2 ? 11 : 15} fontWeight={700} fill={pudelko ? KOL.x : KOL.liczba}>{t}</text>
          </g>
        );
      })}
      <line x1={cx - 58} x2={cx + 58} y1={y + 1} y2={y + 1} stroke={KOL.kontur} strokeWidth={4} strokeLinecap="round" />
      <line x1={cx} x2={cx} y1={y + 2} y2={y + 16} stroke={KOL.szary} strokeWidth={3} />
    </g>
  );
}

function Waga({ p }: { p: Panel }) {
  const y = 12 + rzedow(p) * 28;
  return (
    <g>
      <Szalka cx={W * 0.25} y={y} rzeczy={p.waga?.lewa ?? []} />
      <Szalka cx={W * 0.75} y={y} rzeczy={p.waga?.prawa ?? []} />
      <line x1={W * 0.25} x2={W * 0.75} y1={y + 16} y2={y + 16} stroke={KOL.szary} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${W / 2},${y + 16} l-22,34 h44 Z`} fill={KOL.szary} />
    </g>
  );
}

/** Parabola na osi: kształt jest umowny, ważne są tylko ramiona, miejsca zerowe i znaki. */
function Znaki({ p }: { p: Panel }) {
  const { ramiona = "gora", zera = [], rozw, pelne = false } = p.znaki ?? {};
  const gora = ramiona === "gora";
  const n = zera.length;
  const m = W / 2;
  const r = W * 0.17;
  const os = n === 2 ? 78 : gora ? 100 : 36;
  const a = n === 2 ? 44 / r ** 2 : 62 / (W * 0.3) ** 2;
  const f = (x: number) => (a * ((x - m) ** 2 - (n === 2 ? r * r : 0)) + (n ? 0 : 24)) * (gora ? 1 : -1);
  const zasieg = n === 2 ? W * 0.31 : W * 0.29;
  const luk = (p1: number, p2: number) => Array.from({ length: 41 }, (_, i) => p1 + ((p2 - p1) * i) / 40).map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${(os - f(x)).toFixed(1)}`).join(" ");
  const xs = n === 2 ? [m - r, m + r] : n === 1 ? [m] : [];
  const krzywa = [m - zasieg, ...xs, m + zasieg];
  const naOsi = [14, ...xs, W - 22];
  const czesci = krzywa.slice(1).map((k, i) => {
    const plus = f((krzywa[i] + k) / 2) > 0;
    return { i, plus, dobra: rozw !== undefined && plus === (rozw === "nad") };
  });
  const znakX = n === 2 ? [m - W * 0.38, m, m + W * 0.38] : n === 1 ? [m - W * 0.33, m + W * 0.33] : [m - 60];
  return (
    <g>
      <line x1={10} x2={W - 12} y1={os} y2={os} stroke={KOL.kontur} strokeWidth={2} />
      <path d={`M${W - 14},${os - 5} L${W - 5},${os} L${W - 14},${os + 5} Z`} fill={KOL.kontur} />
      <text x={W - 14} y={os + 20} textAnchor="middle" fontSize={16} fontStyle="italic" fill={KOL.kontur}>x</text>
      <path d={luk(krzywa[0], krzywa[krzywa.length - 1])} fill="none" stroke={KOL.liczba} strokeWidth={3.5} strokeLinecap="round" />
      {czesci.filter((c) => c.dobra).map((c) => (
        <g key={c.i} stroke={KOL.dobry} fill="none" strokeLinecap="round">
          <path d={luk(krzywa[c.i], krzywa[c.i + 1])} strokeWidth={5.5} />
          <line x1={naOsi[c.i]} x2={naOsi[c.i + 1]} y1={os} y2={os} strokeWidth={6} />
        </g>
      ))}
      {czesci.map((c) => (
        <text key={c.i} x={znakX[c.i]} y={os + (c.plus ? -14 : 26)} textAnchor="middle" fontSize={24} fontWeight={700} fill={c.dobra ? KOL.dobry : KOL.szary}>{c.plus ? "+" : "−"}</text>
      ))}
      {xs.map((x, i) => {
        const bok = n === 2 ? (i === 0 ? -1 : 1) * (gora ? 14 : -4) : 0;
        return (
          <g key={i}>
            <circle cx={x} cy={os} r={6.5} strokeWidth={3} stroke={rozw ? KOL.dobry : KOL.punkt} fill={rozw ? (pelne ? KOL.dobry : "#fff") : KOL.punkt} />
            <text x={x + bok} y={n === 1 && !gora ? os - 14 : os + 24} textAnchor={n === 2 && gora ? (i === 0 ? "end" : "start") : "middle"} dx={n === 2 && gora ? (i === 0 ? 8 : -8) : 0} fontSize={16} fontWeight={700} fill={KOL.kontur}>{zera[i]}</text>
          </g>
        );
      })}
    </g>
  );
}

export default function SzkicRown({ p }: { p: Panel }) {
  const { w, h } = wymiaryRown(p);
  return (
    <g fontFamily="system-ui, sans-serif">
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      {p.type === "waga" ? <Waga p={p} /> : <Znaki p={p} />}
    </g>
  );
}
