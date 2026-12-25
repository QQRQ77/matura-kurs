/**
 * Panel „proste” (używany w Szkic.tsx): układ współrzędnych z prostymi i punktami, np. rysunek układu równań.
 * Prosta to y = a·x + b albo prosta pionowa x = c. Podpisy prostych stoją pod rysunkiem, żeby niczego nie zasłaniały.
 */
import type { Panel } from "@/lib/typy";

const KOL: Record<string, string> = { h: "#2563eb", r: "#dc2626", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#1e293b" };
const DOMYSLNE = ["h", "r", "l", "kat"];
const BOK = 230; // bok kwadratu z układem
const MARG = 13;
const W = BOK + 2 * MARG;
const WIERSZ = 21;

const podpisane = (p: Panel) => (p.proste ?? []).filter((q) => q.label);

export const wymiaryProste = (p: Panel) => ({ w: W, h: BOK + 2 * MARG + podpisane(p).length * WIERSZ + (p.caption ? 24 : 0) });

/** Odcinek prostej mieszczący się w kwadracie od −z do z. */
function odcinek(q: { a?: number; b?: number; x?: number }, z: number): [number, number, number, number] | null {
  if (q.x !== undefined) return Math.abs(q.x) <= z ? [q.x, -z, q.x, z] : null;
  const a = q.a ?? 0, b = q.b ?? 0;
  if (a === 0) return Math.abs(b) <= z ? [-z, b, z, b] : null;
  const [x1, x2] = [(-z - b) / a, (z - b) / a].sort((s, t) => s - t);
  const l = Math.max(-z, x1), p = Math.min(z, x2);
  return l < p ? [l, a * l + b, p, a * p + b] : null;
}

export default function SzkicProste({ p }: { p: Panel }) {
  const z = p.zakres ?? 5;
  const { h: H } = wymiaryProste(p);
  const s = BOK / 2 / (z + 0.6);
  const c = MARG + BOK / 2;
  const X = (x: number) => c + x * s;
  const Y = (y: number) => c - y * s;
  const co = z > 6 ? 2 : 1;
  const liczby = Array.from({ length: 2 * z + 1 }, (_, i) => i - z);
  const linie = p.proste ?? [];
  const kolorLinii = (i: number) => KOL[linie[i].color ?? DOMYSLNE[i % DOMYSLNE.length]];
  return (
    <g fontFamily="system-ui, sans-serif">
      <rect x={2} y={2} width={W - 4} height={H - 4} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      <rect x={X(-z)} y={Y(z)} width={2 * z * s} height={2 * z * s} fill="#fff" />
      {liczby.map((v) => (
        <g key={v} stroke="#dbe3ee" strokeWidth={1}>
          <line x1={X(v)} x2={X(v)} y1={Y(-z)} y2={Y(z)} />
          <line x1={X(-z)} x2={X(z)} y1={Y(v)} y2={Y(v)} />
        </g>
      ))}
      <g stroke={KOL.k} strokeWidth={1.6} fill={KOL.k}>
        <line x1={MARG} x2={W - MARG} y1={c} y2={c} />
        <line x1={c} x2={c} y1={MARG} y2={MARG + BOK} />
        <path d={`M${W - MARG + 3},${c} l-8,-4 v8 Z M${c},${MARG - 3} l-4,8 h8 Z`} stroke="none" />
      </g>
      {linie.map((q, i) => {
        const o = odcinek(q, z + 0.4);
        return o && <line key={i} x1={X(o[0])} y1={Y(o[1])} x2={X(o[2])} y2={Y(o[3])} stroke={kolorLinii(i)} strokeWidth={2.8} strokeLinecap="round" strokeDasharray={q.dash ? "9 7" : undefined} />;
      })}
      <g fontSize={11} fill="#475569" paintOrder="stroke" stroke="#fff" strokeWidth={3}>
        {liczby.filter((v) => v !== 0 && v % co === 0).map((v) => (
          <g key={v}>
            <text x={X(v)} y={c + 13} textAnchor="middle">{String(v).replace("-", "−")}</text>
            <text x={c - 5} y={Y(v) + 4} textAnchor="end">{String(v).replace("-", "−")}</text>
          </g>
        ))}
        <text x={c - 5} y={c + 13} textAnchor="end">0</text>
        <text x={W - MARG - 2} y={c - 7} textAnchor="middle" fontStyle="italic" fontSize={14} fill={KOL.k}>x</text>
        <text x={c + 11} y={MARG + 7} textAnchor="middle" fontStyle="italic" fontSize={14} fill={KOL.k}>y</text>
      </g>
      {(p.punkty ?? []).map((q, i) => (
        <g key={i}>
          <circle cx={X(q.x)} cy={Y(q.y)} r={5} fill={KOL[q.color ?? "wynik"]} stroke="#fff" strokeWidth={1.5} />
          {q.label && (
            <text x={X(q.x) + (q.x > z / 2 ? -9 : 9)} y={Y(q.y) - 8} textAnchor={q.x > z / 2 ? "end" : "start"} fontSize={14} fontWeight={700} fill={KOL[q.color ?? "wynik"]} paintOrder="stroke" stroke="#fff" strokeWidth={4}>{q.label}</text>
          )}
        </g>
      ))}
      {linie.map((q, i) => ({ q, i })).filter(({ q }) => q.label).map(({ q, i }, w) => (
        <text key={i} x={W / 2} y={BOK + 2 * MARG + w * WIERSZ + 10} textAnchor="middle" fontSize={15} fontWeight={700} fill={kolorLinii(i)}>{q.label}</text>
      ))}
    </g>
  );
}
