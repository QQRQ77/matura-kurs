"use client";

import { useRef, useState, type ReactNode } from "react";
import { zIndeksem } from "@/components/zIndeksem";
import { add, dot, krawedzie, mul, norm, normalna, sub, type Bryla, type V3 } from "@/lib/bryly3d";

/**
 * Prosta scena 3D w SVG dla widżetów stereometrii: rzut prostokątny, obracanie przeciąganiem
 * (myszą albo palcem), ściany półprzezroczyste, krawędzie niewidoczne przerywane.
 */

export const KOL3 = { r: "#dc2626", h: "#2563eb", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#1e293b", sciana: "#c7d2fe", przekroj: "#fde68a" };

export type Sciana3 = { p: V3[]; fill?: string; op?: number; stroke?: boolean };
export type Odcinek3 = { a: V3; b: V3; color?: string; dash?: boolean; width?: number; label?: string };
export type Punkt3 = { p: V3; text: string; color?: string };
export type Luk3 = { v: V3; a: V3; b: V3; label?: string; r?: number };

type Props = {
  /** Bryła wypukła: jej krawędzie są rysowane automatycznie (niewidoczne przerywane). */
  bryla?: Bryla;
  /** Dodatkowe ściany (np. siatka bryły, zamalowany trójkąt). */
  sciany?: Sciana3[];
  odcinki?: Odcinek3[];
  punkty?: Punkt3[];
  luki?: Luk3[];
  proste?: { v: V3; a: V3; b: V3 }[];
  /** Kąty obrotu na start (radiany). */
  yaw?: number;
  pitch?: number;
  /** Stały rozmiar sceny (jednostki), żeby bryła nie „skakała” przy zmianie suwaków. */
  zasieg?: number;
  srodek?: V3;
  opis: string;
  wysokosc?: number;
  children?: ReactNode;
};

export default function Scena3D({ bryla, sciany = [], odcinki = [], punkty = [], luki = [], proste = [], yaw: y0 = -0.6, pitch: p0 = 0.45, zasieg, srodek, opis, wysokosc = 300 }: Props) {
  const [rot, setRot] = useState({ yaw: y0, pitch: p0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [trzyma, setTrzyma] = useState(false);
  /** Po pierwszym obrocie podpowiedź cichnie: zostaje, ale już się nie rusza. */
  const [obrocono, setObrocono] = useState(false);
  const pusc = () => {
    drag.current = null;
    setTrzyma(false);
  };
  const W = 420, H = wysokosc;

  const wszystkie: V3[] = [...(bryla ? Object.values(bryla.pts) : []), ...sciany.flatMap((s) => s.p), ...odcinki.flatMap((o) => [o.a, o.b])];
  const lo = [0, 1, 2].map((i) => Math.min(...wszystkie.map((p) => p[i])));
  const hi = [0, 1, 2].map((i) => Math.max(...wszystkie.map((p) => p[i])));
  const C: V3 = srodek ?? [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  const R = zasieg ?? Math.max(1e-6, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  const skala = (Math.min(W, H) / 2 - 8) / R;

  const cy = Math.cos(rot.yaw), sy = Math.sin(rot.yaw), cp = Math.cos(rot.pitch), sp = Math.sin(rot.pitch);
  const obroc = (p: V3): V3 => {
    const q = sub(p, C);
    const x1 = q[0] * cy - q[1] * sy, y1 = q[0] * sy + q[1] * cy, z1 = q[2];
    return [x1, z1 * cp + y1 * sp, y1 * cp - z1 * sp]; // [ekran x, ekran y (w górę), głębokość]
  };
  const T = (p: V3): [number, number] => {
    const r = obroc(p);
    return [W / 2 + r[0] * skala, H / 2 - r[1] * skala];
  };
  const glebokosc = (p: V3) => obroc(p)[2];
  const pk = (q: [number, number]) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  const widocznaN = (n: V3) => {
    const x1 = n[0] * sy + n[1] * cy;
    return x1 * cp - n[2] * sp < 0;
  };

  const scianyBryly: Sciana3[] = bryla ? bryla.faces.map((f) => ({ p: f.map((k) => bryla.pts[k]), fill: KOL3.sciana, op: 0.35, stroke: false })) : [];
  const widoczne = bryla ? bryla.faces.map((f) => widocznaN(normalna(bryla, f))) : [];
  const wszystkieSciany = [...scianyBryly, ...sciany].map((s) => ({ ...s, d: s.p.reduce((a, p) => a + glebokosc(p), 0) / s.p.length })).sort((a, b) => b.d - a.d);

  const ekranSrodek: [number, number] = [W / 2, H / 2];

  return (
    <div>
      <PodpowiedzObrotu cicha={obrocono} />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto w-full max-w-lg touch-none select-none rounded-lg bg-white"
        style={{ cursor: trzyma ? "grabbing" : "grab" }}
        role="img"
        aria-label={opis}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY };
          setTrzyma(true);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
          drag.current = { x: e.clientX, y: e.clientY };
          if (dx || dy) setObrocono(true);
          setRot((r) => ({ yaw: r.yaw - dx * 0.01, pitch: Math.max(-0.3, Math.min(1.45, r.pitch + dy * 0.01)) }));
        }}
        onPointerUp={pusc}
        onPointerCancel={pusc}
      >
        <title>{opis}</title>
        {wszystkieSciany.map((s, i) => (
          <polygon key={`s${i}`} points={s.p.map((p) => pk(T(p))).join(" ")} fill={s.fill ?? KOL3.sciana} fillOpacity={s.op ?? 0.35} stroke={s.stroke ? KOL3.k : "none"} strokeWidth={1.6} strokeLinejoin="round" />
        ))}
        {bryla &&
          krawedzie(bryla).map((e, i) => {
            const vis = e.sciany.some((fi) => widoczne[fi]);
            const a = T(bryla.pts[e.a]), b = T(bryla.pts[e.b]);
            return <line key={`e${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={vis ? KOL3.k : "#94a3b8"} strokeWidth={vis ? 2 : 1.3} strokeDasharray={vis ? undefined : "5 4"} />;
          })}
        {proste.map((g, i) => {
          const u = norm(sub(g.a, g.v)), w = norm(sub(g.b, g.v));
          const d = 12 / skala;
          const q1 = T(add(g.v, mul(u, d))), q2 = T(add(add(g.v, mul(u, d)), mul(w, d))), q3 = T(add(g.v, mul(w, d)));
          return <path key={`p${i}`} d={`M${pk(q1)} L${pk(q2)} L${pk(q3)}`} fill="none" stroke={KOL3.k} strokeWidth={1.3} />;
        })}
        {odcinki.map((o, i) => {
          const a = T(o.a), b = T(o.b);
          return <line key={`o${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={o.color ?? KOL3.r} strokeWidth={o.width ?? 3} strokeDasharray={o.dash ? "7 4" : undefined} strokeLinecap="round" />;
        })}
        {luki.map((l, i) => {
          // łuk w 3D: punkty na okręgu między kierunkami a i b
          const u = norm(sub(l.a, l.v)), w0 = norm(sub(l.b, l.v));
          const kat = Math.acos(Math.max(-1, Math.min(1, dot(u, w0))));
          const wp = norm(sub(w0, mul(u, dot(u, w0))));
          const r = (l.r ?? 26) / skala;
          const pts = Array.from({ length: 17 }, (_, j) => {
            const t = (kat * j) / 16;
            return T(add(l.v, add(mul(u, r * Math.cos(t)), mul(wp, r * Math.sin(t)))));
          });
          const sr = T(add(l.v, add(mul(u, r * 1.75 * Math.cos(kat / 2)), mul(wp, r * 1.75 * Math.sin(kat / 2)))));
          return (
            <g key={`l${i}`}>
              <polyline points={pts.map(pk).join(" ")} fill="none" stroke={KOL3.kat} strokeWidth={2.4} />
              {l.label && (
                <text x={sr[0]} y={sr[1]} textAnchor="middle" dominantBaseline="middle" fontSize={16} fontStyle="italic" fill={KOL3.kat} fontFamily="Georgia, serif" paintOrder="stroke" stroke="#fff" strokeWidth={4}>
                  {zIndeksem(l.label)}
                </text>
              )}
            </g>
          );
        })}
        {odcinki.map((o, i) => {
          if (!o.label) return null;
          const a = T(o.a), b = T(o.b);
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          let n = [-(b[1] - a[1]), b[0] - a[0]];
          const d = Math.hypot(n[0], n[1]) || 1;
          n = [n[0] / d, n[1] / d];
          if ((m[0] - ekranSrodek[0]) * n[0] + (m[1] - ekranSrodek[1]) * n[1] < 0) n = [-n[0], -n[1]];
          return (
            <text key={`ol${i}`} x={m[0] + n[0] * 14} y={m[1] + n[1] * 14} textAnchor="middle" dominantBaseline="middle" fontSize={15} fontStyle="italic" fill={o.color ?? KOL3.r} fontFamily="Georgia, serif" paintOrder="stroke" stroke="#fff" strokeWidth={4}>
              {zIndeksem(o.label)}
            </text>
          );
        })}
        {punkty.map((p, i) => {
          const q = T(p.p);
          let d = [q[0] - ekranSrodek[0], q[1] - ekranSrodek[1]];
          const n = Math.hypot(d[0], d[1]);
          d = n < 5 ? [0.7, 0.7] : [d[0] / n, d[1] / n];
          return (
            <g key={`t${i}`}>
              <circle cx={q[0]} cy={q[1]} r={2.5} fill={p.color ?? KOL3.k} />
              <text x={q[0] + d[0] * 13} y={q[1] + d[1] * 13} textAnchor="middle" dominantBaseline="middle" fontSize={14} fill={p.color ?? KOL3.k} fontFamily="Georgia, serif" paintOrder="stroke" stroke="#fff" strokeWidth={4}>
                {p.text}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Widoczna podpowiedź nad rysunkiem, że bryłę można obracać (tekst zależy od tego, czy to mysz, czy ekran dotykowy). */
function PodpowiedzObrotu({ cicha }: { cicha: boolean }) {
  return (
    <p className={`mb-2 flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${cicha ? "border-slate-200 bg-white text-slate-500" : "border-amber-300 bg-amber-100 text-amber-900"}`}>
      <svg viewBox="0 0 32 28" className="h-7 w-8 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8C10 3 22 3 27 8M5 8l.5-5M5 8l5-.5M27 8l-.5-5M27 8l-5-.5" />
        <g className={cicha ? undefined : "reka-obrotu"}>
          <path className="pointer-coarse:hidden" d="M12 11v13l3.4-3 2.2 5 2.6-1.2-2.2-4.8h4.5z" fill="#fff" />
          <path className="hidden pointer-coarse:inline" d="M14 20v-8a1.7 1.7 0 0 1 3.4 0v5l4 .9a2 2 0 0 1 1.6 2.2L22.4 26h-7.8l-3.8-5a1.5 1.5 0 0 1 2.2-2z" fill="#fff" />
        </g>
      </svg>
      <span className="pointer-coarse:hidden">Złap rysunek myszką i obracaj</span>
      <span className="hidden pointer-coarse:inline">Obracaj rysunek palcem</span>
    </p>
  );
}

/** Ramka widżetu stereometrii z tytułem. */
export function RamkaBryly({ tytul, children }: { tytul: string; children: ReactNode }) {
  return (
    <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <p className="font-semibold text-indigo-900">{tytul}</p>
      <div className="mt-3 space-y-3 rounded-lg bg-white p-3 shadow-sm">{children}</div>
    </div>
  );
}

export function Suwak({ nazwa, kolor, min, max, krok = 1, wartosc, zmien, jednostka = "" }: { nazwa: string; kolor: string; min: number; max: number; krok?: number; wartosc: number; zmien: (v: number) => void; jednostka?: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-28 font-semibold" style={{ color: kolor }}>{nazwa}</span>
      <input type="range" min={min} max={max} step={krok} value={wartosc} onChange={(e) => zmien(Number(e.target.value))} className="flex-1" style={{ accentColor: kolor }} />
      <span className="w-12 text-right font-bold">{String(wartosc).replace(".", ",")}{jednostka}</span>
    </label>
  );
}

export function Przyciski<T extends string | number>({ opcje, wybor, zmien }: { opcje: { id: T; nazwa: string }[]; wybor: T; zmien: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {opcje.map((o) => (
        <button key={String(o.id)} type="button" role="tab" aria-selected={o.id === wybor} onClick={() => zmien(o.id)}
          className={`rounded-md border px-3 py-1 text-sm font-semibold ${o.id === wybor ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
          {o.nazwa}
        </button>
      ))}
    </div>
  );
}

/** Liczba po polsku z przecinkiem, zaokrąglona do 2 miejsc. */
export const lp = (v: number, m = 2) => String(Math.round(v * 10 ** m) / 10 ** m).replace(".", ",");
export const stopnie = (rad: number) => (rad * 180) / Math.PI;
