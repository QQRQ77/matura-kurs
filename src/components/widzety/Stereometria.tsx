"use client";

import { useMemo, useState } from "react";
import Md from "@/components/Md";
import { add, cross, dot, krawedzie, len, mul, norm, obrot, sub, wielokat, zbuduj, type V3 } from "@/lib/bryly3d";
import Scena3D, { KOL3, lp, Przyciski, RamkaBryly, stopnie, Suwak, type Luk3, type Odcinek3, type Punkt3, type Sciana3 } from "./Scena3D";

const etykiety = (pts: Record<string, V3>, nazwy: string[]): Punkt3[] => nazwy.map((n) => ({ p: pts[n], text: n }));

/* ------------------------------------------------------------------ 1. Położenie prostych w sześcianie */

type Polozenie = "przecinaja" | "rownolegle" | "skosne" | "skosne-prost";
const NAZWY_POL: { id: Polozenie; nazwa: string }[] = [
  { id: "przecinaja", nazwa: "przecinające się" },
  { id: "rownolegle", nazwa: "równoległe" },
  { id: "skosne", nazwa: "skośne" },
  { id: "skosne-prost", nazwa: "skośne i prostopadłe" },
];
const OPIS_POL: Record<Polozenie, string> = {
  przecinaja: "Proste leżą w jednej płaszczyźnie i mają punkt wspólny.",
  rownolegle: "Proste leżą w jednej płaszczyźnie i nie mają punktu wspólnego (mają ten sam kierunek).",
  skosne: "Nie ma płaszczyzny, która zawiera obie proste: nie są równoległe i się nie przecinają.",
  "skosne-prost": "Proste skośne, ale gdy przesuniesz jedną z nich równolegle tak, by przecięła drugą, tworzą kąt prosty. To „proste prostopadłe nieprzecinające się”.",
};

function polozenie(a: V3, b: V3, c: V3, d: V3): Polozenie {
  const u = sub(b, a), w = sub(d, c);
  const x = cross(u, w);
  if (len(x) < 1e-9) return "rownolegle";
  const objetosc = dot(x, sub(c, a));
  if (Math.abs(objetosc) < 1e-9) return "przecinaja";
  return Math.abs(dot(u, w)) < 1e-9 ? "skosne-prost" : "skosne";
}

export function ProsteWPrzestrzeni() {
  const br = useMemo(() => zbuduj("szescian", 4), []);
  const odc = useMemo(() => {
    const e = krawedzie(br).map((k) => [k.a, k.b]);
    const przek = [["A", "C"], ["B", "D"], ["E", "G"], ["F", "H"], ["A", "F"], ["B", "E"], ["B", "G"], ["C", "F"], ["C", "H"], ["D", "G"], ["A", "H"], ["D", "E"]];
    return [...e, ...przek];
  }, [br]);
  const [para, setPara] = useState<[number, number]>([0, 9]);
  const [odp, setOdp] = useState<Polozenie | null>(null);
  const [wynik, setWynik] = useState({ dobre: 0, wszystkie: 0 });
  const [p1, p2] = [odc[para[0]], odc[para[1]]];
  const P = br.pts;
  const prawda = polozenie(P[p1[0]], P[p1[1]], P[p2[0]], P[p2[1]]);
  const losuj = () => {
    // losujemy tak, żeby każdy rodzaj położenia pojawiał się podobnie często
    const cel = NAZWY_POL[Math.floor(Math.random() * 4)].id;
    for (let t = 0; t < 500; t++) {
      const i = Math.floor(Math.random() * odc.length), j = Math.floor(Math.random() * odc.length);
      if (i === j) continue;
      const q1 = odc[i], q2 = odc[j];
      if (polozenie(P[q1[0]], P[q1[1]], P[q2[0]], P[q2[1]]) === cel) {
        setPara([i, j]);
        setOdp(null);
        return;
      }
    }
  };
  const nazwa = (q: string[]) => q.join("");
  return (
    <RamkaBryly tytul="Położenie dwóch prostych w sześcianie">
      <p className="text-sm">
        Jak położone są proste <b style={{ color: KOL3.r }}>{nazwa(p1)}</b> i <b style={{ color: KOL3.h }}>{nazwa(p2)}</b>?
      </p>
      <Scena3D
        bryla={br}
        odcinki={[
          { a: mul(add(mul(P[p1[0]], 1.35), mul(P[p1[1]], -0.35)), 1), b: add(mul(P[p1[1]], 1.35), mul(P[p1[0]], -0.35)), color: KOL3.r, width: 1.5, dash: true },
          { a: add(mul(P[p2[0]], 1.35), mul(P[p2[1]], -0.35)), b: add(mul(P[p2[1]], 1.35), mul(P[p2[0]], -0.35)), color: KOL3.h, width: 1.5, dash: true },
          { a: P[p1[0]], b: P[p1[1]], color: KOL3.r },
          { a: P[p2[0]], b: P[p2[1]], color: KOL3.h },
        ]}
        punkty={etykiety(P, ["A", "B", "C", "D", "E", "F", "G", "H"])}
        zasieg={4.2}
        opis={`Sześcian ABCDEFGH z zaznaczonymi prostymi ${nazwa(p1)} i ${nazwa(p2)}.`}
      />
      <div className="flex flex-wrap gap-2">
        {NAZWY_POL.map((o) => (
          <button key={o.id} type="button" disabled={odp !== null} onClick={() => { setOdp(o.id); setWynik((w) => ({ dobre: w.dobre + (o.id === prawda ? 1 : 0), wszystkie: w.wszystkie + 1 })); }}
            className={`rounded-md border px-3 py-1 text-sm font-semibold ${odp === null ? "border-slate-300 bg-white hover:bg-slate-50" : o.id === prawda ? "border-green-600 bg-green-600 text-white" : o.id === odp ? "border-red-600 bg-red-50 text-red-700" : "border-slate-200 bg-white text-slate-400"}`}>
            {o.nazwa}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="text-sm">
        {odp && (
          <p className={odp === prawda ? "text-green-800" : "text-red-800"}>
            {odp === prawda ? "Dobrze! " : `Nie. Te proste są ${NAZWY_POL.find((o) => o.id === prawda)!.nazwa}. `}
            {OPIS_POL[prawda]}
          </p>
        )}
        <p className="mt-1 text-slate-600">Wynik: {wynik.dobre} z {wynik.wszystkie}</p>
      </div>
      <button type="button" onClick={losuj} className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700">Następna para</button>
    </RamkaBryly>
  );
}

/* ------------------------------------------------------------------ 2. Kąt dwuścienny */

export function KatDwuscienny() {
  const [fi, setFi] = useState(60);
  const [zle, setZle] = useState(false);
  const t = (fi * Math.PI) / 180;
  const L = 5, D = 3.2;
  const A: V3 = [0, 0, 0], B: V3 = [L, 0, 0];
  const kier: V3 = [0, Math.cos(t), Math.sin(t)];
  const sciana1: Sciana3 = { p: [A, B, [L, D, 0], [0, D, 0]], fill: "#bfdbfe", op: 0.55, stroke: true };
  const sciana2: Sciana3 = { p: [A, B, add(B, mul(kier, D)), add(A, mul(kier, D))], fill: "#bbf7d0", op: 0.55, stroke: true };
  const P: V3 = [L / 2, 0, 0];
  const odc: Odcinek3[] = [
    { a: A, b: B, color: KOL3.k, width: 3.5 },
    { a: P, b: add(P, [0, 2.4, 0]), color: KOL3.h },
    { a: P, b: add(P, mul(kier, 2.4)), color: KOL3.l },
  ];
  const luki: Luk3[] = [{ v: P, a: add(P, [0, 1, 0]), b: add(P, kier), label: "φ", r: 30 }];
  if (zle) {
    const Q: V3 = add([1.2, 0, 0], [0, 0, 0]);
    odc.push({ a: Q, b: add(Q, [2.2, 2.2, 0]), color: KOL3.r, dash: true }, { a: Q, b: add(Q, add([1.4, 0, 0], mul(kier, 2.2))), color: KOL3.r, dash: true });
  }
  return (
    <RamkaBryly tytul="Kąt dwuścienny: kąt między dwiema półpłaszczyznami">
      <Suwak nazwa="rozwarcie φ" kolor={KOL3.kat} min={10} max={170} wartosc={fi} zmien={setFi} jednostka="°" />
      <Scena3D sciany={[sciana1, sciana2]} odcinki={odc} luki={luki} proste={[{ v: P, a: add(P, [1, 0, 0]), b: add(P, [0, 1, 0]) }, { v: P, a: add(P, [1, 0, 0]), b: add(P, kier) }]} yaw={-0.35} pitch={0.35} zasieg={3.6} srodek={[L / 2, 0.8, 1]} opis={`Dwie półpłaszczyzny o wspólnej krawędzi tworzące kąt dwuścienny ${fi} stopni.`} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={zle} onChange={(e) => setZle(e.target.checked)} /> Pokaż ramiona, które <b>nie</b> są prostopadłe do krawędzi
      </label>
      <div aria-live="polite" className="space-y-1 text-sm">
        <p>
          Z jednego punktu krawędzi prowadzimy w obu ścianach odcinki <b>prostopadłe do krawędzi</b> (<span style={{ color: KOL3.h }}>niebieski</span> i <span style={{ color: KOL3.l }}>zielony</span>). Kąt między nimi to kąt dwuścienny: <b>φ = {fi}°</b>.
        </p>
        {zle && <p className="text-red-800">Czerwone odcinki nie są prostopadłe do krawędzi, więc kąt między nimi nie jest kątem dwuściennym (zwykle wychodzi inny).</p>}
      </div>
    </RamkaBryly>
  );
}

/* ------------------------------------------------------------------ 3. Kąty w prostopadłościanie */

export function KatyProstopadloscianu() {
  const [tryb, setTryb] = useState<"bryla" | "sciana">("bryla");
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [H, setH] = useState(5);
  const br = zbuduj("prostopadloscian", a, b, H);
  const P = br.pts;
  let odc: Odcinek3[], luk: Luk3, prosty, tr: V3[], tekst: string;
  if (tryb === "bryla") {
    const dp = Math.hypot(a, b), d = Math.hypot(dp, H), al = stopnie(Math.atan2(H, dp));
    odc = [{ a: P.A, b: P.C, color: KOL3.l, label: "d_p" }, { a: P.C, b: P.G, color: KOL3.h, label: "H" }, { a: P.A, b: P.G, color: KOL3.r, label: "d" }];
    luk = { v: P.A, a: P.C, b: P.G, label: "α" };
    prosty = { v: P.C, a: P.A, b: P.G };
    tr = [P.A, P.C, P.G];
    tekst =
      `Przekątna bryły $AG$ i jej rzut na podstawę, czyli przekątna podstawy $AC$, tworzą kąt $\\alpha$.\n\n` +
      `$d_p=\\sqrt{${a}^2+${b}^2}\\approx${lp(dp)}$, $\\quad d=\\sqrt{d_p^2+H^2}=\\sqrt{${a * a + b * b + H * H}}\\approx${lp(d)}$\n\n` +
      `$\\operatorname{tg}\\alpha=\\frac{H}{d_p}\\approx\\frac{${H}}{${lp(dp)}}\\approx${lp(H / dp, 3)}$, $\\quad\\alpha\\approx${lp(al, 1)}^\\circ$`;
  } else {
    const d = Math.hypot(b, H), al = stopnie(Math.atan2(H, b));
    odc = [{ a: P.B, b: P.C, color: KOL3.l, label: "b" }, { a: P.C, b: P.G, color: KOL3.h, label: "H" }, { a: P.B, b: P.G, color: KOL3.r, label: "d_s" }];
    luk = { v: P.B, a: P.C, b: P.G, label: "α" };
    prosty = { v: P.C, a: P.B, b: P.G };
    tr = [P.B, P.C, P.G];
    tekst =
      `Przekątna ściany bocznej $BG$ leży w ścianie $BCGF$. Z podstawą tworzy kąt $\\alpha$ przy krawędzi $BC$.\n\n` +
      `$d_s=\\sqrt{${b}^2+${H}^2}\\approx${lp(d)}$, $\\quad\\operatorname{tg}\\alpha=\\frac{H}{b}=\\frac{${H}}{${b}}\\approx${lp(H / b, 3)}$, $\\quad\\alpha\\approx${lp(al, 1)}^\\circ$`;
  }
  return (
    <RamkaBryly tytul="Kąt nachylenia przekątnej do podstawy">
      <Przyciski opcje={[{ id: "bryla", nazwa: "przekątna bryły" }, { id: "sciana", nazwa: "przekątna ściany bocznej" }]} wybor={tryb} zmien={setTryb} />
      <Suwak nazwa="a (długość)" kolor={KOL3.k} min={1} max={8} wartosc={a} zmien={setA} />
      <Suwak nazwa="b (szerokość)" kolor={KOL3.l} min={1} max={8} wartosc={b} zmien={setB} />
      <Suwak nazwa="H (wysokość)" kolor={KOL3.h} min={1} max={8} wartosc={H} zmien={setH} />
      <Scena3D bryla={br} sciany={[{ p: tr, fill: KOL3.przekroj, op: 0.75 }]} odcinki={odc} luki={[luk]} proste={[prosty]} punkty={etykiety(P, ["A", "B", "C", "D", "E", "F", "G", "H"])} zasieg={Math.hypot(a, b, H) / 2 + 0.6} srodek={[a / 2, b / 2, H / 2]} opis="Prostopadłościan z zaznaczonym trójkątem prostokątnym i kątem nachylenia przekątnej." />
      <div aria-live="polite" className="text-sm"><Md>{tekst}</Md></div>
    </RamkaBryly>
  );
}

/* ------------------------------------------------------------------ 4. Siatka graniastosłupa i ostrosłupa */

const POLE_PODSTAWY: Record<number, { tex: string; f: (a: number) => number }> = {
  3: { tex: "\\frac{a^2\\sqrt3}{4}", f: (a) => (a * a * Math.sqrt(3)) / 4 },
  4: { tex: "a^2", f: (a) => a * a },
  6: { tex: "\\frac{3a^2\\sqrt3}{2}", f: (a) => (3 * a * a * Math.sqrt(3)) / 2 },
};

export function SiatkaBryly({ rodzaj: start = "graniastoslup" }: { rodzaj?: "graniastoslup" | "ostroslup" }) {
  const [rodzaj, setRodzaj] = useState(start);
  const [n, setN] = useState(4);
  const [a, setA] = useState(3);
  const [H, setH] = useState(4);
  const [t, setT] = useState(0);
  const baza = wielokat(n, a).map(([x, y]) => [x, y, 0] as V3);
  const sciany: Sciana3[] = [{ p: baza, fill: "#fde68a", op: 0.85, stroke: true }];
  let pb: number, hb = 0;
  const pp = POLE_PODSTAWY[n].f(a);
  const rr = a / (2 * Math.tan(Math.PI / n)); // promień okręgu wpisanego w podstawę
  for (let i = 0; i < n; i++) {
    const A = baza[i], B = baza[(i + 1) % n];
    const u = norm(sub(B, A));
    if (rodzaj === "graniastoslup") {
      const kat = (t * Math.PI) / 2;
      const gora = [add(B, [0, 0, H]), add(A, [0, 0, H])];
      const sc = [A, B, ...gora].map((p) => obrot(p, A, u, kat));
      sciany.push({ p: sc, fill: "#bfdbfe", op: 0.85, stroke: true });
      if (i === 0) {
        const pokrywa = baza.map((p) => add(p, [0, 0, H]));
        const At = add(A, [0, 0, H]);
        const p1 = pokrywa.map((p) => obrot(p, At, u, kat));
        sciany.push({ p: p1.map((p) => obrot(p, A, u, kat)), fill: "#fde68a", op: 0.85, stroke: true });
      }
    } else {
      const delta = Math.atan2(H, rr);
      const kat = t * (Math.PI - delta);
      const S: V3 = [0, 0, H];
      sciany.push({ p: [A, B, obrot(S, A, u, kat)], fill: "#bfdbfe", op: 0.85, stroke: true });
    }
  }
  if (rodzaj === "graniastoslup") pb = n * a * H;
  else {
    hb = Math.hypot(H, rr);
    pb = (n * a * hb) / 2;
  }
  const pc = rodzaj === "graniastoslup" ? 2 * pp + pb : pp + pb;
  const tekst =
    rodzaj === "graniastoslup"
      ? `Siatka: **2 podstawy** (żółte) i **${n} prostokątów** ${a} × ${H} (niebieskie).\n\n` +
        `$P_p=${POLE_PODSTAWY[n].tex}\\approx${lp(pp)}$, $\\quad P_b=${n}\\cdot${a}\\cdot${H}=${n * a * H}$\n\n` +
        `$P_c=2P_p+P_b\\approx2\\cdot${lp(pp)}+${pb}=${lp(pc)}$`
      : `Siatka: **1 podstawa** (żółta) i **${n} trójkąty równoramienne** o podstawie ${a} i wysokości $h_b$ (niebieskie).\n\n` +
        `$h_b=\\sqrt{H^2+r^2}\\approx${lp(hb)}$ ($r$ – odległość środka podstawy od jej boku)\n\n` +
        `$P_p=${POLE_PODSTAWY[n].tex}\\approx${lp(pp)}$, $\\quad P_b=${n}\\cdot\\frac12\\cdot${a}\\cdot h_b\\approx${lp(pb)}$\n\n` +
        `$P_c=P_p+P_b\\approx${lp(pc)}$`;
  const R0 = a / (2 * Math.sin(Math.PI / n));
  const zasieg = rodzaj === "graniastoslup" ? Math.max(Math.hypot(R0, H / 2) + 0.3, (R0 + H) * t + 0.5 + (t > 0.5 ? H * (t - 0.5) * 1.4 : 0)) : Math.max(Math.hypot(R0, H / 2) + 0.3, (rr + Math.hypot(H, rr)) * t + 0.5);
  return (
    <RamkaBryly tytul={rodzaj === "graniastoslup" ? "Siatka graniastosłupa prawidłowego" : "Siatka ostrosłupa prawidłowego"}>
      <Przyciski opcje={[{ id: "graniastoslup", nazwa: "graniastosłup" }, { id: "ostroslup", nazwa: "ostrosłup" }]} wybor={rodzaj} zmien={setRodzaj} />
      <Przyciski opcje={[{ id: 3, nazwa: "trójkątny" }, { id: 4, nazwa: "czworokątny" }, { id: 6, nazwa: "sześciokątny" }]} wybor={n} zmien={setN} />
      <Suwak nazwa="krawędź a" kolor={KOL3.r} min={1} max={6} wartosc={a} zmien={setA} />
      <Suwak nazwa="wysokość H" kolor={KOL3.h} min={1} max={8} wartosc={H} zmien={setH} />
      <Suwak nazwa="rozłóż" kolor={KOL3.kat} min={0} max={100} krok={5} wartosc={Math.round(t * 100)} zmien={(v) => setT(v / 100)} jednostka="%" />
      <Scena3D sciany={sciany} odcinki={[]} zasieg={zasieg} pitch={0.85} srodek={[0, 0, rodzaj === "graniastoslup" ? H * (1 - t) * 0.5 : H * (1 - t) * 0.4]} opis={`Siatka bryły rozłożona w ${Math.round(t * 100)} procentach.`} />
      <div aria-live="polite" className="text-sm"><Md>{tekst}</Md></div>
    </RamkaBryly>
  );
}

/* ------------------------------------------------------------------ 5. Trójkąty i kąty w ostrosłupie */

type TrybOstr = "krawedz" | "sciana" | "trojkat";

export function OstroslupKaty({ tryb: start = "krawedz" }: { tryb?: TrybOstr }) {
  const [tryb, setTryb] = useState<TrybOstr>(start);
  const [n, setN] = useState(4);
  const [a, setA] = useState(4);
  const [H, setH] = useState(4);
  const rodz = n === 3 ? "ostroslup3" : n === 4 ? "ostroslup4" : "ostroslup6";
  const br = zbuduj(rodz, a, undefined, H);
  const P = br.pts;
  const E: V3 = mul(add(P.B, P.C), 0.5);
  const R = len(P.B), r = len(E), b = Math.hypot(H, R), hb = Math.hypot(H, r);
  const lit = ["A", "B", "C", "D", "E", "F"].slice(0, n);
  let odc: Odcinek3[], luk: Luk3 | null, prost, tr: V3[], tekst: string;
  const Rtex = n === 4 ? "\\frac{a\\sqrt2}{2}" : n === 3 ? "\\frac{a\\sqrt3}{3}" : "a";
  const rtex = n === 4 ? "\\frac a2" : n === 3 ? "\\frac{a\\sqrt3}{6}" : "\\frac{a\\sqrt3}{2}";
  if (tryb === "krawedz") {
    odc = [{ a: P.S, b: P.O, color: KOL3.h, label: "H", dash: true }, { a: P.O, b: P.B, color: KOL3.l, label: "R", dash: true }, { a: P.S, b: P.B, color: KOL3.r, label: "b" }];
    luk = { v: P.B, a: P.O, b: P.S, label: "α" };
    prost = { v: P.O, a: P.B, b: P.S };
    tr = [P.S, P.O, P.B];
    tekst =
      `**Kąt nachylenia krawędzi bocznej do podstawy** leży w trójkącie $SOB$: wysokość $H$, odcinek $R$ od środka podstawy do wierzchołka i krawędź boczna $b$.\n\n` +
      `$R=${Rtex}\\approx${lp(R)}$, $\\quad b=\\sqrt{H^2+R^2}\\approx${lp(b)}$\n\n` +
      `$\\operatorname{tg}\\alpha=\\frac{H}{R}\\approx${lp(H / R, 3)}$, $\\quad\\alpha\\approx${lp(stopnie(Math.atan2(H, R)), 1)}^\\circ$`;
  } else if (tryb === "sciana") {
    odc = [{ a: P.S, b: P.O, color: KOL3.h, label: "H", dash: true }, { a: P.O, b: E, color: KOL3.l, label: "r", dash: true }, { a: P.S, b: E, color: KOL3.r, label: "h_b" }];
    luk = { v: E, a: P.O, b: P.S, label: "β" };
    prost = { v: P.O, a: E, b: P.S };
    tr = [P.S, P.O, E];
    tekst =
      `**Kąt nachylenia ściany bocznej do podstawy** leży w trójkącie $SOE$, gdzie $E$ to środek krawędzi $BC$: wysokość $H$, odcinek $r$ od środka podstawy do środka boku i wysokość ściany bocznej $h_b$.\n\n` +
      `$r=${rtex}\\approx${lp(r)}$, $\\quad h_b=\\sqrt{H^2+r^2}\\approx${lp(hb)}$\n\n` +
      `$\\operatorname{tg}\\beta=\\frac{H}{r}\\approx${lp(H / r, 3)}$, $\\quad\\beta\\approx${lp(stopnie(Math.atan2(H, r)), 1)}^\\circ$`;
  } else {
    odc = [{ a: E, b: P.C, color: KOL3.l, label: "a/2" }, { a: P.S, b: E, color: KOL3.r, label: "h_b" }, { a: P.S, b: P.C, color: KOL3.h, label: "b" }];
    luk = { v: P.C, a: E, b: P.S, label: "γ" };
    prost = { v: E, a: P.C, b: P.S };
    tr = [P.S, E, P.C];
    tekst =
      `**Trójkąt w ścianie bocznej** $SEC$: połowa krawędzi podstawy $\\frac a2$, wysokość ściany $h_b$ i krawędź boczna $b$. Łączy wysokość ściany z krawędzią boczną.\n\n` +
      `$b^2=h_b^2+\\left(\\frac a2\\right)^2$: $\\quad ${lp(b)}^2\\approx${lp(hb)}^2+${lp(a / 2)}^2$\n\n` +
      `Kąt $\\gamma$ przy podstawie ściany: $\\cos\\gamma=\\frac{a/2}{b}\\approx${lp(a / 2 / b, 3)}$, $\\gamma\\approx${lp(stopnie(Math.acos(a / 2 / b)), 1)}^\\circ$`;
  }
  return (
    <RamkaBryly tytul="Trzy trójkąty prostokątne w ostrosłupie prawidłowym">
      <Przyciski opcje={[{ id: "krawedz", nazwa: "krawędź boczna" }, { id: "sciana", nazwa: "ściana boczna" }, { id: "trojkat", nazwa: "trójkąt w ścianie" }]} wybor={tryb} zmien={setTryb} />
      <Przyciski opcje={[{ id: 3, nazwa: "trójkątny" }, { id: 4, nazwa: "czworokątny" }, { id: 6, nazwa: "sześciokątny" }]} wybor={n} zmien={setN} />
      <Suwak nazwa="krawędź a" kolor={KOL3.k} min={1} max={8} wartosc={a} zmien={setA} />
      <Suwak nazwa="wysokość H" kolor={KOL3.h} min={1} max={8} wartosc={H} zmien={setH} />
      <Scena3D bryla={br} sciany={[{ p: tr, fill: KOL3.przekroj, op: 0.8 }]} odcinki={odc} luki={luk ? [luk] : []} proste={[prost]} punkty={[...etykiety(P, [...lit, "S", "O"]), { p: E, text: "E" }]} zasieg={Math.max(H / 2 + 0.8, a * 0.8)} srodek={[0, 0, H / 2]} pitch={0.5} yaw={-0.35} opis="Ostrosłup prawidłowy z zaznaczonym trójkątem prostokątnym i kątem." />
      <div aria-live="polite" className="text-sm"><Md>{tekst}</Md></div>
    </RamkaBryly>
  );
}

/* ------------------------------------------------------------------ 6. Bryły podobne */

export function BrylyPodobne() {
  const [k, setK] = useState(2);
  const sciany: Sciana3[] = [];
  const kw = (o: V3, u: V3, w: V3) => [o, add(o, u), add(add(o, u), w), add(o, w)];
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++) {
      const s = { fill: "#c7d2fe", op: 0.95, stroke: true };
      sciany.push({ ...s, p: kw([i, 0, j], [1, 0, 0], [0, 0, 1]) }, { ...s, p: kw([i, k, j], [1, 0, 0], [0, 0, 1]) });
      sciany.push({ ...s, p: kw([0, i, j], [0, 1, 0], [0, 0, 1]) }, { ...s, p: kw([k, i, j], [0, 1, 0], [0, 0, 1]) });
      sciany.push({ ...s, p: kw([i, j, 0], [1, 0, 0], [0, 1, 0]) }, { ...s, p: kw([i, j, k], [1, 0, 0], [0, 1, 0]), fill: "#a5b4fc" });
    }
  // mały sześcian obok (skala 1)
  const m: V3 = [-2.2, 0, 0];
  for (const [o, u, w] of [[[0, 0, 0], [1, 0, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]] as V3[][])
    sciany.push({ p: kw(add(m, o), u, w), fill: "#fde68a", op: 0.95, stroke: true });
  const tekst =
    `Duży sześcian ma krawędź **${k} razy** dłuższą od małego (skala podobieństwa $k=${k}$).\n\n` +
    `- każda krawędź: $\\times${k}$\n- pole powierzchni: $\\times k^2=${k * k}$ (na każdej ścianie ${k * k} kwadraciki)\n- objętość: $\\times k^3=${k ** 3}$ (w środku ${k ** 3} małe sześciany)`;
  return (
    <RamkaBryly tytul="Bryły podobne: skala k, pola k², objętości k³">
      <Suwak nazwa="skala k" kolor={KOL3.kat} min={1} max={4} wartosc={k} zmien={setK} />
      <Scena3D sciany={sciany} zasieg={Math.max(2.6, k * 0.95 + 0.8)} srodek={[k / 2 - 0.9, k / 2, k / 2]} yaw={-0.5} pitch={0.5} opis={`Mały sześcian i duży sześcian w skali ${k}, zbudowany z ${k ** 3} małych sześcianów.`} />
      <div aria-live="polite" className="text-sm"><Md>{tekst}</Md></div>
    </RamkaBryly>
  );
}
