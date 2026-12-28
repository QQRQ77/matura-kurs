"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";
import type { Panel } from "@/lib/typy";

/* Interaktywne elementy działu Planimetria. Wszystkie figury rysuje panel „figura” (SzkicFigura.tsx). */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Liczba po polsku, zaokrąglona do m miejsc. */
const pl = (x: number, m = 2) => String(Math.round(x * 10 ** m) / 10 ** m || 0).replace("-", "−").replace(".", ",");
const rad = (st: number) => (st * Math.PI) / 180;
/** Dokładne zero i jedynka dla kątów 0°, 90° i 180°. */
const sin = (st: number) => Math.round(Math.sin(rad(st)) * 1e12) / 1e12;
const cos = (st: number) => Math.round(Math.cos(rad(st)) * 1e12) / 1e12;

function Ramka({ tytul, opis, children }: { tytul: string; opis: string; children: React.ReactNode }) {
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">{tytul}</p>
      <p className="mt-1 text-sm text-slate-600">{opis}</p>
      {children}
    </div>
  );
}

function Suwak({ nazwa, w, min, max, krok = 1, jedn = "", zmien }: { nazwa: string; w: number; min: number; max: number; krok?: number; jedn?: string; zmien: (n: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 font-semibold">{nazwa} = {pl(w)}{jedn}</span>
      <input type="range" min={min} max={max} step={krok} value={w} onChange={(e) => zmien(Number(e.target.value))} aria-valuetext={`${nazwa} = ${pl(w)}${jedn}`} className="h-9 min-w-0 flex-1 accent-indigo-600" />
    </label>
  );
}

const Opis = ({ children }: { children: React.ReactNode }) => <div className="mt-2 space-y-1 text-center text-sm text-slate-700" aria-live="polite">{children}</div>;
const Wzor = ({ children }: { children: React.ReactNode }) => <p className="text-lg font-bold text-indigo-900">{children}</p>;

function Rysunek({ alt, figura, children }: { alt: string; figura: Panel["figura"]; children: React.ReactNode }) {
  return (
    <div className={KARTA}>
      <Szkic szkic={{ alt, panels: [{ type: "figura", figura }] }} />
      <Opis>{children}</Opis>
    </div>
  );
}

type P = number[];
/** Punkt na okręgu o środku s i promieniu r, pod kątem st stopni. */
const naOkregu = (st: number, r = 1, s: P = [0, 0]): P => [s[0] + r * cos(st), s[1] + r * sin(st)];
/** Punkt w części t (od 0 do 1) drogi z a do b. */
const miedzy = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const odl = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function Wybor<T extends string>({ opcje, w, zmien }: { opcje: { k: T; t: string }[]; w: T; zmien: (k: T) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {opcje.map((o) => <button key={o.k} type="button" aria-pressed={o.k === w} onClick={() => zmien(o.k)} className={przycisk(o.k === w)}>{o.t}</button>)}
    </div>
  );
}

/* ---------- Kąty w trójkącie ---------- */

export function PlanKaty() {
  const [a, setA] = useState(60);
  const [b, setB] = useState(50);
  const c = 180 - a - b;
  const x = (10 * sin(b)) / sin(a + b);
  const rozne = new Set([a, b, c]).size;
  const boki = rozne === 1 ? "równoboczny" : rozne === 2 ? "równoramienny" : "różnoboczny";
  const kat = Math.max(a, b, c);
  return (
    <Ramka tytul="Zmieniaj dwa kąty, trzeci policzy się sam" opis="Patrz na trzeci kąt. Spróbuj zrobić trójkąt z kątem prostym, a potem z dwoma równymi kątami.">
      <div className="mt-2">
        <Suwak nazwa="kąt A" w={a} min={25} max={90} krok={5} jedn="°" zmien={setA} />
        <Suwak nazwa="kąt B" w={b} min={25} max={75} krok={5} jedn="°" zmien={setB} />
      </div>
      <Rysunek
        alt={`Trójkąt z kątami ${a}, ${b} i ${c} stopni`}
        figura={{
          pkt: { A: [0, 0], B: [10, 0], C: [x * cos(a), x * sin(a)] },
          pole: ["A", "B", "C"],
          katy: [{ w: "A", od: "B", do: "C", label: `${a}°`, color: "r" }, { w: "B", od: "A", do: "C", label: `${b}°`, color: "h" }, { w: "C", od: "A", do: "B", label: `${c}°`, color: "l" }],
          nazwy: ["A", "B", "C"],
        }}
      >
        <Wzor>{a}° + {b}° + {c}° = 180°</Wzor>
        <p>To trójkąt {boki} i {kat < 90 ? "ostrokątny" : kat === 90 ? "prostokątny" : "rozwartokątny"}.{rozne === 2 ? " Dwa kąty są równe, więc boki naprzeciw nich też są równe." : ""}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Pitagoras: kwadraty na bokach ---------- */

export function PlanPitagoras() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const c2 = a * a + b * b, c = Math.sqrt(c2);
  return (
    <Ramka tytul="Dwa małe kwadraty dają jeden duży" opis="Zmieniaj krótsze boki. Szukaj trójkątów, w których najdłuższy bok jest liczbą całkowitą.">
      <div className="mt-2">
        <Suwak nazwa="bok a" w={a} min={2} max={8} zmien={setA} />
        <Suwak nazwa="bok b" w={b} min={2} max={8} zmien={setB} />
      </div>
      <Rysunek
        alt={`Trójkąt prostokątny o krótszych bokach ${a} i ${b} oraz kwadraty zbudowane na trzech bokach`}
        figura={{
          pkt: { C: [0, 0], B: [b, 0], A: [0, a], K: [0, -b], L: [b, -b], M: [-a, 0], N: [-a, a], R: [a, a + b], S: [a + b, b] },
          pole: ["C", "B", "A"],
          boki: [
            { od: "C", do: "K", color: "h" }, { od: "K", do: "L", label: `${b}² = ${b * b}`, color: "h" }, { od: "L", do: "B", color: "h" },
            { od: "C", do: "M", color: "r" }, { od: "M", do: "N", color: "r" }, { od: "N", do: "A", label: `${a}² = ${a * a}`, color: "r" },
            { od: "A", do: "R", color: "l" }, { od: "R", do: "S", label: `c² = ${c2}`, color: "l" }, { od: "S", do: "B", color: "l" },
            { od: "C", do: "B", color: "h" }, { od: "A", do: "C", color: "r" }, { od: "A", do: "B", color: "l" },
          ],
          katy: [{ w: "C", od: "B", do: "A", prosty: true }],
        }}
      >
        <Wzor>{a * a} + {b * b} = {c2}</Wzor>
        <p>{Number.isInteger(c) ? `Świetnie! Najdłuższy bok ma równo ${c}.` : `Najdłuższy bok to √${c2}, czyli około ${pl(c)}.`}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Pole trójkąta: wierzchołek jeździ, pole stoi ---------- */

export function PlanPole() {
  const [x, setX] = useState(3);
  const [h, setH] = useState(5);
  const a = 8;
  const p: Record<string, P> = { A: [0, 0], B: [a, 0], C: [x, h], D: [x, 0], G: [-3, 7], E: [11, 0] };
  return (
    <Ramka tytul="Przesuwaj czubek trójkąta" opis="Przesuń czubek w bok. Pole się nie zmieni! Potem zmień wysokość.">
      <div className="mt-2">
        <Suwak nazwa="czubek" w={x} min={-3} max={11} zmien={setX} />
        <Suwak nazwa="wysokość h" w={h} min={2} max={7} zmien={setH} />
      </div>
      <Rysunek
        alt={`Trójkąt o podstawie ${a} i wysokości ${h}`}
        figura={{
          pkt: p,
          pole: ["A", "B", "C"],
          boki: [
            { od: "A", do: "B", label: `a = ${a}`, color: "h" }, { od: "A", do: "C", color: "k" }, { od: "B", do: "C", color: "k" },
            { od: "C", do: "D", label: `h = ${h}`, color: "r", dash: true, strona: x >= 0 && x <= a ? -1 : 1, gdzie: 0.68 },
            ...(x < 0 ? [{ od: "D", do: "A", color: "m", dash: true }] : x > a ? [{ od: "B", do: "D", color: "m", dash: true }] : []),
          ],
          katy: [{ w: "D", od: "C", do: x > a ? "A" : "B", prosty: true }],
        }}
      >
        <Wzor>P = ½ · {a} · {h} = {pl((a * h) / 2)}</Wzor>
        <p>{x < 0 || x > a ? "Wysokość jest teraz poza trójkątem, ale wzór działa tak samo." : "Pole zależy tylko od podstawy i wysokości. To, gdzie jest czubek, nie ma znaczenia."}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Romb i jego przekątne ---------- */

export function PlanCzworokaty() {
  const [e, setE] = useState(8);
  const [f, setF] = useState(6);
  const b2 = (e * e + f * f) / 4, b = Math.sqrt(b2);
  return (
    <Ramka tytul="Romb z dwóch przekątnych" opis="Zmieniaj przekątne. Patrz, jak zmienia się bok i pole. Ustaw obie takie same.">
      <div className="mt-2">
        <Suwak nazwa="przekątna e" w={e} min={2} max={12} krok={2} zmien={setE} />
        <Suwak nazwa="przekątna f" w={f} min={2} max={12} krok={2} zmien={setF} />
      </div>
      <Rysunek
        alt={`Romb o przekątnych ${e} i ${f}`}
        figura={{
          pkt: { A: [-e / 2, 0], B: [0, -f / 2], C: [e / 2, 0], D: [0, f / 2], S: [0, 0] },
          pole: ["A", "B", "C", "D"],
          boki: [
            { od: "A", do: "S", color: "h" }, { od: "S", do: "C", label: pl(e / 2), color: "h" }, { od: "D", do: "S", label: pl(f / 2), color: "r", strona: 1 }, { od: "S", do: "B", color: "r" },
            { od: "C", do: "D", label: Number.isInteger(b) ? String(b) : `√${pl(b2)}`, color: "l" },
          ],
          katy: [{ w: "S", od: "C", do: "D", prosty: true }],
        }}
      >
        <Wzor>P = ½ · {e} · {f} = {(e * f) / 2}</Wzor>
        <p>Bok z połówek: {pl(e / 2)}² + {pl(f / 2)}² = {pl(b2)}, więc bok ma {Number.isInteger(b) ? b : `około ${pl(b)}`}.{e === f ? " Obie przekątne są równe, więc to kwadrat!" : ""}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Wielokąt foremny ---------- */

export function PlanWielokat() {
  const [n, setN] = useState(6);
  const [linie, setLinie] = useState<"trojkaty" | "przekatne">("trojkaty");
  const N = Array.from({ length: n }, (_, i) => `W${i}`);
  const pkt = Object.fromEntries(N.map((k, i) => [k, naOkregu(270 - 180 / n + (360 / n) * i)]));
  const przek = N.flatMap((_, i) => N.map((__, j) => [i, j])).filter(([i, j]) => j > i + 1 && !(i === 0 && j === n - 1));
  const widoczne = linie === "trojkaty" ? przek.filter(([i]) => i === 0) : przek;
  const suma = (n - 2) * 180;
  return (
    <Ramka tytul="Potnij wielokąt na trójkąty" opis="Zmieniaj liczbę boków. Zobacz, ile jest trójkątów i ile przekątnych.">
      <Wybor opcje={[{ k: "trojkaty", t: "Trójkąty z jednego rogu" }, { k: "przekatne", t: "Wszystkie przekątne" }]} w={linie} zmien={setLinie} />
      <div className="mt-2"><Suwak nazwa="boki n" w={n} min={3} max={10} zmien={setN} /></div>
      <Rysunek
        alt={`Wielokąt foremny o ${n} bokach`}
        figura={{
          pkt: { ...pkt, G1: [-1, -1], G2: [1, 1] },
          pole: N,
          boki: widoczne.map(([i, j]) => ({ od: `W${i}`, do: `W${j}`, color: linie === "trojkaty" ? "r" : "h" })),
          katy: linie === "trojkaty" ? [{ w: "W1", od: "W2", do: "W0", color: "kat" }] : [],
        }}
      >
        {linie === "trojkaty" ? (
          <>
            <Wzor>({n} − 2) · 180° = {suma}°</Wzor>
            <p>{n === 3 ? "To jeden trójkąt." : `Trójkątów jest ${n - 2}, o dwa mniej niż boków.`} Jeden kąt: {suma}° : {n} {Number.isInteger(suma / n) ? "=" : "≈"} {pl(suma / n, 1)}°.</p>
          </>
        ) : (
          <>
            <Wzor>{n} · ({n} − 3) : 2 = {przek.length}</Wzor>
            <p>Z każdego rogu wychodzi {n - 3} przekątnych. Każdą liczysz z dwóch końców, dlatego dzielisz przez 2.</p>
          </>
        )}
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Wycinek koła ---------- */

const nwd = (a: number, b: number): number => (b ? nwd(b, a % b) : a);

export function PlanWycinek() {
  const [k, setK] = useState(90);
  const [r, setR] = useState(6);
  const d = nwd(k, 360);
  const pole = (r * r * k) / 360, luk = (2 * r * k) / 360;
  const zn = (x: number) => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? "=" : "≈");
  return (
    <Ramka tytul="Kawałek pizzy" opis="Ustaw kąt kawałka i promień pizzy. Zobacz, jaka to część całości.">
      <div className="mt-2">
        <Suwak nazwa="kąt α" w={k} min={30} max={330} krok={30} jedn="°" zmien={setK} />
        <Suwak nazwa="promień r" w={r} min={2} max={10} zmien={setR} />
      </div>
      <Rysunek
        alt={`Wycinek koła o kącie ${k} stopni i promieniu ${r}`}
        figura={{
          pkt: { O: [0, 0], A: [r, 0], B: naOkregu(k, r), G1: [-10, -10], G2: [10, 10] },
          kola: [{ s: "O", r }],
          wycinki: [{ s: "O", od: "A", do: "B" }, { s: "O", od: "A", do: "B", luk: true, color: "wynik" }],
          boki: [{ od: "O", do: "A", label: `r = ${r}`, color: "r" }, { od: "O", do: "B", color: "r" }],
          katy: k === 180 ? [] : [{ w: "O", od: "A", do: "B", duzy: k > 180 }],
        }}
      >
        <Wzor>{k}° z 360° to {k / d}/{360 / d} koła</Wzor>
        <p>Pole kawałka: {k / d}/{360 / d} z {r * r}π {zn(pole)} {pl(pole)}π.</p>
        <p>Brzeg kawałka (łuk): {k / d}/{360 / d} z {2 * r}π {zn(luk)} {pl(luk)}π.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Prosta i okrąg ---------- */

export function PlanStyczna() {
  const [d, setD] = useState(3);
  const r = 5;
  const p2 = r * r - d * d, x = p2 > 0 ? Math.sqrt(p2) : 0;
  return (
    <Ramka tytul="Prosta odsuwa się od środka okręgu" opis="Promień ma 5. Zmieniaj odległość prostej od środka. Kiedy prosta tylko dotyka okręgu?">
      <div className="mt-2"><Suwak nazwa="odległość d" w={d} min={0} max={7} zmien={setD} /></div>
      <Rysunek
        alt={`Okrąg o promieniu 5 i prosta w odległości ${d} od środka`}
        figura={{
          pkt: { O: [0, 0], D: [0, -d], A: [-x, -d], B: [x, -d], L: [-8, -d], P: [8, -d], G1: [0, -7.5], G2: [0, 5] },
          kola: [{ s: "O", r }],
          boki: [
            { od: "L", do: "P", color: "k" },
            ...(d > 0 ? [{ od: "O", do: "D", label: `d = ${d}`, color: "wynik" }] : []),
            ...(p2 > 0 ? [{ od: "A", do: "B", color: "h" }, { od: "O", do: "B", label: "5", color: "r", strona: -1 }] : []),
          ],
          katy: d > 0 ? [{ w: "D", od: "O", do: "P", prosty: true }] : [],
          punkty: p2 > 0 ? [{ p: "A", color: "h" }, { p: "B", color: "h" }] : d === r ? [{ p: "D", color: "wynik" }] : [],
        }}
      >
        <Wzor>{d < r ? "Dwa punkty wspólne: sieczna" : d === r ? "Jeden punkt wspólny: styczna" : "Brak punktów wspólnych"}</Wzor>
        <p>
          {d === 0
            ? "Prosta idzie przez środek. Cięciwa to średnica: ma 10."
            : d < r
              ? `Połowa cięciwy: √(25 − ${d * d}) = √${p2}. Cała cięciwa ma ${Number.isInteger(x) ? 2 * x : `około ${pl(2 * x)}`}.`
              : d === r
                ? "Odległość jest równa promieniowi. Promień stoi prosto na stycznej, pod kątem 90°."
                : "Odległość jest większa niż promień, więc prosta mija okrąg."}
        </p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Kąt środkowy i wpisany ---------- */

export function PlanKatyOkrag() {
  const [s, setS] = useState(100);
  const [m, setM] = useState(50);
  const A = 270 - s / 2, B = 270 + s / 2;
  /* C jeździ po łuku po drugiej stronie: od B do A, z małym odstępem od końców */
  const luk = 360 - s, C = B + luk * (0.1 + 0.8 * (m / 100));
  return (
    <Ramka tytul="Przesuwaj punkt C po okręgu" opis="Przesuń punkt C. Kąt przy C się nie zmienia! Potem zmień kąt przy środku.">
      <div className="mt-2">
        <Suwak nazwa="punkt C" w={m} min={0} max={100} krok={5} zmien={setM} />
        <Suwak nazwa="kąt O" w={s} min={40} max={180} krok={10} jedn="°" zmien={setS} />
      </div>
      <Rysunek
        alt={`Kąt środkowy ${s} stopni i kąt wpisany ${s / 2} stopni na tym samym łuku`}
        figura={{
          pkt: { O: [0, 0], A: naOkregu(A), B: naOkregu(B), C: naOkregu(C), G1: [-1, -1], G2: [1, 1] },
          kola: [{ s: "O", r: 1 }],
          wycinki: [{ s: "O", od: "A", do: "B", luk: true, color: "wynik" }],
          boki: [{ od: "C", do: "A", color: "h" }, { od: "C", do: "B", color: "h" }, { od: "O", do: "A", color: "r" }, { od: "O", do: "B", color: "r" }],
          katy: [...(s === 180 ? [] : [{ w: "O", od: "A", do: "B", label: `${s}°`, color: "wynik" }]), { w: "C", od: "A", do: "B", label: `${s / 2}°`, color: "kat" }],
          nazwy: ["A", "B", "C", "O"],
          punkty: [{ p: "O", color: "r" }],
        }}
      >
        <Wzor>{s}° : 2 = {s / 2}°</Wzor>
        <p>{s === 180 ? "Kąt przy środku ma 180°, więc AB to średnica. Kąt przy C jest zawsze prosty!" : "Oba kąty patrzą na ten sam pomarańczowy łuk. Ten przy środku jest dwa razy większy."}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Tales ---------- */

export function PlanTales() {
  const [t, setT] = useState(4);
  const ob = 10, od = 15, oc = (od * t) / ob;
  const O: P = [0, 0], B = naOkregu(40, ob), D: P = [od, 0];
  return (
    <Ramka tytul="Przesuwaj prostą równoległą" opis="Prosta AC jest równoległa do BD. Przesuwaj ją i porównuj kawałki na obu ramionach.">
      <div className="mt-2"><Suwak nazwa="odcinek OA" w={t} min={2} max={8} zmien={setT} /></div>
      <Rysunek
        alt={`Kąt przecięty dwiema prostymi równoległymi. OA ma ${t}, AB ma ${ob - t}, OC ma ${pl(oc)}, CD ma ${pl(od - oc)}`}
        figura={{
          pkt: { O, B, D, A: miedzy(O, B, t / ob), C: miedzy(O, D, t / ob) },
          boki: [
            { od: "O", do: "A", label: String(t), color: "r" }, { od: "A", do: "B", label: String(ob - t), color: "wynik" },
            { od: "O", do: "C", label: pl(oc), color: "r" }, { od: "C", do: "D", label: pl(od - oc), color: "wynik" },
            { od: "A", do: "C", color: "h" }, { od: "B", do: "D", color: "h" },
          ],
          nazwy: ["O", "A", "B", "C", "D"],
        }}
      >
        <Wzor>{t} : {ob - t} = {pl(oc)} : {pl(od - oc)}</Wzor>
        <p>Dolny kawałek jest zawsze 1,5 razy dłuższy od górnego: {t} · 1,5 = {pl(oc)} oraz {ob - t} · 1,5 = {pl(od - oc)}.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Skala: bok razy k, pole razy k² ---------- */

export function PlanSkala() {
  const [k, setK] = useState(2);
  const a = 3, h = 2;
  /* siatka małych trójkątów w dużym */
  const w = (i: number, j: number): P => [i * a + j * 1, j * h];
  const pkt: Record<string, P> = { A: [0, 0], B: w(k, 0), C: w(0, k), G: w(0, 4), G2: w(4, 0) };
  const boki: NonNullable<NonNullable<Panel["figura"]>["boki"]> = [];
  for (let i = 1; i < k; i++) {
    pkt[`p${i}`] = w(0, i); pkt[`q${i}`] = w(k - i, i); pkt[`d${i}`] = w(i, 0); pkt[`g${i}`] = w(i, k - i);
    boki.push({ od: `p${i}`, do: `q${i}`, color: "m" }, { od: `d${i}`, do: `g${i}`, color: "m" }, { od: `d${i}`, do: `p${i}`, color: "m" });
  }
  return (
    <Ramka tytul="Ile małych trójkątów wejdzie do dużego?" opis="Zmieniaj skalę k. Mały trójkąt ma podstawę 3 i pole 3. Policz trójkąciki.">
      <div className="mt-2"><Suwak nazwa="skala k" w={k} min={1} max={4} zmien={setK} /></div>
      <Rysunek
        alt={`Trójkąt powiększony ${k} razy, złożony z ${k * k} małych trójkątów`}
        figura={{ pkt, pole: ["A", "B", "C"], boki: [...boki, { od: "A", do: "B", label: `3 · ${k} = ${3 * k}`, color: "h" }] }}
      >
        <Wzor>bok razy {k}, pole razy {k} · {k} = {k * k}</Wzor>
        <p>Podstawa: {3 * k}. Obwód też jest {k === 1 ? "taki sam" : `${k} razy większy`}. Pole: 3 · {k * k} = {3 * k * k}, bo {k === 1 ? "to jeden mały trójkąt" : `w środku mieści się ${k * k} małych trójkątów`}.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Cztery ważne punkty trójkąta ---------- */

type Srodek = "opisany" | "wpisany" | "ciezkosci" | "orto";
const SRODKI: { k: Srodek; t: string; opis: string }[] = [
  { k: "opisany", t: "Symetralne", opis: "Symetralne boków spotykają się w środku okręgu opisanego. Do każdego rogu jest stąd tak samo daleko." },
  { k: "wpisany", t: "Dwusieczne", opis: "Dwusieczne kątów spotykają się w środku okręgu wpisanego. Ten punkt jest zawsze w trójkącie." },
  { k: "ciezkosci", t: "Środkowe", opis: "Środkowe spotykają się w środku ciężkości. Dzieli on każdą z nich na 2 kawałki od rogu i 1 kawałek od boku." },
  { k: "orto", t: "Wysokości", opis: "Wysokości (albo ich przedłużenia) spotykają się w ortocentrum." },
];

export function PlanSrodki() {
  const [k, setK] = useState<Srodek>("opisany");
  const [x, setX] = useState(3);
  const A: P = [0, 0], B: P = [10, 0], C: P = [x, 7];
  const a = odl(B, C), b = odl(A, C), c = 10;
  const O: P = [5, (x * x + 49 - 10 * x) / 14];
  const I: P = [(b * 10 + c * x) / (a + b + c), (c * 7) / (a + b + c)];
  const S: P = [(10 + x) / 3, 7 / 3];
  const H: P = [x, (x * (10 - x)) / 7];
  const rzut = (p: P, q: P, z: P): P => miedzy(p, q, ((z[0] - p[0]) * (q[0] - p[0]) + (z[1] - p[1]) * (q[1] - p[1])) / odl(p, q) ** 2);
  const srodki = { K: miedzy(B, C, 0.5), L: miedzy(A, C, 0.5), M: miedzy(A, B, 0.5) };
  const X = { opisany: O, wpisany: I, ciezkosci: S, orto: H }[k];
  const stopy: Record<string, P> =
    k === "wpisany" ? { K: miedzy(B, C, c / (b + c)), L: miedzy(A, C, c / (a + c)), M: miedzy(A, B, b / (a + b)) }
    : k === "orto" ? { K: rzut(B, C, A), L: rzut(A, C, B), M: [x, 0] }
    : srodki;
  const linie = k === "opisany" ? [["X", "K"], ["X", "L"], ["X", "M"]] : [["A", "K"], ["B", "L"], ["C", "M"]];
  return (
    <Ramka tytul="Cztery ważne punkty trójkąta" opis="Wybierz linie. Potem przesuwaj czubek trójkąta i patrz, dokąd ucieka punkt.">
      <Wybor opcje={SRODKI} w={k} zmien={setK} />
      <div className="mt-2"><Suwak nazwa="czubek C" w={x} min={0} max={10} zmien={setX} /></div>
      <Rysunek
        alt={`Trójkąt ABC i punkt przecięcia: ${SRODKI.find((q) => q.k === k)!.t}`}
        figura={{
          pkt: { A, B, C, X, ...stopy, G1: [-1.5, -3], G2: [11.5, 9] },
          pole: ["A", "B", "C"],
          boki: linie.map(([p, q]) => ({ od: p, do: q, color: "h", dash: true })),
          kola: k === "opisany" ? [{ s: "X", r: odl(O, A), color: "r" }] : k === "wpisany" ? [{ s: "X", r: I[1], color: "l" }] : [],
          punkty: [{ p: "X", color: "wynik" }],
          nazwy: ["A", "B", "C"],
        }}
      >
        <p className="font-semibold text-indigo-900">{SRODKI.find((q) => q.k === k)!.opis}</p>
        {k === "opisany" && (x === 0 || x === 10) && <p>Teraz kąt jest prosty, więc środek leży dokładnie w połowie najdłuższego boku.</p>}
        {k === "orto" && (x === 0 || x === 10) && <p>Teraz kąt jest prosty, więc wysokości spotykają się w rogu z kątem prostym.</p>}
      </Rysunek>
    </Ramka>
  );
}
