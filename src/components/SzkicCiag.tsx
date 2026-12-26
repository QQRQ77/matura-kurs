/**
 * Panel „ciag” (używany w Szkic.tsx): wyrazy ciągu w kratkach, skoki między sąsiadami (np. „+3”, „·2”)
 * na łukach nad kratkami i podpisy (np. „a₁”) pod kratkami.
 */
import type { Panel } from "@/lib/typy";

const szerTekstu = (t: string, z: number) => t.length * z * 0.58;
const MARGINES = 14;
const KRATKA = 38;
const PRZERWA = 14;
const MIN_W = 220;

/** Szerokość kratki: mieści najdłuższy wyraz i podpis; najdłuższy skok musi zmieścić się nad łukiem. */
function uklad(p: Panel) {
  const { wyrazy = [], skoki = [], podpisy = [] } = p.ciag ?? {};
  const kratka = Math.max(KRATKA, ...wyrazy.map((t) => szerTekstu(t, 17) + 14), ...podpisy.map((t) => szerTekstu(t, 13) - PRZERWA + 6), ...skoki.map((t) => szerTekstu(t, 14) - PRZERWA + 8));
  const rzad = wyrazy.length * (kratka + PRZERWA) - PRZERWA;
  const gora = skoki.some(Boolean) ? 48 : 16;
  return { wyrazy, skoki, podpisy, kratka, rzad, gora };
}

export function wymiaryCiagu(p: Panel): { w: number; h: number } {
  const u = uklad(p);
  return {
    w: Math.max(MIN_W, u.rzad + 2 * MARGINES, szerTekstu(p.caption ?? "", 13) + 20),
    h: u.gora + KRATKA + (u.podpisy.some(Boolean) ? 22 : 0) + (p.caption ? 30 : 14),
  };
}

export default function SzkicCiag({ p }: { p: Panel }) {
  const { w: W, h: H } = wymiaryCiagu(p);
  const u = uklad(p);
  const x0 = (W - u.rzad) / 2;
  const srodek = (i: number) => x0 + i * (u.kratka + PRZERWA) + u.kratka / 2;
  return (
    <g fontFamily="system-ui, sans-serif" textAnchor="middle">
      <rect x={2} y={2} width={W - 4} height={H - 4} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      {u.skoki.map((t, i) => {
        if (!t || i >= u.wyrazy.length - 1) return null;
        const a = srodek(i) + 5, b = srodek(i + 1) - 5, y = u.gora - 4;
        return (
          <g key={i}>
            <path d={`M${a},${y} Q${(a + b) / 2},${y - 30} ${b},${y - 3}`} fill="none" stroke="#2563eb" strokeWidth={2} />
            <path d={`M${b + 1},${y + 1} l-8,-5 l7,-5 Z`} fill="#2563eb" />
            <text x={(a + b) / 2} y={y - 21} fontSize={14} fontWeight={700} fill="#1d4ed8">{t}</text>
          </g>
        );
      })}
      {u.wyrazy.map((t, i) => {
        const wyr = p.wyroznione?.includes(i);
        return (
          <g key={i}>
            <rect x={srodek(i) - u.kratka / 2} y={u.gora} width={u.kratka} height={KRATKA} rx={7} fill={wyr ? "#ffedd5" : "#ffffff"} stroke={wyr ? "#ea580c" : "#94a3b8"} strokeWidth={wyr ? 2.5 : 1.5} />
            <text x={srodek(i)} y={u.gora + KRATKA / 2 + 6} fontSize={17} fontWeight={700} fill={wyr ? "#c2410c" : "#1e293b"}>{t}</text>
            {u.podpisy[i] && <text x={srodek(i)} y={u.gora + KRATKA + 17} fontSize={13} fill="#475569">{u.podpisy[i]}</text>}
          </g>
        );
      })}
    </g>
  );
}
