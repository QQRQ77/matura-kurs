/**
 * Panel „bryla” rysunku pomocniczego: graniastosłup, ostrosłup albo figura płaska z danych.
 * Bryła w rzucie ukośnym (jak w podręczniku), krawędzie niewidoczne przerywane,
 * wyróżnione odcinki, kąty, kąty proste i zamalowane trójkąty.
 */
import type { Panel } from "@/lib/typy";
import type { ReactNode } from "react";
import { zIndeksem } from "./zIndeksem";
import { add, dot, krawedzie, mul, norm, normalna, punkt, sub, zbuduj, type Bryla, type V3 } from "@/lib/bryly3d";

const W = 240;
const KOLOR: Record<string, string> = { r: "#dc2626", h: "#2563eb", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#1e293b" };
const KONTUR = "#1e293b";
const K = 0.5, FI = (35 * Math.PI) / 180;
/** Kierunek rzutowania (punkty na tej prostej mają ten sam obraz). */
const D: V3 = [-K * Math.cos(FI), 1, -K * Math.sin(FI)];

function rzut(p: V3, plaska: boolean): [number, number] {
  if (plaska) return [p[0], p[1]];
  return [p[0] + p[1] * K * Math.cos(FI), p[2] + p[1] * K * Math.sin(FI)];
}

/** Czy punkt leży na (wypukłej) ścianie f. */
function naScianie(br: Bryla, f: string[], p: V3) {
  const n = normalna(br, f);
  const p0 = br.pts[f[0]];
  if (Math.abs(dot(n, sub(p, p0))) > 1e-6) return false;
  for (let i = 0; i < f.length; i++) {
    const a = br.pts[f[i]], b = br.pts[f[(i + 1) % f.length]];
    const c = sub(b, a), v = sub(p, a);
    const x: V3 = [c[1] * v[2] - c[2] * v[1], c[2] * v[0] - c[0] * v[2], c[0] * v[1] - c[1] * v[0]];
    if (dot(x, n) < -1e-6) return false;
  }
  return true;
}

function Napis({ x, y, k, children, size = 15, anchor = "middle", italic = true }: { x: number; y: number; k: string; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end"; italic?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={k} fontSize={size} fontStyle={italic ? "italic" : "normal"} fontFamily="Georgia, 'Times New Roman', serif" paintOrder="stroke" stroke="#fff" strokeWidth={4} dominantBaseline="middle">
      {children}
    </text>
  );
}

export default function SzkicBryla({ p, wys }: { p: Panel; wys: number }) {
  const br = zbuduj(p.solid ?? "szescian", p.a ?? 4, p.b, p.h ?? 5, p.apex);
  const nazw = p.named ?? {};
  const P = (n: string) => punkt(br, n, nazw);
  const widoczna = br.faces.map((f) => br.plaska || dot(normalna(br, f), D) < 0);

  // dopasowanie do panelu
  const wszystkie = Object.values(br.pts).map((q) => rzut(q, br.plaska));
  const xs = wszystkie.map((q) => q[0]), ys = wszystkie.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const dolny = wys - (p.caption ? 34 : 12);
  // stała skala (piksele na jednostkę) pozwala porównać wielkość brył na sąsiednich panelach; bryły stoją wtedy na wspólnej linii
  const s = p.skala ?? Math.min(170 / (x1 - x0 || 1), (dolny - 30) / (y1 - y0 || 1));
  const sx = (x0 + x1) / 2, sy = (y0 + y1) / 2;
  const cx = W / 2, cy = p.skala ? dolny - 8 - (sy - y0) * s : (16 + dolny) / 2;
  const T = (q: V3): [number, number] => {
    const [u, v] = rzut(q, br.plaska);
    return [cx + (u - sx) * s, br.plaska ? cy - (v - sy) * s : cy - (v - sy) * s];
  };
  const srodek: [number, number] = [cx, cy];
  const pkt = (q: [number, number]) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  const kol = (c?: string) => KOLOR[c ?? "r"] ?? c ?? KOLOR.r;
  const nazwa = (n: string) => p.rename?.[n] ?? n;

  /** Czy odcinek leży na widocznej ścianie (wtedy rysujemy go linią ciągłą). */
  const naWidocznej = (a: V3, b: V3) => br.plaska || br.faces.some((f, i) => widoczna[i] && naScianie(br, f, a) && naScianie(br, f, b));

  const kr = krawedzie(br);
  const etykiety = p.vertexLabels === true ? Object.keys(br.pts).filter((k) => k !== "O" && k !== "O'") : p.vertexLabels || [];

  return (
    <g>
      {/* ściany */}
      {br.faces.map((f, i) =>
        widoczna[i] ? <polygon key={`f${i}`} points={f.map((k) => pkt(T(br.pts[k]))).join(" ")} fill="#eef2ff" fillOpacity={br.plaska ? 1 : 0.55} stroke="none" /> : null,
      )}
      {(p.fills ?? []).map((f, i) => (
        <polygon key={`z${i}`} points={f.map((k) => pkt(T(P(k)))).join(" ")} fill="#fde68a" fillOpacity={0.75} stroke="none" />
      ))}
      {/* krawędzie */}
      {kr.map((e, i) => {
        const vis = br.plaska || e.sciany.some((fi) => widoczna[fi]);
        const [a, b] = [T(br.pts[e.a]), T(br.pts[e.b])];
        return (
          <line key={`e${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={vis ? KONTUR : "#64748b"} strokeWidth={vis ? 2 : 1.4} strokeDasharray={vis ? undefined : "5 4"} />
        );
      })}
      {/* wyróżnione odcinki */}
      {(p.segments ?? []).map((g, i) => {
        const A = P(g.from), B = P(g.to);
        const [a, b] = [T(A), T(B)];
        const przer = g.dash ?? !naWidocznej(A, B);
        return <line key={`s${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={kol(g.color)} strokeWidth={2.8} strokeDasharray={przer ? "7 4" : undefined} strokeLinecap="round" />;
      })}
      {/* kąty proste */}
      {(p.rights ?? []).map((g, i) => {
        const V = P(g.at);
        const u = norm(sub(P(g.from), V)), w = norm(sub(P(g.to), V));
        const d = 11 / s;
        const q1 = T(add(V, mul(u, d))), q2 = T(add(add(V, mul(u, d)), mul(w, d))), q3 = T(add(V, mul(w, d)));
        return <path key={`p${i}`} d={`M${pkt(q1)} L${pkt(q2)} L${pkt(q3)}`} fill="none" stroke={KONTUR} strokeWidth={1.4} />;
      })}
      {/* kąty */}
      {(p.angles ?? []).map((g, i) => {
        const v = T(P(g.at)), a = T(P(g.from)), b = T(P(g.to));
        const ua = norm([a[0] - v[0], a[1] - v[1], 0]), ub = norm([b[0] - v[0], b[1] - v[1], 0]);
        const r = 22;
        const p1 = [v[0] + ua[0] * r, v[1] + ua[1] * r], p2 = [v[0] + ub[0] * r, v[1] + ub[1] * r];
        const krzyz = ua[0] * ub[1] - ua[1] * ub[0];
        const bis = norm([ua[0] + ub[0], ua[1] + ub[1], 0]);
        return (
          <g key={`k${i}`}>
            <path d={`M${p1[0]},${p1[1]} A${r},${r} 0 0 ${krzyz > 0 ? 1 : 0} ${p2[0]},${p2[1]}`} fill="none" stroke={KOLOR.kat} strokeWidth={2.2} />
            {g.label && <Napis x={v[0] + bis[0] * 36} y={v[1] + bis[1] * 36} k={KOLOR.kat}>{g.label}</Napis>}
          </g>
        );
      })}
      {/* podpisy odcinków */}
      {(p.segments ?? []).map((g, i) => {
        if (!g.label) return null;
        const [a, b] = [T(P(g.from)), T(P(g.to))];
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        let n = norm([-(b[1] - a[1]), b[0] - a[0], 0]);
        // podpis po stronie dalszej od środka rysunku
        if ((m[0] - srodek[0]) * n[0] + (m[1] - srodek[1]) * n[1] < 0) n = mul(n, -1);
        const dl = 8 + g.label.length * 3.2;
        return (
          <Napis key={`l${i}`} x={m[0] + n[0] * dl} y={m[1] + n[1] * Math.min(dl, 14)} k={kol(g.color)}>
            {zIndeksem(g.label)}
          </Napis>
        );
      })}
      {/* napisy w punktach */}
      {(p.texts ?? []).map((t, i) => {
        const q = T(P(t.at));
        return <Napis key={`t${i}`} x={q[0]} y={q[1]} k={kol(t.color ?? "k")} size={14} italic={false}>{t.text}</Napis>;
      })}
      {/* podpisy wierzchołków */}
      {etykiety.map((n) => {
        const q = T(P(n));
        let d = norm([q[0] - srodek[0], q[1] - srodek[1], 0]);
        if (!isFinite(d[0]) || Math.hypot(q[0] - srodek[0], q[1] - srodek[1]) < 6) d = [0.6, 0.8, 0];
        return (
          <g key={`v${n}`}>
            <circle cx={q[0]} cy={q[1]} r={2.2} fill={KONTUR} />
            <Napis x={q[0] + d[0] * 13} y={q[1] + d[1] * 13} k={KONTUR} size={14} italic={false}>{nazwa(n)}</Napis>
          </g>
        );
      })}
    </g>
  );
}
