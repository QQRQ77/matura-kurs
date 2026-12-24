/**
 * Panele rysunków do prawdopodobieństwa i statystyki (używane w Szkic.tsx):
 * „diagram” – słupki z osiami, „kule” – kule w pudełku, „tabelka” – wyniki dwóch losowań, „liczby” – dane na karteczkach.
 */
import type { Panel } from "@/lib/typy";

const KOL: Record<string, string> = { h: "#2563eb", r: "#dc2626", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#475569" };
const KULE: Record<string, [string, string]> = {
  biala: ["#ffffff", "#475569"], czarna: ["#1e293b", "#1e293b"], czerwona: ["#ef4444", "#991b1b"],
  niebieska: ["#3b82f6", "#1e3a8a"], zielona: ["#22c55e", "#14532d"], zolta: ["#facc15", "#854d0e"],
};
const CIEMNY = "#1e293b";
const szerTekstu = (t: string, z: number) => t.length * z * 0.56;

const TYPY = ["diagram", "kule", "tabelka", "liczby"];
export const jestStat = (p: Panel) => TYPY.includes(p.type);

/* ---------- wymiary ---------- */

const NA_RZAD = 7; // karteczek w rzędzie
const KARTKA = 32;
const KULA = 24;
const KUL_W_RZEDZIE = 9;
const MAX_KUL = 18; // więcej kul nie rysujemy, liczbę mówi podpis
const slupek = (p: Panel) => Math.max(40, ...(p.slupki ?? []).map((s) => szerTekstu(s.x, 13) + 10));
const komorka = (p: Panel) => ((p.kol?.length ?? 0) > 7 ? 27 : 32);
const szerKartki = (p: Panel) => Math.max(KARTKA, ...(p.lines ?? []).map((t) => szerTekstu(t, 16) + 12));
const rzedyKul = (n: number) => Math.ceil(Math.min(n, MAX_KUL) / KUL_W_RZEDZIE);

export function wymiaryStat(p: Panel): { w: number; h: number } {
  const podpis = p.caption ? 24 : 4;
  const minW = szerTekstu(p.caption ?? "", 13) + 16;
  if (p.type === "diagram") return { w: Math.max(260, minW, 62 + (p.slupki?.length ?? 0) * slupek(p)), h: 200 + (p.osX ? 20 : 0) + podpis };
  if (p.type === "kule") return { w: Math.max(250, minW), h: 18 + (p.kule ?? []).reduce((a, g) => a + 22 + rzedyKul(g.n) * KULA + 6, 0) + podpis };
  if (p.type === "tabelka") {
    const c = komorka(p);
    return { w: Math.max(240, minW, ((p.kol?.length ?? 0) + 1) * c + 24), h: 16 + ((p.wier?.length ?? 0) + 1) * c + podpis };
  }
  const n = p.lines?.length ?? 0;
  return { w: Math.max(250, minW, Math.min(n, NA_RZAD) * (szerKartki(p) + 5) + 24), h: 14 + Math.ceil(n / NA_RZAD) * (KARTKA + 8) + podpis };
}

export default function SzkicStat({ p }: { p: Panel }) {
  const { w: W, h: H } = wymiaryStat(p);
  return (
    <g fontFamily="system-ui, sans-serif">
      <rect x={2} y={2} width={W - 4} height={H - 4} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      {p.type === "diagram" ? <Diagram p={p} W={W} /> : p.type === "kule" ? <Kule p={p} W={W} /> : p.type === "tabelka" ? <Tabelka p={p} W={W} /> : <Liczby p={p} W={W} />}
    </g>
  );
}

function Diagram({ p, W }: { p: Panel; W: number }) {
  const s = p.slupki ?? [];
  const max = Math.max(1, ...s.map((q) => q.y));
  const krok = [1, 2, 5, 10, 20, 50].find((k) => max / k <= 7) ?? 100;
  const gora = Math.ceil(max / krok) * krok;
  const x0 = 44, y0 = 172, wys = 138;
  const szer = (W - x0 - 14) / Math.max(1, s.length);
  const Y = (v: number) => y0 - (v / gora) * wys;
  return (
    <>
      {p.osY && <text x={10} y={20} fontSize={12} fontWeight={600} fill="#475569">{p.osY}</text>}
      {Array.from({ length: gora / krok + 1 }, (_, i) => i * krok).map((v) => (
        <g key={v}>
          <line x1={x0} x2={W - 12} y1={Y(v)} y2={Y(v)} stroke={v ? "#cbd5e1" : CIEMNY} strokeWidth={v ? 1 : 2} />
          <text x={x0 - 7} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="#475569">{v}</text>
        </g>
      ))}
      {s.map((q, i) => {
        const k = KOL[q.color ?? "h"];
        return (
          <g key={i}>
            <rect x={x0 + i * szer + szer * 0.18} y={Y(q.y)} width={szer * 0.64} height={y0 - Y(q.y)} fill={k} fillOpacity={0.75} stroke={k} />
            <text x={x0 + (i + 0.5) * szer} y={y0 + 16} textAnchor="middle" fontSize={13} fontWeight={700} fill={CIEMNY}>{q.x}</text>
          </g>
        );
      })}
      {p.osX && <text x={(W + x0) / 2} y={y0 + 34} textAnchor="middle" fontSize={12} fontWeight={600} fill="#475569">{p.osX}</text>}
    </>
  );
}

function Kule({ p, W }: { p: Panel; W: number }) {
  const g = p.kule ?? [];
  const gora = g.map((_, i) => 12 + g.slice(0, i).reduce((a, q) => a + 22 + rzedyKul(q.n) * KULA + 6, 0));
  return (
    <>
      {g.map((q, i) => {
        const [tlo, obrys] = KULE[q.kolor] ?? KULE.biala;
        const ile = Math.min(q.n, MAX_KUL);
        const x0 = W / 2 - (Math.min(ile, KUL_W_RZEDZIE) * KULA) / 2;
        return (
          <g key={i}>
            <text x={W / 2} y={gora[i] + 14} textAnchor="middle" fontSize={14} fontWeight={700} fill={CIEMNY}>{q.label}</text>
            {Array.from({ length: ile }, (_, j) => (
              <circle key={j} cx={x0 + (j % KUL_W_RZEDZIE) * KULA + KULA / 2} cy={gora[i] + 22 + Math.floor(j / KUL_W_RZEDZIE) * KULA + KULA / 2} r={9.5} fill={tlo} stroke={obrys} strokeWidth={1.8} />
            ))}
            {q.n > MAX_KUL && <text x={W - 14} y={gora[i] + 22 + 2 * KULA - 7} textAnchor="middle" fontSize={16} fontWeight={700} fill={CIEMNY}>…</text>}
          </g>
        );
      })}
    </>
  );
}

/** Komórka tabelki: suma, iloczyn albo para liczb z nagłówków (wiersz = pierwsze losowanie). */
function wartosc(p: Panel, w: string, k: string) {
  if (p.op === "suma") return String(Number(w) + Number(k));
  if (p.op === "iloczyn") return String(Number(w) * Number(k));
  return "";
}

function Tabelka({ p, W }: { p: Panel; W: number }) {
  const kol = p.kol ?? [], wier = p.wier ?? [];
  const c = komorka(p);
  const x0 = (W - (kol.length + 1) * c) / 2, y0 = 10;
  return (
    <>
      <text x={x0 + c / 2} y={y0 + c / 2 + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#475569">{p.op === "suma" ? "+" : p.op === "iloczyn" ? "·" : "1.\\2."}</text>
      {kol.map((k, j) => (
        <g key={j}>
          <rect x={x0 + (j + 1) * c} y={y0} width={c} height={c} fill="#dbeafe" stroke="#94a3b8" />
          <text x={x0 + (j + 1.5) * c} y={y0 + c / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={KOL.h}>{k}</text>
        </g>
      ))}
      {wier.map((w, i) => (
        <g key={i}>
          <rect x={x0} y={y0 + (i + 1) * c} width={c} height={c} fill="#fee2e2" stroke="#94a3b8" />
          <text x={x0 + c / 2} y={y0 + (i + 1.5) * c + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={KOL.r}>{w}</text>
          {kol.map((k, j) => {
            const znak = p.wyr?.[i]?.[j]; // "1" = pasuje, "x" = takiego wyniku nie ma
            const X = x0 + (j + 1) * c, Y = y0 + (i + 1) * c;
            return (
              <g key={j}>
                <rect x={X} y={Y} width={c} height={c} fill={znak === "1" ? "#bbf7d0" : znak === "x" ? "#e2e8f0" : "#fff"} stroke="#94a3b8" />
                {znak === "x"
                  ? <path d={`M${X + 8},${Y + 8} L${X + c - 8},${Y + c - 8} M${X + c - 8},${Y + 8} L${X + 8},${Y + c - 8}`} stroke="#64748b" strokeWidth={1.8} />
                  : p.op
                    ? <text x={X + c / 2} y={Y + c / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={znak === "1" ? 700 : 400} fill={CIEMNY}>{wartosc(p, w, k)}</text>
                    : znak === "1" && <circle cx={X + c / 2} cy={Y + c / 2} r={5} fill={KOL.l} />}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

function Liczby({ p, W }: { p: Panel; W: number }) {
  const t = p.lines ?? [];
  const s = szerKartki(p) + 5;
  return (
    <>
      {t.map((q, i) => {
        const r = Math.floor(i / NA_RZAD);
        const ile = Math.min(NA_RZAD, t.length - r * NA_RZAD);
        const x = (W - ile * s) / 2 + (i % NA_RZAD) * s, y = 12 + r * (KARTKA + 8);
        const jest = p.wyroznione?.includes(i);
        return (
          <g key={i}>
            <rect x={x + 2.5} y={y} width={s - 5} height={KARTKA} rx={6} fill={jest ? "#ffedd5" : "#fff"} stroke={jest ? KOL.wynik : "#94a3b8"} strokeWidth={jest ? 2.5 : 1.5} />
            <text x={x + s / 2} y={y + KARTKA / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill={jest ? KOL.wynik : CIEMNY}>{q}</text>
          </g>
        );
      })}
    </>
  );
}
