/**
 * Rysunki pomocnicze do zadań, generowane z danych (pole `sketch` w przykładzie lub zadaniu).
 * Każdy rysunek to jeden lub kilka paneli obok siebie; proporcje brył wynikają z liczb r i h,
 * a podpisy (np. „r = 3”, „h = ?”) są dowolnym tekstem.
 */
import type { Panel, Szkic as SzkicDane } from "@/lib/typy";

const W = 240; // szerokość panelu
const H = 230; // wysokość panelu
const CX = 120;
const CY = 100;

const kolor = { r: "#dc2626", h: "#2563eb", l: "#16a34a", kat: "#7c3aed", kontur: "#1e293b" };

function Etykieta({ x, y, k, anchor = "middle", children }: { x: number; y: number; k: string; anchor?: "start" | "middle" | "end"; children: string }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={k} fontSize={15} fontStyle="italic" fontFamily="Georgia, 'Times New Roman', serif" paintOrder="stroke" stroke="#fff" strokeWidth={4}>
      {children}
    </text>
  );
}

/** Łuk kąta w wierzchołku v między kierunkami a i b (wektory jednostkowe). */
function Luk({ v, a, b, r = 22, sweep }: { v: [number, number]; a: [number, number]; b: [number, number]; r?: number; sweep: 0 | 1 }) {
  const p1 = [v[0] + a[0] * r, v[1] + a[1] * r];
  const p2 = [v[0] + b[0] * r, v[1] + b[1] * r];
  return <path d={`M${p1[0]},${p1[1]} A${r},${r} 0 0 ${sweep} ${p2[0]},${p2[1]}`} fill="none" stroke={kolor.kat} strokeWidth={2} />;
}

const jedn = (x: number, y: number): [number, number] => {
  const d = Math.hypot(x, y);
  return [x / d, y / d];
};

function Os({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return <line x1={x} y1={y1} x2={x} y2={y2} stroke={kolor.kat} strokeWidth={1.5} strokeDasharray="8 4 2 4" />;
}

function Obrot({ x, y }: { x: number; y: number }) {
  return (
    <>
      <path d={`M${x - 20},${y} A20,6 0 1 0 ${x + 20},${y}`} fill="none" stroke={kolor.kat} strokeWidth={2} />
      <path d={`M${x + 16},${y - 6} L${x + 22},${y + 2} L${x + 12},${y + 2} Z`} fill={kolor.kat} />
    </>
  );
}

function Prosty({ x, y, w = 12 }: { x: number; y: number; w?: number }) {
  return <path d={`M${x},${y - w} L${x + w},${y - w} L${x + w},${y}`} fill="none" stroke={kolor.kontur} strokeWidth={1.5} />;
}

function PanelSvg({ p }: { p: Panel }) {
  const L = p.labels ?? {};
  const r = p.r ?? 3;
  const h = p.h ?? 4;
  const fill = "#eef2ff";
  const przekroj = "#fde68a";

  switch (p.type) {
    case "walec": {
      const s = Math.min(95 / r, 135 / h);
      const R = r * s, Hh = h * s, ry = Math.max(6, R * 0.25);
      const yT = CY - Hh / 2, yB = CY + Hh / 2;
      return (
        <g>
          <path d={`M${CX - R},${yT} L${CX - R},${yB} A${R},${ry} 0 0 0 ${CX + R},${yB} L${CX + R},${yT} Z`} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <path d={`M${CX - R},${yB} A${R},${ry} 0 0 1 ${CX + R},${yB}`} fill="none" stroke={kolor.kontur} strokeWidth={1.5} strokeDasharray="5 4" />
          <ellipse cx={CX} cy={yT} rx={R} ry={ry} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <line x1={CX} y1={yT} x2={CX} y2={yB} stroke={kolor.h} strokeWidth={2.5} strokeDasharray="6 4" />
          <line x1={CX} y1={yB} x2={CX + R} y2={yB} stroke={kolor.r} strokeWidth={2.5} />
          <circle cx={CX} cy={yB} r={3} fill={kolor.kontur} />
          {L.h && <Etykieta x={CX + 6} y={CY + 5} k={kolor.h} anchor="start">{L.h}</Etykieta>}
          {L.r && <Etykieta x={CX + R / 2} y={Math.min(yB + ry + 16, 204)} k={kolor.r}>{L.r}</Etykieta>}
        </g>
      );
    }
    case "stozek": {
      const s = Math.min(105 / r, 140 / h);
      const R = r * s, Hh = h * s, ry = Math.max(6, R * 0.25);
      const yT = CY - Hh / 2, yB = CY + Hh / 2;
      const v: [number, number] = [CX + R, yB];
      return (
        <g>
          <path d={`M${CX},${yT} L${CX - R},${yB} A${R},${ry} 0 0 0 ${CX + R},${yB} Z`} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <path d={`M${CX - R},${yB} A${R},${ry} 0 0 1 ${CX + R},${yB}`} fill="none" stroke={kolor.kontur} strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={CX} y1={yT} x2={CX + R} y2={yB} stroke={kolor.l} strokeWidth={2.5} />
          <line x1={CX} y1={yT} x2={CX} y2={yB} stroke={kolor.h} strokeWidth={2.5} strokeDasharray="6 4" />
          <line x1={CX} y1={yB} x2={CX + R} y2={yB} stroke={kolor.r} strokeWidth={2.5} />
          <circle cx={CX} cy={yB} r={3} fill={kolor.kontur} />
          {L.alpha && <Luk v={v} a={[-1, 0]} b={jedn(-R, -Hh)} sweep={1} />}
          {L.alpha && <Etykieta x={CX + R - 30} y={yB - 6} k={kolor.kat} anchor="end">{L.alpha}</Etykieta>}
          {L.h && <Etykieta x={CX - 6} y={CY + 5} k={kolor.h} anchor="end">{L.h}</Etykieta>}
          {L.r && <Etykieta x={CX + R / 2} y={Math.min(yB + ry + 16, 204)} k={kolor.r}>{L.r}</Etykieta>}
          {L.l && <Etykieta x={CX + R / 2 + 10} y={CY - 4} k={kolor.l} anchor="start">{L.l}</Etykieta>}
        </g>
      );
    }
    case "kula": {
      const R = 78;
      const kx = CX + R * Math.cos(Math.PI / 4), ky = CY - R * Math.sin(Math.PI / 4);
      return (
        <g>
          <circle cx={CX} cy={CY} r={R} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <path d={`M${CX - R},${CY} A${R},19 0 0 0 ${CX + R},${CY}`} fill="none" stroke={kolor.kontur} strokeWidth={1.5} />
          <path d={`M${CX - R},${CY} A${R},19 0 0 1 ${CX + R},${CY}`} fill="none" stroke={kolor.kontur} strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={CX} y1={CY} x2={kx} y2={ky} stroke={kolor.r} strokeWidth={2.5} />
          <circle cx={CX} cy={CY} r={3} fill={kolor.kontur} />
          {L.r && <Etykieta x={CX + 18} y={CY - 38} k={kolor.r} anchor="end">{L.r}</Etykieta>}
        </g>
      );
    }
    case "trojkat": {
      // połowa przekroju osiowego stożka
      const s = Math.min(170 / r, 160 / h);
      const R = r * s, Hh = h * s;
      const x0 = CX - R / 2, yT = CY - Hh / 2, yB = CY + Hh / 2;
      return (
        <g>
          <path d={`M${x0},${yT} L${x0},${yB} L${x0 + R},${yB} Z`} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <line x1={x0} y1={yT} x2={x0} y2={yB} stroke={kolor.h} strokeWidth={2.5} />
          <line x1={x0} y1={yB} x2={x0 + R} y2={yB} stroke={kolor.r} strokeWidth={2.5} />
          <line x1={x0} y1={yT} x2={x0 + R} y2={yB} stroke={kolor.l} strokeWidth={2.5} />
          <Prosty x={x0} y={yB} />
          {L.alpha && <Luk v={[x0 + R, yB]} a={[-1, 0]} b={jedn(-R, -Hh)} sweep={1} />}
          {L.alpha && <Etykieta x={x0 + R - 28} y={yB - 6} k={kolor.kat} anchor="end">{L.alpha}</Etykieta>}
          {L.beta && <Luk v={[x0, yT]} a={[0, 1]} b={jedn(R, Hh)} sweep={0} />}
          {L.beta && <Etykieta x={x0 + 6} y={yT + 40} k={kolor.kat} anchor="start">{L.beta}</Etykieta>}
          {L.h && <Etykieta x={x0 + 6} y={yB - Math.min(Hh * 0.3, 40) + 5} k={kolor.h} anchor="start">{L.h}</Etykieta>}
          {L.r && <Etykieta x={x0 + R / 2} y={yB + 18} k={kolor.r}>{L.r}</Etykieta>}
          {L.l && <Etykieta x={x0 + R / 2 + 8} y={CY - 4} k={kolor.l} anchor="start">{L.l}</Etykieta>}
        </g>
      );
    }
    case "przekroj-stozka": {
      const s = Math.min(100 / r, 150 / h);
      const R = r * s, Hh = h * s;
      const yT = CY - Hh / 2, yB = CY + Hh / 2;
      return (
        <g>
          <path d={`M${CX},${yT} L${CX - R},${yB} L${CX + R},${yB} Z`} fill={przekroj} fillOpacity={0.7} stroke="#b45309" strokeWidth={2} />
          <line x1={CX} y1={yT} x2={CX - R} y2={yB} stroke={kolor.l} strokeWidth={2.5} />
          <line x1={CX} y1={yT} x2={CX + R} y2={yB} stroke={kolor.l} strokeWidth={2.5} />
          <line x1={CX - R} y1={yB} x2={CX + R} y2={yB} stroke={kolor.r} strokeWidth={2.5} />
          <line x1={CX} y1={yT} x2={CX} y2={yB} stroke={kolor.h} strokeWidth={2.5} strokeDasharray="6 4" />
          {L.beta && <Luk v={[CX, yT]} a={jedn(-R, Hh)} b={jedn(R, Hh)} sweep={0} />}
          {L.beta && <Etykieta x={CX} y={yT - 8} k={kolor.kat}>{L.beta}</Etykieta>}
          {L.h && <Etykieta x={CX + 6} y={CY + 20} k={kolor.h} anchor="start">{L.h}</Etykieta>}
          {L.r && <Etykieta x={CX} y={yB + 18} k={kolor.r}>{L.r}</Etykieta>}
          {L.l && <Etykieta x={CX + R / 2 + 10} y={CY - 4} k={kolor.l} anchor="start">{L.l}</Etykieta>}
        </g>
      );
    }
    case "przekroj-walca": {
      const s = Math.min(170 / (2 * r), 150 / h);
      const R = r * s, Hh = h * s;
      const yT = CY - Hh / 2, yB = CY + Hh / 2;
      return (
        <g>
          <rect x={CX - R} y={yT} width={2 * R} height={Hh} fill={przekroj} fillOpacity={0.7} stroke="#b45309" strokeWidth={2} />
          <line x1={CX - R} y1={yT} x2={CX - R} y2={yB} stroke={kolor.h} strokeWidth={2.5} />
          <line x1={CX - R} y1={yB} x2={CX + R} y2={yB} stroke={kolor.r} strokeWidth={2.5} />
          <Os x={CX} y1={yT - 8} y2={yB + 8} />
          {L.d && <line x1={CX - R} y1={yB} x2={CX + R} y2={yT} stroke={kolor.l} strokeWidth={2.5} />}
          {L.d && <Etykieta x={CX + 10} y={CY + 4} k={kolor.l} anchor="start">{L.d}</Etykieta>}
          {L.h && <Etykieta x={CX - R + 6} y={CY + 5} k={kolor.h} anchor="start">{L.h}</Etykieta>}
          {L.r && <Etykieta x={CX} y={yB + 18} k={kolor.r}>{L.r}</Etykieta>}
        </g>
      );
    }
    case "prostokat-os":
    case "trojkat-os": {
      // płaska figura z osią obrotu wzdłuż lewego boku; r = bok prostopadły do osi, h = bok na osi
      const s = Math.min(130 / r, 140 / h);
      const R = r * s, Hh = h * s;
      const x0 = CX - R / 2, yT = CY - Hh / 2 + 8, yB = CY + Hh / 2 + 8;
      const ksztalt =
        p.type === "prostokat-os"
          ? `M${x0},${yT} L${x0 + R},${yT} L${x0 + R},${yB} L${x0},${yB} Z`
          : `M${x0},${yT} L${x0},${yB} L${x0 + R},${yB} Z`;
      return (
        <g>
          <path d={ksztalt} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <line x1={x0} y1={yT} x2={x0} y2={yB} stroke={kolor.h} strokeWidth={3} />
          <line x1={x0} y1={yB} x2={x0 + R} y2={yB} stroke={kolor.r} strokeWidth={3} />
          {p.type === "trojkat-os" && <Prosty x={x0} y={yB} />}
          <Os x={x0} y1={yT - 22} y2={yB + 12} />
          <Obrot x={x0} y={yT - 14} />
          {L.h && <Etykieta x={x0 - 6} y={(yT + yB) / 2 + 5} k={kolor.h} anchor="end">{L.h}</Etykieta>}
          {L.r && <Etykieta x={x0 + R / 2} y={yB + 18} k={kolor.r}>{L.r}</Etykieta>}
          {L.l && <Etykieta x={x0 + R / 2 + 8} y={(yT + yB) / 2} k={kolor.l} anchor="start">{L.l}</Etykieta>}
        </g>
      );
    }
  }
}

export default function Szkic({ szkic }: { szkic: SzkicDane }) {
  const n = szkic.panels.length;
  const strzalki = szkic.arrows ?? false;
  return (
    <svg viewBox={`0 0 ${n * W} ${H}`} className="mx-auto w-full" style={{ maxWidth: n * 300 }} role="img" aria-label={szkic.alt}>
      <title>{szkic.alt}</title>
      {szkic.panels.map((p, i) => (
        <g key={i} transform={`translate(${i * W},0)`}>
          <PanelSvg p={p} />
          {p.caption && (
            <text x={CX} y={H - 6} textAnchor="middle" fontSize={13} fontWeight={600} fill="#475569" fontFamily="system-ui, sans-serif">
              {p.caption}
            </text>
          )}
          {strzalki && i < n - 1 && (
            <g>
              <line x1={W - 8} y1={CY} x2={W + 2} y2={CY} stroke="#64748b" strokeWidth={2} />
              <path d={`M${W},${CY - 6} L${W + 9},${CY} L${W},${CY + 6} Z`} fill="#64748b" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
