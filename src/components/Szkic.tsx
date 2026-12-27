/**
 * Rysunki pomocnicze do zadań, generowane z danych (pole `sketch` w przykładzie, zadaniu lub pytaniu quizu).
 * Każdy rysunek to jeden lub kilka paneli obok siebie; proporcje brył wynikają z liczb r i h,
 * a podpisy (np. „r = 3”, „h = ?”) są dowolnym tekstem.
 */
import SzkicBryla from "./SzkicBryla";
import SzkicCiag, { wymiaryCiagu } from "./SzkicCiag";
import SzkicFigura, { wymiaryFigury } from "./SzkicFigura";
import SzkicKomb, { wymiaryKomb } from "./SzkicKomb";
import SzkicRown, { jestRown, wymiaryRown } from "./SzkicRown";
import SzkicProste, { wymiaryProste } from "./SzkicProste";
import SzkicStat, { jestStat, wymiaryStat } from "./SzkicStat";
import SzkicWykres, { wymiaryWykresu } from "./SzkicWykres";
import type { Panel, PasekPrzedzialow, Szkic as SzkicDane, WierszCzynnikow } from "@/lib/typy";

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
    case "kolo-os": {
      // koło o promieniu r odsunięte od osi obrotu
      const odstep = p.odstep ?? r;
      const s = Math.min(150 / (odstep + 2 * r), 130 / (2 * r));
      const R = r * s, x0 = CX - ((odstep + 2 * r) * s) / 2, cx = x0 + odstep * s + R, cy = CY + 8;
      return (
        <g>
          <circle cx={cx} cy={cy} r={R} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <circle cx={cx} cy={cy} r={3} fill={kolor.kontur} />
          <Os x={x0} y1={18} y2={196} />
          <Obrot x={x0} y={26} />
        </g>
      );
    }
    case "prostokat-os":
    case "trojkat-os": {
      // płaska figura z osią obrotu wzdłuż lewego boku; r = bok prostopadły do osi, h = bok na osi
      const odstep = p.odstep ?? 0;
      const s = Math.min(130 / (r + odstep), 140 / h);
      const R = r * s, Hh = h * s;
      const xOs = CX - (R + odstep * s) / 2, x0 = xOs + odstep * s, yT = CY - Hh / 2 + 8, yB = CY + Hh / 2 + 8;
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
          <Os x={xOs} y1={yT - 22} y2={yB + 12} />
          <Obrot x={xOs} y={yT - 14} />
          {L.h && <Etykieta x={x0 - 6} y={(yT + yB) / 2 + 5} k={kolor.h} anchor="end">{L.h}</Etykieta>}
          {L.r && <Etykieta x={x0 + R / 2} y={yB + 18} k={kolor.r}>{L.r}</Etykieta>}
          {L.l && <Etykieta x={x0 + R / 2 + 8} y={(yT + yB) / 2} k={kolor.l} anchor="start">{L.l}</Etykieta>}
        </g>
      );
    }
    case "kwadrat": {
      // kwadrat: labels.a = bok (czerwony), labels.P = pole w środku
      const a = 130, x0 = CX - a / 2, y0 = CY - a / 2;
      return (
        <g>
          <rect x={x0} y={y0} width={a} height={a} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <line x1={x0} y1={y0 + a + 10} x2={x0 + a} y2={y0 + a + 10} stroke={kolor.r} strokeWidth={2.5} />
          {L.P && <Etykieta x={CX} y={CY + 6} k={kolor.kontur}>{L.P}</Etykieta>}
          {L.a && <Etykieta x={CX} y={y0 + a + 30} k={kolor.r}>{L.a}</Etykieta>}
        </g>
      );
    }
    case "szescian": {
      // sześcian: labels.a = krawędź (czerwona), labels.V = objętość
      const a = 110, d = 38, x0 = CX - a / 2 - d / 2, y0 = CY - a / 2 + d / 2;
      return (
        <g>
          <path d={`M${x0},${y0} L${x0 + a},${y0} L${x0 + a},${y0 + a} L${x0},${y0 + a} Z`} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <path d={`M${x0},${y0} L${x0 + d},${y0 - d} L${x0 + a + d},${y0 - d} L${x0 + a},${y0} Z`} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <path d={`M${x0 + a},${y0} L${x0 + a + d},${y0 - d} L${x0 + a + d},${y0 + a - d} L${x0 + a},${y0 + a} Z`} fill={fill} stroke={kolor.kontur} strokeWidth={2} />
          <line x1={x0} y1={y0 + a + 10} x2={x0 + a} y2={y0 + a + 10} stroke={kolor.r} strokeWidth={2.5} />
          {L.V && <Etykieta x={x0 + a / 2} y={y0 + a / 2 + 6} k={kolor.kontur}>{L.V}</Etykieta>}
          {L.a && <Etykieta x={x0 + a / 2} y={y0 + a + 30} k={kolor.r}>{L.a}</Etykieta>}
        </g>
      );
    }
    case "schemat": {
      // linijki tekstu w ramkach, jedna pod drugą; ostatnia wyróżniona (zwykle to, czego szukamy)
      const lines = p.lines ?? [];
      const n = lines.length || 1;
      const krok = Math.min(48, 196 / n);
      const y0 = CY - (krok * n) / 2 + 4;
      return (
        <g>
          {lines.map((t, i) => (
            <g key={i}>
              <rect x={10} y={y0 + i * krok} width={W - 20} height={krok - 8} rx={8} fill={i === n - 1 ? "#fde68a" : fill} stroke={kolor.kontur} strokeWidth={1.5} />
              <text x={CX} y={y0 + i * krok + (krok - 8) / 2 + 6} textAnchor="middle" fontSize={t.length > 20 ? 14 : 17} fill={kolor.kontur} fontFamily="Georgia, 'Times New Roman', serif">
                {t}
              </text>
            </g>
          ))}
        </g>
      );
    }
    case "os-liczbowa": {
      // oś liczbowa od min do max z zaznaczonymi punktami
      const min = p.min ?? -5, max = p.max ?? 5;
      const x = (v: number) => 16 + ((v - min) / (max - min)) * (W - 32);
      const pts = p.points ?? [];
      return (
        <g>
          <line x1={8} y1={CY} x2={W - 8} y2={CY} stroke={kolor.kontur} strokeWidth={2} />
          <path d={`M${W - 8},${CY - 5} L${W},${CY} L${W - 8},${CY + 5} Z`} fill={kolor.kontur} />
          {pts.map((q, i) => (
            <g key={i}>
              <circle cx={x(q.x)} cy={CY} r={5} fill={kolor.kat} />
              <Etykieta x={x(q.x)} y={i % 2 === 0 ? CY - 14 : CY + 26} k={kolor.kat}>{q.label}</Etykieta>
            </g>
          ))}
        </g>
      );
    }
  }
}

/* ---------- Panel „przedzialy”: przedziały na osi liczbowej (kilka osi jedna pod drugą) ---------- */

const PW = 330; // szerokość panelu przedziałów
const PAS = 46; // wysokość jednego paska (osi)
const kolorPaska: Record<string, string> = { h: "#2563eb", r: "#dc2626", l: "#16a34a", kat: "#7c3aed", wynik: "#ea580c" };
const liczbaTekst = (v: number) => String(Math.round(v * 1000) / 1000).replace("-", "−").replace(".", ",");

function wysPrzedzialow(p: Panel) {
  return 30 + (p.bands?.length ?? 1) * PAS + 14 + (p.caption ? 26 : 4);
}

function PanelPrzedzialy({ p }: { p: Panel }) {
  const bands: PasekPrzedzialow[] = p.bands ?? [];
  const koncy = bands.flatMap((b) => b.parts.flatMap((q) => [q.a, q.b])).filter((v): v is number => typeof v === "number");
  const ticks = (p.ticks ?? [...new Set(koncy)]).map((t) => (typeof t === "number" ? { x: t, label: liczbaTekst(t) } : t));
  const wart = [...koncy, ...ticks.map((t) => t.x)];
  const lo = p.min ?? (wart.length ? Math.min(...wart) : -5);
  const hi = p.max ?? (wart.length ? Math.max(...wart) : 5);
  const zapas = Math.max(1, (hi - lo) * 0.25);
  const [vmin, vmax] = p.min !== undefined && p.max !== undefined ? [lo, hi] : [lo - zapas, hi + zapas];
  const lm = bands.some((b) => b.label) ? 62 : 14;
  const x0 = lm, x1 = PW - 22;
  const X = (v: number) => x0 + 8 + ((v - vmin) / (vmax - vmin || 1)) * (x1 - x0 - 16);
  const yPasa = (i: number) => 34 + i * PAS;
  const yOst = yPasa(bands.length - 1);
  return (
    <g fontFamily="system-ui, sans-serif">
      {ticks.map((t, i) => (
        <line key={`g${i}`} x1={X(t.x)} x2={X(t.x)} y1={yPasa(0) - 16} y2={yOst + 6} stroke="#94a3b8" strokeWidth={1} strokeDasharray="3 3" />
      ))}
      {bands.map((b, i) => {
        const y = yPasa(i);
        const k = kolorPaska[b.color ?? "h"];
        return (
          <g key={i}>
            {b.label && <text x={6} y={y + 5} fontSize={14} fontWeight={700} fill={k}>{b.label}</text>}
            <line x1={x0} y1={y} x2={x1 + 8} y2={y} stroke={kolor.kontur} strokeWidth={1.5} />
            <path d={`M${x1 + 8},${y - 4} L${x1 + 16},${y} L${x1 + 8},${y + 4} Z`} fill={kolor.kontur} />
            {b.parts.map((q, j) => {
              const xa = q.a == null ? x0 : X(q.a);
              const xb = q.b == null ? x1 + 4 : X(q.b);
              const punkt = q.a != null && q.a === q.b;
              return (
                <g key={j}>
                  {!punkt && <line x1={xa} x2={xb} y1={y - 7} y2={y - 7} stroke={k} strokeWidth={6} strokeLinecap="butt" opacity={0.85} />}
                  {!punkt && <rect x={Math.min(xa, xb)} y={y - 7} width={Math.abs(xb - xa)} height={7} fill={k} opacity={0.12} />}
                  {q.a == null && <path d={`M${x0 - 2},${y - 7} l8,-5 v10 Z`} fill={k} />}
                  {q.b == null && <path d={`M${x1 + 6},${y - 7} l-8,-5 v10 Z`} fill={k} />}
                  {q.a != null && <circle cx={xa} cy={y - 7} r={5.5} fill={q.ca || punkt ? k : "#fff"} stroke={k} strokeWidth={2.5} />}
                  {q.b != null && !punkt && <circle cx={xb} cy={y - 7} r={5.5} fill={q.cb ? k : "#fff"} stroke={k} strokeWidth={2.5} />}
                </g>
              );
            })}
          </g>
        );
      })}
      {ticks.map((t, i) => (
        <g key={`t${i}`}>
          <line x1={X(t.x)} x2={X(t.x)} y1={yOst - 4} y2={yOst + 4} stroke={kolor.kontur} strokeWidth={1.5} />
          <text x={X(t.x)} y={yOst + 22} textAnchor="middle" fontSize={14} fill={kolor.kontur}>{t.label}</text>
        </g>
      ))}
      <text x={x1 + 12} y={yOst + 22} textAnchor="middle" fontSize={14} fontStyle="italic" fill={kolor.kontur}>x</text>
    </g>
  );
}

/* ---------- Panel „czynniki”: potęga rozpisana na kafelki czynników ---------- */

const KAFEL = 26; // bok kafelka
const ODSTEP = 4;
const kolorCzynnika: Record<string, string> = { "2": "#2563eb", "3": "#dc2626", "5": "#16a34a", "10": "#7c3aed", "7": "#d97706", "6": "#0891b2" };
const kolorDla = (f: string) => kolorCzynnika[f.replace(/[()−-]/g, "")] ?? "#475569";
const szerTekstu = (t: string, px = 15) => t.length * px * 0.55;

function wysWiersza(w: WierszCzynnikow) {
  let y = 0;
  if (w.label) y += 22;
  if (w.factors) y += KAFEL + (w.den ? 8 + KAFEL : 0) + 6;
  if (w.text) y += 22;
  return y + 8;
}

function szerWiersza(w: WierszCzynnikow) {
  const n = Math.max(w.factors?.length ?? 0, w.den?.length ?? 0);
  const kafle = n * (KAFEL + ODSTEP) + (w.result ? szerTekstu(w.result, 16) + 12 : 0);
  return Math.max(kafle, w.label ? szerTekstu(w.label, 15) : 0, w.text ? szerTekstu(w.text, 14) : 0) + 28;
}

const jestKomb = (p: Panel) => p.type === "miejsca" || p.type === "drzewko" || p.type === "pary";

function wymiary(p: Panel) {
  if (jestKomb(p)) return wymiaryKomb(p);
  if (jestStat(p)) return wymiaryStat(p);
  if (jestRown(p)) return wymiaryRown(p);
  if (p.type === "wykres") return wymiaryWykresu(p);
  if (p.type === "ciag") return wymiaryCiagu(p);
  if (p.type === "figura") return wymiaryFigury(p);
  if (p.type === "proste") return wymiaryProste(p);
  if (p.type === "przedzialy") return { w: PW, h: wysPrzedzialow(p) };
  if (p.type === "os-liczbowa") return { w: W, h: 150 };
  if (p.type !== "czynniki") return { w: W, h: H };
  const rows = p.rows ?? [];
  const h = 14 + rows.reduce((s, w) => s + wysWiersza(w), 0) + (p.caption ? 24 : 4);
  return { w: Math.max(W, ...rows.map(szerWiersza)), h };
}

function Kafle({ x, y, f }: { x: number; y: number; f: string[] }) {
  return (
    <>
      {f.map((c, i) => {
        const k = kolorDla(c);
        return (
          <g key={i}>
            <rect x={x + i * (KAFEL + ODSTEP)} y={y} width={KAFEL} height={KAFEL} rx={5} fill={k} fillOpacity={0.12} stroke={k} strokeWidth={1.5} />
            <text x={x + i * (KAFEL + ODSTEP) + KAFEL / 2} y={y + KAFEL / 2 + 5} textAnchor="middle" fontSize={c.length > 2 ? 10 : 14} fontWeight={700} fill={k} fontFamily="system-ui, sans-serif">{c}</text>
          </g>
        );
      })}
    </>
  );
}

function PanelCzynniki({ p, szer }: { p: Panel; szer: number }) {
  const x0 = 14;
  const rows = p.rows ?? [];
  const start = rows.reduce<number[]>((acc, w, i) => [...acc, acc[i] + wysWiersza(w)], [14]);
  return (
    <g fontFamily="system-ui, sans-serif">
      <rect x={2} y={2} width={szer - 4} height={wymiary(p).h - 4} rx={10} fill="#f8fafc" stroke="#e2e8f0" />
      {rows.map((w, i) => {
        const yL = start[i];
        const yK = yL + (w.label ? 22 : 0);
        const yT = yK + (w.factors ? KAFEL + (w.den ? 8 + KAFEL : 0) + 6 : 0);
        const n = Math.max(w.factors?.length ?? 0, w.den?.length ?? 0);
        const szerK = n * (KAFEL + ODSTEP) - ODSTEP;
        const dx = (f: string[]) => x0 + (szerK - (f.length * (KAFEL + ODSTEP) - ODSTEP)) / 2;
        return (
          <g key={i}>
            {w.label && <text x={x0} y={yL + 15} fontSize={15} fontWeight={600} fill="#1e293b">{w.label}</text>}
            {w.factors && <Kafle x={dx(w.factors)} y={yK} f={w.factors} />}
            {w.factors && w.den && (
              <>
                <line x1={x0 - 2} x2={x0 + szerK + 2} y1={yK + KAFEL + 4} y2={yK + KAFEL + 4} stroke="#1e293b" strokeWidth={2} />
                <Kafle x={dx(w.den)} y={yK + KAFEL + 8} f={w.den} />
              </>
            )}
            {w.factors && w.result && (
              <text x={x0 + szerK + 10} y={w.den ? yK + KAFEL + 9 : yK + KAFEL / 2 + 6} fontSize={16} fontWeight={700} fill="#1e293b">{w.result}</text>
            )}
            {w.text && <text x={x0} y={yT + 15} fontSize={14} fill="#475569">{w.text}</text>}
          </g>
        );
      })}
    </g>
  );
}

/** Rysunek w pytaniu quizu: kilka paneli to osobne rysunki, które na telefonie układają się jeden pod drugim. */
export function SzkicPytania({ szkic }: { szkic: SzkicDane }) {
  if (szkic.panels.length === 1 || szkic.arrows) return <Szkic szkic={szkic} />;
  return (
    <div className="flex flex-wrap justify-center gap-x-2 gap-y-4">
      {szkic.panels.map((p, i) => (
        <div key={i} className="max-w-[300px] flex-[1_1_220px]">
          <Szkic szkic={{ alt: p.caption ? `${szkic.alt} (${p.caption})` : szkic.alt, panels: [p] }} />
        </div>
      ))}
    </div>
  );
}

export default function Szkic({ szkic }: { szkic: SzkicDane }) {
  const n = szkic.panels.length;
  const strzalki = szkic.arrows ?? false;
  const wym = szkic.panels.map(wymiary);
  const x = wym.reduce<number[]>((acc, w, i) => [...acc, acc[i] + w.w], [0]);
  const calaW = x[n];
  const calaH = Math.max(...wym.map((w) => w.h));
  return (
    <svg viewBox={`0 0 ${calaW} ${calaH}`} className="mx-auto w-full" style={{ maxWidth: calaW * 1.25 }} role="img" aria-label={szkic.alt}>
      <title>{szkic.alt}</title>
      {szkic.panels.map((p, i) => (
        <g key={i} transform={`translate(${x[i]},0)`}>
          {p.type === "czynniki" ? <PanelCzynniki p={p} szer={wym[i].w} /> : p.type === "przedzialy" ? <PanelPrzedzialy p={p} /> : p.type === "bryla" ? <SzkicBryla p={p} wys={H} /> : jestKomb(p) ? <SzkicKomb p={p} /> : jestStat(p) ? <SzkicStat p={p} /> : jestRown(p) ? <SzkicRown p={p} /> : p.type === "wykres" ? <SzkicWykres p={p} /> : p.type === "ciag" ? <SzkicCiag p={p} /> : p.type === "figura" ? <SzkicFigura p={p} /> : p.type === "proste" ? <SzkicProste p={p} /> : <PanelSvg p={p} />}
          {p.caption && (
            <text x={wym[i].w / 2} y={wym[i].h - 8} textAnchor="middle" fontSize={13} fontWeight={600} fill="#475569" fontFamily="system-ui, sans-serif">
              {p.caption}
            </text>
          )}
          {strzalki && i < n - 1 && (
            <g>
              <line x1={wym[i].w - 8} y1={CY} x2={wym[i].w + 2} y2={CY} stroke="#64748b" strokeWidth={2} />
              <path d={`M${wym[i].w},${CY - 6} L${wym[i].w + 9},${CY} L${wym[i].w},${CY + 6} Z`} fill="#64748b" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
