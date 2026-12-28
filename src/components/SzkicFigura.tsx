/**
 * Panel „figura” (używany w Szkic.tsx): płaska figura z punktów, np. trójkąt z podpisanymi bokami i kątami,
 * równoległobok z wysokością, okrąg z kątami i wycinkami, kąt na półokręgu albo kąt w układzie współrzędnych.
 * Kolory: r = bok naprzeciw kąta, h = bok przy kącie, l = najdłuższy bok, kat = kąt, wynik = wysokość.
 */
import type { Panel } from "@/lib/typy";

type Para = [number, number];
type Figura = NonNullable<Panel["figura"]>;

const W = 300;
const WYS = 200; // najwięcej miejsca na samą figurę z marginesami
const WYS_KOLA = 250; // to samo, gdy na rysunku jest cały okrąg
const KOLORY: Record<string, string> = { r: "#dc2626", h: "#2563eb", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c", k: "#1e293b", m: "#64748b" };
const kol = (k = "k") => KOLORY[k] ?? KOLORY.k;
const szer = (t: string, z: number) => t.length * z * 0.56;
const minus = (n: number) => String(n).replace("-", "−");

type Napis = { x: number; y: number; t: string; z: number; k: string };
type Uklad = ReturnType<typeof policz>;

/** Kierunek od a do b (wektor jednostkowy) i odległość. */
function kierunek(a: Para, b: Para): [number, number, number] {
  const x = b[0] - a[0], y = b[1] - a[1], n = Math.hypot(x, y) || 1;
  return [x / n, y / n, n];
}

/** Położenie wszystkich elementów przy danych marginesach z lewej (ml) i z prawej (mr). */
function policz(f: Figura, ml: number, mr: number) {
  const { osie, okrag, kola = [] } = f;
  const g = osie ? 20 : 26;
  const dane = Object.values(f.pkt);
  const xs = dane.map((p) => p[0]).concat(osie?.x ?? []);
  const ys = dane.map((p) => p[1]).concat(osie?.y ?? []);
  if (okrag) {
    const s = f.pkt[okrag.s];
    xs.push(s[0] - okrag.r, s[0] + okrag.r);
    ys.push(s[1] + okrag.r);
  }
  for (const q of kola) {
    const s = f.pkt[q.s];
    xs.push(s[0] - q.r, s[0] + q.r);
    ys.push(s[1] - q.r, s[1] + q.r);
  }
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const j = Math.min((W - ml - mr) / (x1 - x0 || 1), ((kola.length ? WYS_KOLA : WYS) - 2 * g) / (y1 - y0 || 1));
  const w = (x1 - x0) * j, h = (y1 - y0) * j;
  const lewy = Math.max(ml, Math.min((W - w) / 2, W - mr - w));
  const X = (x: number) => lewy + (x - x0) * j;
  const Y = (y: number) => g + (y1 - y) * j;
  const P = (k: string): Para => [X(f.pkt[k][0]), Y(f.pkt[k][1])];

  const pole = (f.pole ?? []).map(P);
  const srodek: Para = kola.length === 1 ? P(kola[0].s) : pole.length ? [pole.reduce((a, p) => a + p[0], 0) / pole.length, pole.reduce((a, p) => a + p[1], 0) / pole.length] : [W / 2, Y((y0 + y1) / 2)];
  const napisy: Napis[] = [];

  const katy = (f.katy ?? []).map((q) => {
    const v = P(q.w), a = kierunek(v, P(q.od)), b = kierunek(v, P(q.do));
    const krotszy = Math.min(a[2], b[2]);
    if (q.prosty) {
      const s = Math.min(13, krotszy * 0.35);
      return { d: `M${v[0] + a[0] * s},${v[1] + a[1] * s} L${v[0] + (a[0] + b[0]) * s},${v[1] + (a[1] + b[1]) * s} L${v[0] + b[0] * s},${v[1] + b[1] * s}`, k: kol("k"), prosty: true };
    }
    const k = kol(q.color ?? "kat");
    const pol = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2;
    const r = Math.min(pol > 0.3 ? 26 : 40, krotszy * 0.45) * (q.duzy ? 0.8 : 1);
    const strona = q.duzy ? -1 : 1;
    if (q.label) {
      const [bx, by] = pol < 1.55 ? kierunek([0, 0], [a[0] + b[0], a[1] + b[1]]) : [0, -1];
      const lw = szer(q.label, 15) / 2;
      const d = q.duzy ? r + 6 + Math.abs(bx) * lw + Math.abs(by) * 7 : Math.max(r + 6 + Math.abs(bx) * lw + Math.abs(by) * 7, Math.min((9 + lw * 0.45) / Math.max(Math.sin(pol), 0.12), krotszy * 0.62));
      napisy.push({ x: v[0] + strona * bx * d, y: v[1] + strona * by * d + 5, t: q.label, z: 15, k });
    }
    const obieg = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
    return { d: `M${v[0]},${v[1]} L${v[0] + a[0] * r},${v[1] + a[1] * r} A${r},${r} 0 ${q.duzy ? 1 : 0} ${q.duzy ? 1 - obieg : obieg} ${v[0] + b[0] * r},${v[1] + b[1] * r} Z`, k, prosty: false };
  });

  const boki = (f.boki ?? []).map((q) => {
    const a = P(q.od), b = P(q.do), k = kol(q.color);
    if (q.label) {
      const e = kierunek(a, b);
      let n: Para = [-e[1], e[0]];
      const g = q.gdzie ?? 0.5;
      const m: Para = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g];
      if ((m[0] - srodek[0]) * n[0] + (m[1] - srodek[1]) * n[1] < -0.01) n = [-n[0], -n[1]]; // podpis na zewnątrz figury
      if (q.strona === -1) n = [-n[0], -n[1]];
      const d = 7 + (szer(q.label, 17) / 2) * Math.abs(n[0]) + 8 * Math.abs(n[1]);
      napisy.push({ x: m[0] + n[0] * d, y: m[1] + n[1] * d + 6, t: q.label, z: 17, k });
    }
    return { a, b, k, dash: q.dash };
  });

  for (const n of f.nazwy ?? []) {
    const p = P(n);
    let e = kierunek(srodek, p);
    if (e[0] === 0 && e[1] === 0) {
      // środek okręgu: podpis po stronie, z której nie wychodzą odcinki
      const w = boki.flatMap((q) => [[q.a, q.b], [q.b, q.a]]).filter(([a]) => Math.hypot(a[0] - p[0], a[1] - p[1]) < 0.5).map(([a, b]) => kierunek(a, b));
      const s: Para = [-w.reduce((a, q) => a + q[0], 0), -w.reduce((a, q) => a + q[1], 0)];
      e = Math.hypot(...s) > 0.15 ? kierunek([0, 0], s) : [0, 1, 1];
    }
    napisy.push({ x: p[0] + e[0] * 15, y: p[1] + e[1] * 14 + 5, t: n, z: 15, k: kol("k") });
  }

  const punkty = (f.punkty ?? []).map((q) => {
    const p = P(q.p), k = kol(q.color ?? "r");
    if (q.label) {
      const lw = szer(q.label, 14) / 2;
      napisy.push({ x: Math.max(lw + 2, Math.min(W - lw - 2, p[0] + (p[0] < X(0) ? -8 : 8))), y: p[1] - 12, t: q.label, z: 14, k });
    }
    return { p, k };
  });

  const okregi = kola.map((q) => ({ s: P(q.s), r: q.r * j, k: kol(q.color ?? "m"), dash: q.dash, pelne: q.pelne }));
  const wycinki = (f.wycinki ?? []).map((q) => {
    const s = P(q.s), a = P(q.od), b = P(q.do), r = Math.hypot(a[0] - s[0], a[1] - s[1]);
    const kat = (Math.atan2(a[1] - s[1], a[0] - s[0]) - Math.atan2(b[1] - s[1], b[0] - s[0]) + 4 * Math.PI) % (2 * Math.PI);
    const luk = `A${r},${r} 0 ${kat > Math.PI ? 1 : 0} 0 ${b[0]},${b[1]}`;
    return { d: q.luk ? `M${a[0]},${a[1]} ${luk}` : `M${s[0]},${s[1]} L${a[0]},${a[1]} ${luk} Z`, k: kol(q.color ?? "wynik"), luk: q.luk };
  });

  // o ile podpisy wystają poza figurę: z tego biorą się marginesy w następnym przebiegu
  const lewo = lewy - Math.min(W, ...napisy.map((t) => t.x - szer(t.t, t.z) / 2));
  const prawo = Math.max(0, ...napisy.map((t) => t.x + szer(t.t, t.z) / 2)) - lewy - w;
  return { X, Y, P, j, pole, katy, boki, punkty, okregi, wycinki, napisy, lewo, prawo, x0, x1, y0, y1, h: g + h + (osie ? 18 : g) };
}

function uklad(f: Figura): Uklad {
  const m = f.osie ? 16 : 26;
  let u = policz(f, m, m);
  for (let i = 0; i < 2; i++) u = policz(f, Math.max(m, u.lewo + 6), Math.max(m, u.prawo + 6));
  return u;
}

export function wymiaryFigury(p: Panel): { w: number; h: number } {
  return { w: W, h: Math.round(p.figura ? uklad(p.figura).h : 60) + (p.caption ? 22 : 0) };
}

/** Liczby całkowite w przedziale [a, b]. */
const calkowite = (a: number, b: number) => Array.from({ length: Math.floor(b) - Math.ceil(a) + 1 }, (_, i) => Math.ceil(a) + i);

function Osie({ u, bezLiczb }: { u: Uklad; bezLiczb?: boolean }) {
  const { X, Y, x0, x1, y0, y1 } = u;
  const co = u.j >= (x0 <= -10 ? 20 : 16) ? 1 : u.j >= 9 ? 2 : 5; // co ile kratek liczba na osi
  const os = { stroke: KOLORY.k, strokeWidth: 1.8 };
  return (
    <g>
      {calkowite(x0, x1).map((i) => <line key={`x${i}`} x1={X(i)} x2={X(i)} y1={Y(y0)} y2={Y(y1)} stroke="#dbe2ea" />)}
      {calkowite(y0, y1).map((i) => <line key={`y${i}`} x1={X(x0)} x2={X(x1)} y1={Y(i)} y2={Y(i)} stroke="#dbe2ea" />)}
      <line x1={X(x0)} x2={X(x1) + 6} y1={Y(0)} y2={Y(0)} {...os} />
      <line x1={X(0)} x2={X(0)} y1={Y(y0)} y2={Y(y1) - 6} {...os} />
      <path d={`M${X(x1) + 12},${Y(0)} l-9,-4.5 v9 Z M${X(0)},${Y(y1) - 12} l-4.5,9 h9 Z`} fill={KOLORY.k} />
      <text x={X(x1) + 6} y={Y(0) + 16} fontSize={14} fill={KOLORY.k}>x</text>
      <text x={X(0) + 11} y={Y(y1) - 3} fontSize={14} fill={KOLORY.k}>y</text>
      {!bezLiczb && calkowite(x0, x1).filter((i) => i && i % co === 0 && i > x0 && i < x1).map((i) => <text key={`a${i}`} x={X(i)} y={Y(0) + 13} fontSize={11} fill={KOLORY.m}>{minus(i)}</text>)}
      {!bezLiczb && calkowite(y0, y1).filter((i) => i && i % co === 0 && i > y0 && i < y1).map((i) => <text key={`b${i}`} x={X(0) - 5} y={Y(i) + 4} fontSize={11} fill={KOLORY.m} textAnchor="end">{minus(i)}</text>)}
    </g>
  );
}

export default function SzkicFigura({ p }: { p: Panel }) {
  const f = p.figura;
  if (!f) return null;
  const u = uklad(f);
  const { h: H } = wymiaryFigury(p);
  const s = f.okrag && u.P(f.okrag.s);
  const R = (f.okrag?.r ?? 0) * u.j;
  return (
    <g fontFamily="system-ui, sans-serif" fontWeight={700} textAnchor="middle">
      <rect x={2} y={2} width={W - 4} height={H - 4} rx={10} fill="#ffffff" stroke="#e2e8f0" />
      {f.osie && <Osie u={u} bezLiczb={f.osie.bezLiczb} />}
      {s && <path d={`M${s[0] - R},${s[1]} A${R},${R} 0 0 1 ${s[0] + R},${s[1]}`} fill="none" stroke="#94a3b8" strokeWidth={2} />}
      {u.okregi.map((q, i) => <circle key={i} cx={q.s[0]} cy={q.s[1]} r={q.r} fill={q.pelne ? q.k : "none"} fillOpacity={0.15} stroke={q.k} strokeWidth={2.4} strokeDasharray={q.dash ? "6 5" : undefined} />)}
      {u.wycinki.map((q, i) => <path key={i} d={q.d} fill={q.luk ? "none" : q.k} fillOpacity={0.25} stroke={q.k} strokeWidth={q.luk ? 5 : 2} strokeLinecap="round" strokeLinejoin="round" />)}
      {u.pole.length > 0 && <polygon points={u.pole.map((q) => q.join(",")).join(" ")} fill={f.osie || f.kola ? "none" : "#eef2ff"} stroke={KOLORY.k} strokeWidth={2} strokeLinejoin="round" />}
      {u.katy.map((q, i) => <path key={i} d={q.d} fill={q.prosty ? "none" : q.k} fillOpacity={0.14} stroke={q.k} strokeWidth={q.prosty ? 1.6 : 2} />)}
      {u.boki.map((q, i) => <line key={i} x1={q.a[0]} y1={q.a[1]} x2={q.b[0]} y2={q.b[1]} stroke={q.k} strokeWidth={3.2} strokeLinecap="round" strokeDasharray={q.dash ? "6 5" : undefined} />)}
      {u.punkty.map((q, i) => <circle key={i} cx={q.p[0]} cy={q.p[1]} r={5} fill={q.k} />)}
      {u.napisy.map((t, i) => <text key={i} x={t.x} y={t.y} fontSize={t.z} fill={t.k} paintOrder="stroke" stroke="#fff" strokeWidth={4} strokeLinejoin="round">{t.t}</text>)}
    </g>
  );
}
