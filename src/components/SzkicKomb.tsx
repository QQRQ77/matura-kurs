/**
 * Panele rysunków do kombinatoryki (używane w Szkic.tsx):
 * „miejsca” – kratki z liczbą możliwości na każdym miejscu, „drzewko” – drzewko możliwości,
 * „pary” – punkty (osoby) połączone każdy z każdym.
 */
import type { Panel, WierszMiejsc } from "@/lib/typy";

const KRATKA = 46;
const ODSTEP = 18;
const KOL: Record<string, string> = { h: "#2563eb", r: "#dc2626", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#475569" };
const czcionka = "system-ui, sans-serif";

/** Szerokość napisu w przybliżeniu (px), żeby panel się rozszerzył zamiast ucinać tekst. */
const szerTekstu = (t: string, z: number) => t.length * z * 0.56;
const szerWyniku = (w: WierszMiejsc) => (w.result ? szerTekstu(w.result, 17) + 14 : 0);
const szerKratek = (w: WierszMiejsc) => w.slots.length * (KRATKA + ODSTEP) - ODSTEP;
const szerWiersza = (w: WierszMiejsc) => szerKratek(w) + szerWyniku(w);
const wysWiersza = (w: WierszMiejsc) => (w.label ? 24 : 0) + (w.slots.some((s) => s.top) ? 18 : 0) + KRATKA + (w.slots.some((s) => s.pod) ? 20 : 0) + 14;

const LISC = 26;
const liscie = (levels: string[][]) => levels.reduce((a, l) => a * l.length, 1);

export function wymiaryKomb(p: Panel): { w: number; h: number } {
  const podpis = p.caption ? 24 : 4;
  if (p.type === "miejsca") {
    const ws = p.miejsca ?? [];
    return {
      w: Math.max(250, ...ws.map((w) => Math.max(szerWiersza(w), szerTekstu(w.label ?? "", 14)) + 32), szerTekstu(p.caption ?? "", 13) + 16),
      h: 12 + ws.reduce((a, w) => a + wysWiersza(w), 0) + podpis,
    };
  }
  if (p.type === "drzewko") {
    const lv = p.levels ?? [];
    return { w: Math.max(250, 40 + lv.length * 92), h: 16 + Math.max(3, liscie(lv)) * LISC + podpis };
  }
  return { w: 240, h: 210 + podpis };
}

export default function SzkicKomb({ p }: { p: Panel }) {
  const { w: W, h: H } = wymiaryKomb(p);
  return (
    <g fontFamily={czcionka}>
      <rect x={2} y={2} width={W - 4} height={H - 4} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      {p.type === "miejsca" ? <Miejsca p={p} W={W} /> : p.type === "drzewko" ? <Drzewko p={p} /> : <Pary p={p} />}
    </g>
  );
}

function Miejsca({ p, W }: { p: Panel; W: number }) {
  const ws = p.miejsca ?? [];
  const gora = ws.map((_, i) => 10 + ws.slice(0, i).reduce((a, w) => a + wysWiersza(w), 0));
  return (
    <>
      {ws.map((w, i) => {
        const x0 = (W - szerWiersza(w)) / 2;
        const yK = gora[i] + (w.label ? 24 : 0) + (w.slots.some((s) => s.top) ? 18 : 0);
        return (
          <g key={i}>
            {w.label && <text x={W / 2} y={gora[i] + 16} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e293b">{w.label}</text>}
            {w.slots.map((s, j) => {
              const x = x0 + j * (KRATKA + ODSTEP);
              const k = KOL[s.color ?? "h"];
              return (
                <g key={j}>
                  {s.top && <text x={x + KRATKA / 2} y={yK - 6} textAnchor="middle" fontSize={12} fill="#475569">{s.top}</text>}
                  <rect x={x} y={yK} width={KRATKA} height={KRATKA} rx={8} fill={`${k}18`} stroke={k} strokeWidth={2} />
                  <text x={x + KRATKA / 2} y={yK + KRATKA / 2 + 8} textAnchor="middle" fontSize={22} fontWeight={700} fill={k}>{s.n}</text>
                  {s.pod && <text x={x + KRATKA / 2} y={yK + KRATKA + 15} textAnchor="middle" fontSize={12} fill={k}>{s.pod}</text>}
                  {j < w.slots.length - 1 && <text x={x + KRATKA + ODSTEP / 2} y={yK + KRATKA / 2 + 7} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1e293b">{w.sep ?? "·"}</text>}
                </g>
              );
            })}
            {w.result && <text x={x0 + szerKratek(w) + 10} y={yK + KRATKA / 2 + 6} fontSize={17} fontWeight={700} fill="#1e293b">{w.result}</text>}
          </g>
        );
      })}
    </>
  );
}

type Wezel = { x: number; y: number; px: number; py: number; t: string; k: string };

/** Położenie węzłów drzewka rysowanego od lewej do prawej (liście co LISC pikseli). */
function wezly(levels: string[][]): Wezel[] {
  const kolory = [KOL.h, KOL.r, KOL.l, KOL.kat];
  const srodek = 10 + (Math.max(3, liscie(levels)) * LISC) / 2;
  const y0 = srodek - (liscie(levels) * LISC) / 2;
  const w: Wezel[] = [];
  const idz = (poziom: number, od: number, ile: number, px: number, py: number) => {
    if (poziom === levels.length) return;
    const czesc = ile / levels[poziom].length;
    levels[poziom].forEach((t, i) => {
      const x = 24 + poziom * 92 + 58;
      const y = y0 + (od + i * czesc + czesc / 2) * LISC;
      w.push({ x, y, px, py, t, k: kolory[poziom % 4] });
      idz(poziom + 1, od + i * czesc, czesc, x + 26, y);
    });
  };
  idz(0, 0, liscie(levels), 18, srodek);
  return w;
}

function Drzewko({ p }: { p: Panel }) {
  const w = wezly(p.levels ?? []);
  return (
    <>
      {w.map((q, i) => <line key={`l${i}`} x1={q.px} y1={q.py} x2={q.x - 26} y2={q.y} stroke="#94a3b8" strokeWidth={1.5} />)}
      <circle cx={16} cy={10 + (Math.max(3, liscie(p.levels ?? [])) * LISC) / 2} r={5} fill="#1e293b" />
      {w.map((q, i) => (
        <g key={i}>
          <rect x={q.x - 26} y={q.y - 10} width={52} height={20} rx={6} fill="#fff" stroke={q.k} strokeWidth={1.5} />
          <text x={q.x} y={q.y + 5} textAnchor="middle" fontSize={q.t.length > 6 ? 11 : 13} fontWeight={600} fill={q.k}>{q.t}</text>
        </g>
      ))}
    </>
  );
}

function Pary({ p }: { p: Panel }) {
  const os = p.lines ?? [];
  const n = os.length;
  const pkt = os.map((_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round((120 + 78 * Math.cos(a)) * 100) / 100, Math.round((104 + 78 * Math.sin(a)) * 100) / 100];
  });
  return (
    <>
      {!p.bezLinii && pkt.flatMap((a, i) => pkt.slice(i + 1).map((b, j) => <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={KOL.kat} strokeWidth={1.8} opacity={0.7} />))}
      {pkt.map((a, i) => (
        <g key={i}>
          <circle cx={a[0]} cy={a[1]} r={17} fill="#dbeafe" stroke={KOL.h} strokeWidth={2} />
          <text x={a[0]} y={a[1] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e293b">{os[i]}</text>
        </g>
      ))}
    </>
  );
}
