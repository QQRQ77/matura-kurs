"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animacja powstawania bryły obrotowej.
 * Figura jest wielokątem w układzie (x, y), gdzie oś obrotu to prosta x = 0.
 * Obrót wokół osi: punkt (x, y) -> (x cos θ, y, x sin θ), potem rzut z lekkim pochyleniem kamery.
 * Przy szybkim obrocie rysujemy „smugę” kolejnych położeń figury, która w końcu wypełnia całą bryłę.
 */

type Pkt = [number, number];
type Os = { id: string; nazwa: string; punkty: Pkt[]; wynik: string };
type Figura = { id: string; nazwa: string; osie: Os[] };

const polkole: Pkt[] = Array.from({ length: 41 }, (_, i) => {
  const t = (Math.PI * i) / 40;
  return [3 * Math.sin(t), 3 - 3 * Math.cos(t)] as Pkt;
});

const kolo = (srodekX: number, r = 3): Pkt[] =>
  Array.from({ length: 72 }, (_, i) => {
    const t = (2 * Math.PI * i) / 72;
    return [srodekX + r * Math.cos(t), r + r * Math.sin(t)] as Pkt;
  });

const polelipsa: Pkt[] = Array.from({ length: 41 }, (_, i) => {
  const t = (Math.PI * i) / 40;
  return [2 * Math.sin(t), 4 - 4 * Math.cos(t)] as Pkt;
});

const parabola: Pkt[] = [
  ...Array.from({ length: 31 }, (_, i) => {
    const x = (3 * i) / 30;
    return [x, (x * x) / 2] as Pkt;
  }),
  [0, 4.5],
];

/** Ciekawostki: bryły obrotowe spoza programu matury podstawowej. */
const CIEKAWOSTKI: Figura[] = [
  {
    id: "torus",
    nazwa: "Torus (oponka)",
    osie: [{ id: "a", nazwa: "koło odsunięte od osi", punkty: kolo(5, 2), wynik: "Torus: tak wygląda dętka, donut albo koło ratunkowe." }],
  },
  {
    id: "jablko",
    nazwa: "Torus bez otworu",
    osie: [{ id: "a", nazwa: "koło styczne do osi", punkty: kolo(3, 3), wynik: "Torus bez otworu: przypomina jabłko lub pączek." }],
  },
  {
    id: "rura",
    nazwa: "Rura (pierścień)",
    osie: [
      {
        id: "a",
        nazwa: "prostokąt odsunięty od osi",
        punkty: [[2, 0], [4, 0], [4, 5], [2, 5]],
        wynik: "Rura: walec R = 4 z wydrążonym walcem r = 2. Objętość: πR²h − πr²h.",
      },
    ],
  },
  {
    id: "sciety",
    nazwa: "Stożek ścięty",
    osie: [
      {
        id: "a",
        nazwa: "trapez prostokątny wokół krótszego ramienia",
        punkty: [[0, 0], [4, 0], [2, 4], [0, 4]],
        wynik: "Stożek ścięty: kształt wiadra, doniczki albo abażuru.",
      },
    ],
  },
  {
    id: "paraboloida",
    nazwa: "Paraboloida",
    osie: [{ id: "a", nazwa: "obszar nad parabolą", punkty: parabola, wynik: "Paraboloida: kształt anteny satelitarnej i lustra w reflektorze." }],
  },
  {
    id: "elipsoida",
    nazwa: "Elipsoida",
    osie: [{ id: "a", nazwa: "półelipsa wokół dłuższej osi", punkty: polelipsa, wynik: "Elipsoida obrotowa: kształt piłki do rugby albo jajka." }],
  },
];


const FIGURY_MATURA: Figura[] = [
  {
    id: "prostokat",
    nazwa: "Prostokąt 3 × 5",
    osie: [
      { id: "bok5", nazwa: "wokół boku długości 5", punkty: [[0, 0], [3, 0], [3, 5], [0, 5]], wynik: "Walec: r = 3, h = 5" },
      { id: "bok3", nazwa: "wokół boku długości 3", punkty: [[0, 0], [5, 0], [5, 3], [0, 3]], wynik: "Walec: r = 5, h = 3" },
      { id: "sym", nazwa: "wokół osi symetrii", punkty: [[-1.5, 0], [1.5, 0], [1.5, 5], [-1.5, 5]], wynik: "Walec: r = 1,5, h = 5" },
    ],
  },
  {
    id: "prostokat-lezacy",
    nazwa: "Prostokąt 5 × 3 (leżący)",
    osie: [
      { id: "lewy", nazwa: "wokół lewego boku (długości 3)", punkty: [[0, 0], [5, 0], [5, 3], [0, 3]], wynik: "Walec: r = 5, h = 3" },
      { id: "sym", nazwa: "wokół pionowej osi symetrii", punkty: [[-2.5, 0], [2.5, 0], [2.5, 3], [-2.5, 3]], wynik: "Walec: r = 2,5, h = 3" },
    ],
  },
  {
    id: "trojkat",
    nazwa: "Trójkąt prostokątny 3, 4, 5",
    osie: [
      { id: "p4", nazwa: "wokół przyprostokątnej 4", punkty: [[0, 0], [3, 0], [0, 4]], wynik: "Stożek: r = 3, h = 4, l = 5" },
      { id: "p3", nazwa: "wokół przyprostokątnej 3", punkty: [[0, 0], [4, 0], [0, 3]], wynik: "Stożek: r = 4, h = 3, l = 5" },
      {
        id: "przec",
        nazwa: "wokół przeciwprostokątnej",
        punkty: [[0, 0], [2.4, 1.8], [0, 5]],
        wynik: "Dwa stożki o wspólnej podstawie: r = 2,4, wysokości 1,8 i 3,2",
      },
    ],
  },
  {
    id: "trojkat-stojacy",
    nazwa: "Trójkąt prostokątny 5, 12, 13 (stojący)",
    osie: [
      { id: "p12", nazwa: "wokół pionowej przyprostokątnej (długości 12)", punkty: [[0, 0], [5, 0], [0, 12]], wynik: "Stożek: r = 5, h = 12, l = 13 (wysoki i smukły)" },
    ],
  },
  {
    id: "trojkat-lezacy",
    nazwa: "Trójkąt prostokątny 5, 12, 13 (leżący)",
    osie: [
      { id: "p5", nazwa: "wokół pionowej przyprostokątnej (długości 5)", punkty: [[0, 0], [12, 0], [0, 5]], wynik: "Stożek: r = 12, h = 5, l = 13 (niski i szeroki)" },
    ],
  },
  {
    id: "rownoramienny",
    nazwa: "Trójkąt równoramienny (podstawa 6, wysokość 4)",
    osie: [{ id: "sym", nazwa: "wokół osi symetrii", punkty: [[-3, 0], [3, 0], [0, 4]], wynik: "Stożek: r = 3, h = 4, l = 5" }],
  },
  {
    id: "polkole",
    nazwa: "Półkole o promieniu 3",
    osie: [{ id: "sr", nazwa: "wokół średnicy", punkty: polkole, wynik: "Kula: r = 3" }],
  },
  {
    id: "kolo",
    nazwa: "Koło o promieniu 3",
    osie: [
      { id: "sr", nazwa: "wokół średnicy", punkty: kolo(0), wynik: "Kula: r = 3" },
    ],
  },
];

const ZESTAWY = { matura: FIGURY_MATURA, ciekawostki: CIEKAWOSTKI };

const POCHYLENIE = 0.38; // kąt patrzenia z góry (rad)
const PELNY = 2 * Math.PI;

function predkosc(t: number) {
  // rad/s: zaczyna powoli, potem przyspiesza wykładniczo, maks. 60 rad/s
  return Math.min(60, 0.6 * Math.exp(0.6 * t));
}

export default function BrylaObrotowa({ zestaw = "matura" }: { zestaw?: keyof typeof ZESTAWY }) {
  const FIGURY = ZESTAWY[zestaw];
  const [figuraId, setFiguraId] = useState(FIGURY[0].id);
  const [osId, setOsId] = useState(FIGURY[0].osie[0].id);
  const [stan, setStan] = useState<"stop" | "obrot" | "gotowe">("stop");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const figura = FIGURY.find((f) => f.id === figuraId)!;
  const os = figura.osie.find((o) => o.id === osId) ?? figura.osie[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pts = os.punkty;
    const maxX = Math.max(...pts.map((p) => Math.abs(p[0])));
    const minY = Math.min(...pts.map((p) => p[1]));
    const maxY = Math.max(...pts.map((p) => p[1]));
    const skala = Math.min((W * 0.4) / maxX, (H * 0.8) / (maxY - minY + maxX * 2 * Math.sin(POCHYLENIE)));
    const srodekY = (minY + maxY) / 2;

    const rzut = (x: number, y: number, th: number): Pkt => {
      const X = x * Math.cos(th);
      const Z = x * Math.sin(th);
      const du = X * skala; // w poprzek osi
      const dv = -(y - srodekY) * Math.cos(POCHYLENIE) * skala + Z * Math.sin(POCHYLENIE) * skala; // wzdłuż osi
      return [W / 2 + du, H / 2 + dv];
    };

    const rysujFigure = (th: number) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        const [sx, sy] = rzut(x, y, th);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let theta = 0;
    let t0: number | null = null;
    let ostatni = 0;
    let zgloszoneGotowe = false;

    const klatka = (teraz: number) => {
      let smuga = 0;
      if (stan !== "stop") {
        if (t0 === null) {
          t0 = teraz;
          ostatni = teraz;
        }
        const t = (teraz - t0) / 1000;
        const w = reduceMotion ? 60 : predkosc(t);
        theta += w * ((teraz - ostatni) / 1000);
        ostatni = teraz;
        smuga = reduceMotion ? PELNY : Math.min(PELNY, w * 0.22);
        if (smuga >= PELNY && !zgloszoneGotowe) {
          zgloszoneGotowe = true;
          setStan("gotowe");
        }
      }

      ctx.clearRect(0, 0, W, H);

      // oś obrotu
      ctx.save();
      ctx.strokeStyle = "#7c3aed";
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 5, 2, 5]);
      const zapas = 0.15 * (maxY - minY) + 0.5;
      ctx.beginPath();
      ctx.moveTo(...rzut(0, maxY + zapas, 0));
      ctx.lineTo(...rzut(0, minY - zapas, 0));
      ctx.stroke();
      ctx.restore();

      const pelna = smuga >= PELNY;

      if (pelna) {
        // pełna bryła: równomiernie rozłożone położenia figury (niezależne od chwilowego kąta)
        const K = 180;
        ctx.fillStyle = "#6366f1";
        ctx.globalAlpha = 0.03;
        for (let i = 0; i < K; i++) {
          rysujFigure((PELNY * i) / K);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // kontur bryły: figura w położeniach 0 i π oraz okręgi zakreślane przez wierzchołki
        ctx.strokeStyle = "rgba(30,41,59,0.75)";
        ctx.lineWidth = 1.5;
        for (const th of [0, Math.PI]) {
          rysujFigure(th);
          ctx.stroke();
        }
        // dla figur krzywoliniowych: okręgi zakreślane przez punkty najdalej i najbliżej osi
        const wierzcholki =
          pts.length > 10
            ? [pts.reduce((a, b) => (b[0] > a[0] ? b : a)), pts.reduce((a, b) => (b[0] < a[0] ? b : a))]
            : pts;
        for (const [x, y] of wierzcholki) {
          if (Math.abs(x) < 1e-6) continue;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const [sx, sy] = rzut(x, y, (PELNY * i) / 64);
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }

        // szybko wirująca figura, tylko delikatnie
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        rysujFigure(theta);
        ctx.fill();
      } else {
        // smuga: kolejne położenia figury za obracającą się figurą
        if (smuga > 0.02) {
          const K = Math.max(2, Math.round((smuga / PELNY) * 96));
          ctx.fillStyle = "#6366f1";
          ctx.globalAlpha = Math.min(0.35, 2.2 / K);
          for (let i = 1; i <= K; i++) {
            rysujFigure(theta - (smuga * i) / K);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        // aktualne położenie figury
        ctx.fillStyle = "rgba(99,102,241,0.45)";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 2;
        rysujFigure(theta);
        ctx.fill();
        ctx.stroke();
      }

      if (stan !== "stop") raf = requestAnimationFrame(klatka);
    };

    raf = requestAnimationFrame(klatka);
    return () => cancelAnimationFrame(raf);
    // „gotowe” nie restartuje animacji – zależymy tylko od tego, czy obrót trwa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [os, stan === "stop"]);

  const wybierzFigure = (id: string) => {
    setFiguraId(id);
    setOsId(FIGURY.find((f) => f.id === id)!.osie[0].id);
    setStan("stop");
  };

  const btn = (aktywny: boolean) =>
    `rounded-lg border-2 px-3 py-1.5 text-sm font-medium transition ${
      aktywny ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white hover:border-indigo-400"
    }`;

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
        {zestaw === "ciekawostki" ? "Ciekawostka · animacja" : "Animacja"}
      </p>
      <h3 className="text-lg font-bold">
        {zestaw === "ciekawostki" ? "Inne bryły obrotowe" : "Jak powstaje bryła obrotowa?"}
      </h3>

      <p className="mt-3 text-sm font-semibold text-slate-600">1. Wybierz figurę</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {FIGURY.map((f) => (
          <button key={f.id} type="button" className={btn(f.id === figuraId)} onClick={() => wybierzFigure(f.id)}>
            {f.nazwa}
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-600">2. Wybierz oś obrotu</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {figura.osie.map((o) => (
          <button
            key={o.id}
            type="button"
            className={btn(o.id === os.id)}
            onClick={() => {
              setOsId(o.id);
              setStan("stop");
            }}
          >
            {o.nazwa}
          </button>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        className="mt-4 h-80 w-full rounded-lg bg-slate-50"
        role="img"
        aria-label={`${figura.nazwa} obracany ${os.nazwa}. Powstaje bryła: ${os.wynik}`}
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {stan === "stop" ? (
          <button type="button" onClick={() => setStan("obrot")} className="rounded-lg bg-indigo-700 px-5 py-2 font-semibold text-white">
            ▶ Obracaj
          </button>
        ) : (
          <button type="button" onClick={() => setStan("stop")} className="rounded-lg border-2 border-indigo-700 px-5 py-2 font-semibold text-indigo-700">
            ↺ Od nowa
          </button>
        )}
        <p aria-live="polite" className={`font-semibold ${stan === "gotowe" ? "text-emerald-700" : "text-slate-500"}`}>
          {stan === "gotowe" ? `Powstała bryła. ${os.wynik}` : stan === "obrot" ? "Obracam…" : "Fioletowa linia to oś obrotu."}
        </p>
      </div>
    </div>
  );
}
