/**
 * Geometria wielościanów do rysunków pomocniczych (panel „bryla” w Szkic.tsx) i widżetów 3D.
 * Układ: x w prawo, y w głąb, z do góry. Każda bryła to nazwane wierzchołki i ściany
 * (listy nazw wierzchołków, kolejność przeciwna do ruchu wskazówek zegara patrząc z zewnątrz).
 */

export type V3 = [number, number, number];
export type Bryla = { pts: Record<string, V3>; faces: string[][]; plaska: boolean };

/** Rodzaje brył i figur płaskich obsługiwane przez panel „bryla”. */
export type RodzajBryly =
  | "prostopadloscian"
  | "szescian"
  | "graniastoslup3"
  | "graniastoslup6"
  | "ostroslup3"
  | "ostroslup4"
  | "ostroslup6"
  | "kwadrat"
  | "prostokat"
  | "romb"
  | "trojkat-rownoboczny"
  | "szesciokat"
  | "trojkat-prostokatny";

const S3 = Math.sqrt(3);

/** Wierzchołki wielokąta foremnego o boku a ze środkiem w (0,0), bok AB na dole (równoległy do osi x). */
export function wielokat(n: number, a: number): [number, number][] {
  const R = a / (2 * Math.sin(Math.PI / n));
  const start = -Math.PI / 2 - Math.PI / n; // A w lewym dolnym rogu
  return Array.from({ length: n }, (_, i) => {
    const t = start + (2 * Math.PI * i) / n;
    return [R * Math.cos(t), R * Math.sin(t)];
  });
}

const LIT = "ABCDEFGHIJKL";

/**
 * Buduje bryłę. a – krawędź podstawy (w prostopadłościanie długość), b – szerokość (prostopadłościan, prostokąt),
 * h – wysokość bryły (w trójkącie prostokątnym pionowa przyprostokątna), apex – wierzchołek podstawy, nad którym
 * leży wierzchołek S ostrosłupa (domyślnie nad środkiem podstawy).
 */
export function zbuduj(rodzaj: RodzajBryly, a = 4, b?: number, h = 5, apex?: string): Bryla {
  const pts: Record<string, V3> = {};
  const faces: string[][] = [];
  const graniastoslup = (baza: [number, number][], gora: string[]) => {
    const n = baza.length;
    baza.forEach(([x, y], i) => {
      pts[LIT[i]] = [x, y, 0];
      pts[gora[i]] = [x, y, h];
    });
    faces.push(Array.from({ length: n }, (_, i) => LIT[n - 1 - i])); // dolna (patrzy w dół)
    faces.push([...gora]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      faces.push([LIT[i], LIT[j], gora[j], gora[i]]);
    }
    pts.O = [baza.reduce((s, p) => s + p[0], 0) / n, baza.reduce((s, p) => s + p[1], 0) / n, 0];
    pts["O'"] = [pts.O[0], pts.O[1], h];
  };
  const ostroslup = (baza: [number, number][]) => {
    const n = baza.length;
    baza.forEach(([x, y], i) => (pts[LIT[i]] = [x, y, 0]));
    const O: V3 = [baza.reduce((s, p) => s + p[0], 0) / n, baza.reduce((s, p) => s + p[1], 0) / n, 0];
    pts.O = O;
    const nad = apex && pts[apex] ? pts[apex] : O;
    pts.S = [nad[0], nad[1], h];
    faces.push(Array.from({ length: n }, (_, i) => LIT[n - 1 - i]));
    for (let i = 0; i < n; i++) faces.push([LIT[i], LIT[(i + 1) % n], "S"]);
  };
  const plaski = (baza: [number, number][]) => {
    baza.forEach(([x, y], i) => (pts[LIT[i]] = [x, y, 0]));
    faces.push(baza.map((_, i) => LIT[i]));
    const n = baza.length;
    pts.O = [baza.reduce((s, p) => s + p[0], 0) / n, baza.reduce((s, p) => s + p[1], 0) / n, 0];
  };
  switch (rodzaj) {
    case "szescian":
      graniastoslup([[0, 0], [a, 0], [a, a], [0, a]], ["E", "F", "G", "H"]);
      // w sześcianie wysokość = krawędź
      for (const k of ["E", "F", "G", "H", "O'"]) pts[k][2] = a;
      break;
    case "prostopadloscian":
      graniastoslup([[0, 0], [a, 0], [a, b ?? a], [0, b ?? a]], ["E", "F", "G", "H"]);
      break;
    case "graniastoslup3":
      graniastoslup([[0, 0], [a, 0], [a / 2, (a * S3) / 2]], ["D", "E", "F"]);
      break;
    case "graniastoslup6":
      graniastoslup(wielokat(6, a), ["A'", "B'", "C'", "D'", "E'", "F'"]);
      break;
    case "ostroslup3":
      ostroslup(wielokat(3, a));
      break;
    case "ostroslup4":
      ostroslup(wielokat(4, a));
      break;
    case "ostroslup6":
      ostroslup(wielokat(6, a));
      break;
    case "kwadrat":
      plaski([[0, 0], [a, 0], [a, a], [0, a]]);
      break;
    case "prostokat":
      plaski([[0, 0], [a, 0], [a, b ?? a / 2], [0, b ?? a / 2]]);
      break;
    case "romb":
      // a – przekątna pozioma AC, b – przekątna pionowa BD
      plaski([[-a / 2, 0], [0, -(b ?? a) / 2], [a / 2, 0], [0, (b ?? a) / 2]]);
      break;
    case "trojkat-rownoboczny":
      plaski(wielokat(3, a));
      break;
    case "szesciokat":
      plaski(wielokat(6, a));
      break;
    case "trojkat-prostokatny":
      // kąt prosty w B; AB = a (poziomo), BC = h (pionowo)
      plaski([[0, 0], [a, 0], [a, h]]);
      break;
  }
  return { pts, faces, plaska: rodzaj === "kwadrat" || rodzaj === "prostokat" || rodzaj === "romb" || rodzaj === "trojkat-rownoboczny" || rodzaj === "szesciokat" || rodzaj === "trojkat-prostokatny" };
}

/** Punkt po nazwie: wierzchołek, O, O', albo „mid(X,Y)” (środek odcinka), albo nazwa z mapy `nazwane`. */
export function punkt(br: Bryla, nazwa: string, nazwane: Record<string, string> = {}): V3 {
  if (nazwane[nazwa]) return punkt(br, nazwane[nazwa], nazwane);
  if (br.pts[nazwa]) return br.pts[nazwa];
  const m = /^mid\(([^,]+),([^)]+)\)$/.exec(nazwa.replace(/\s/g, ""));
  if (m) {
    const p = punkt(br, m[1], nazwane), q = punkt(br, m[2], nazwane);
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
  }
  const r = /^proj\(([^)]+)\)$/.exec(nazwa.replace(/\s/g, "")); // rzut na płaszczyznę podstawy
  if (r) {
    const p = punkt(br, r[1], nazwane);
    return [p[0], p[1], 0];
  }
  throw new Error(`Nieznany punkt bryły: ${nazwa}`);
}

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));

/** Wektor normalny ściany (na zewnątrz bryły). */
export function normalna(br: Bryla, f: string[]): V3 {
  const p = f.map((k) => br.pts[k]);
  return norm(cross(sub(p[1], p[0]), sub(p[2], p[0])));
}

/** Krawędzie bryły: pary wierzchołków ze ścian, każda z listą ścian, do których należy. */
export function krawedzie(br: Bryla): { a: string; b: string; sciany: number[] }[] {
  const m = new Map<string, { a: string; b: string; sciany: number[] }>();
  br.faces.forEach((f, fi) =>
    f.forEach((k, i) => {
      const l = f[(i + 1) % f.length];
      const key = [k, l].sort().join("|");
      if (!m.has(key)) m.set(key, { a: k, b: l, sciany: [] });
      m.get(key)!.sciany.push(fi);
    }),
  );
  return [...m.values()];
}

/** Obrót punktu p wokół osi przechodzącej przez punkt o w kierunku u (jednostkowym) o kąt t (wzór Rodriguesa). */
export function obrot(p: V3, o: V3, u: V3, t: number): V3 {
  const v = sub(p, o);
  const c = Math.cos(t), s = Math.sin(t);
  const r = add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c)));
  return add(r, o);
}
