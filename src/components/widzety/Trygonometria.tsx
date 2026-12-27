"use client";

import { useState } from "react";
import Szkic from "@/components/Szkic";
import type { Panel } from "@/lib/typy";

/* Interaktywne elementy działu Trygonometria. Wszystkie figury rysuje panel „figura” (SzkicFigura.tsx). */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const KARTA = "mt-3 rounded-lg bg-white p-3 shadow-sm";
const GLOWNY = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Liczba po polsku, zaokrąglona do m miejsc. */
const pl = (x: number, m = 2) => String(Math.round(x * 10 ** m) / 10 ** m || 0).replace("-", "−").replace(".", ",");
/** Cztery miejsca po przecinku, tak jak w tablicy na karcie wzorów. */
const zTablicy = (x: number) => x.toFixed(4).replace(".", ",");
const wNaw = (x: number) => (x < 0 ? `(${pl(x)})` : pl(x));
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

/** Trzy kafelki z wartościami sin, cos i tg. */
function Wartosci({ dane }: { dane: { nazwa: string; w: string; kolor: string }[] }) {
  return (
    <div className="mt-2 grid grid-cols-3 gap-2 text-center">
      {dane.map((d) => (
        <div key={d.nazwa} className={`rounded-md border p-2 ${d.kolor}`}>
          <p className="text-sm font-semibold">{d.nazwa}</p>
          <p className="text-base font-bold tabular-nums">{d.w}</p>
        </div>
      ))}
    </div>
  );
}
const CZERWONY = "border-red-300 bg-red-50 text-red-700", NIEBIESKI = "border-blue-300 bg-blue-50 text-blue-700", FIOLETOWY = "border-violet-300 bg-violet-50 text-violet-700";

/* ---------- Trójkąt: rozmiar nie zmienia ułamka ---------- */

export function TrygTrojkat() {
  const [kat, setKat] = useState(35);
  const [c, setC] = useState(6);
  const a = c * sin(kat), b = c * cos(kat);
  return (
    <Ramka tytul="Duży czy mały trójkąt? Ułamek ten sam" opis="Najpierw zmień wielkość trójkąta i patrz na sinus. Potem zmień kąt.">
      <div className="mt-2">
        <Suwak nazwa="najdłuższy" w={c} min={3} max={10} zmien={setC} />
        <Suwak nazwa="kąt α" w={kat} min={15} max={75} krok={5} jedn="°" zmien={setKat} />
      </div>
      <Rysunek
        alt={`Trójkąt prostokątny z kątem ${kat} stopni. Naprzeciw ${pl(a, 1)}, przy kącie ${pl(b, 1)}, najdłuższy ${c}`}
        figura={{
          pkt: { A: [0, 0], C: [b, 0], B: [b, a], G: [10, 7] },
          pole: ["A", "C", "B"],
          boki: [{ od: "C", do: "B", label: pl(a, 1), color: "r" }, { od: "A", do: "C", label: pl(b, 1), color: "h" }, { od: "A", do: "B", label: pl(c), color: "l" }],
          katy: [{ w: "C", od: "A", do: "B", prosty: true }, { w: "A", od: "C", do: "B", label: `${kat}°` }],
        }}
      >
        <Wartosci dane={[
          { nazwa: `sin ${kat}°`, w: pl(sin(kat)), kolor: CZERWONY },
          { nazwa: `cos ${kat}°`, w: pl(cos(kat)), kolor: NIEBIESKI },
          { nazwa: `tg ${kat}°`, w: pl(sin(kat) / cos(kat)), kolor: FIOLETOWY },
        ]} />
        <p>Sinus to bok naprzeciw przez najdłuższy: około {pl(a, 1)} : {c}. Zmiana wielkości trójkąta nic tu nie zmienia. Zmienia tylko kąt.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Tablica: z kąta liczba, z liczby kąt ---------- */

const ZAGADKI = [
  { t: "sin α = 0,5", f: (k: number) => sin(k), cel: 0.5, kat: 30, rosnie: true },
  { t: "cos α = 0,5", f: (k: number) => cos(k), cel: 0.5, kat: 60, rosnie: false },
  { t: "tg α = 1", f: (k: number) => sin(k) / cos(k), cel: 1, kat: 45, rosnie: true },
  { t: "sin α ≈ 0,8", f: (k: number) => sin(k), cel: 0.8, kat: 53, rosnie: true },
  { t: "tg α ≈ 2", f: (k: number) => sin(k) / cos(k), cel: 2, kat: 63, rosnie: true },
];

export function TrygTablica() {
  const [kat, setKat] = useState(20);
  const [nr, setNr] = useState(0);
  const z = ZAGADKI[nr];
  const trafione = kat === z.kat;
  const zaMaly = kat < z.kat;
  return (
    <Ramka tytul="Znajdź kąt" opis="Wybierz zagadkę. Przesuwaj suwak, aż wartość będzie się zgadzać.">
      <div className="mt-3 flex flex-wrap gap-2">
        {ZAGADKI.map((q, i) => <button key={q.t} type="button" aria-pressed={i === nr} onClick={() => setNr(i)} className={przycisk(i === nr)}>{q.t}</button>)}
      </div>
      <div className="mt-2"><Suwak nazwa="kąt α" w={kat} min={1} max={89} jedn="°" zmien={setKat} /></div>
      <Rysunek
        alt={`Kąt ${kat} stopni w trójkącie z najdłuższym bokiem 1`}
        figura={{
          pkt: { A: [0, 0], C: [cos(kat), 0], B: [cos(kat), sin(kat)], G: [1, 1] },
          pole: ["A", "C", "B"],
          boki: [{ od: "C", do: "B", color: "r" }, { od: "A", do: "C", color: "h" }, { od: "A", do: "B", label: "1", color: "l" }],
          katy: [{ w: "A", od: "C", do: "B", label: `${kat}°` }],
        }}
      >
        <Wartosci dane={[
          { nazwa: `sin ${kat}°`, w: zTablicy(sin(kat)), kolor: CZERWONY },
          { nazwa: `cos ${kat}°`, w: zTablicy(cos(kat)), kolor: NIEBIESKI },
          { nazwa: `tg ${kat}°`, w: zTablicy(sin(kat) / cos(kat)), kolor: FIOLETOWY },
        ]} />
        <Wzor>{trafione ? `Dobrze! α = ${z.kat}°` : z.t}</Wzor>
        <p>
          {trafione
            ? "Tak samo szukasz w tablicy na karcie wzorów."
            : `Teraz wartość jest za ${z.f(kat) < z.cel ? "mała" : "duża"}. ${zaMaly ? "Zwiększ" : "Zmniejsz"} kąt.${z.rosnie ? "" : " Uwaga: cosinus maleje, gdy kąt rośnie."}`}
        </p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Drabina ---------- */

export function TrygDrabina() {
  const [kat, setKat] = useState(65);
  const [c, setC] = useState(5);
  const h = c * sin(kat), d = c * cos(kat);
  return (
    <Ramka tytul="Ustaw drabinę" opis="Zmień kąt i długość drabiny. Zobacz, jak wysoko sięga.">
      <div className="mt-2">
        <Suwak nazwa="drabina" w={c} min={3} max={7} jedn=" m" zmien={setC} />
        <Suwak nazwa="kąt" w={kat} min={20} max={85} krok={5} jedn="°" zmien={setKat} />
      </div>
      <Rysunek
        alt={`Drabina ${c} metrów pod kątem ${kat} stopni sięga na wysokość ${pl(h, 1)} metra`}
        figura={{
          pkt: { C: [0, 0], A: [-d, 0], B: [0, h], F: [0, 7.4], G: [-6.6, 0] },
          boki: [{ od: "G", do: "C", color: "m" }, { od: "C", do: "F", color: "m" }, { od: "C", do: "B", label: `${pl(h, 1)} m`, color: "r" }, { od: "A", do: "C", label: `${pl(d, 1)} m`, color: "h" }, { od: "A", do: "B", label: `${c} m`, color: "l", strona: -1 }],
          katy: [{ w: "C", od: "A", do: "B", prosty: true }, { w: "A", od: "C", do: "B", label: `${kat}°` }],
        }}
      >
        <Wzor>wysokość = {c} · sin {kat}° ≈ {pl(h, 1)} m</Wzor>
        <p>Od ściany: {c} · cos {kat}° ≈ {pl(d, 1)} m. {kat > 78 ? "Bardzo stromo! Taka drabina może się przewrócić do tyłu." : kat < 60 ? "Za płasko. Taka drabina może się ześlizgnąć." : "To dobry, bezpieczny kąt."}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Półkole: kąt od 0° do 180° ---------- */

export function TrygPolkole() {
  const [kat, setKat] = useState(50);
  const x = cos(kat), y = sin(kat);
  const rodzaj = kat === 0 ? "zerowy" : kat < 90 ? "ostry" : kat === 90 ? "prosty" : kat < 180 ? "rozwarty" : "półpełny";
  return (
    <Ramka tytul="Przekręć ramię za 90°" opis="Przesuwaj suwak od 0° do 180°. Patrz, kiedy pojawia się minus.">
      <div className="mt-2"><Suwak nazwa="kąt α" w={kat} min={0} max={180} krok={5} jedn="°" zmien={setKat} /></div>
      <Rysunek
        alt={`Kąt ${kat} stopni na półokręgu. Punkt ma współrzędne ${pl(x)} i ${pl(y)}`}
        figura={{
          pkt: { O: [0, 0], P: [x, y], I: [1, 0], F: [x, 0] },
          boki: [{ od: "F", do: "P", color: "r", dash: true }, { od: "O", do: "F", color: "h" }, { od: "O", do: "P", color: "l" }],
          katy: kat > 0 && kat < 180 ? [{ w: "O", od: "I", do: "P", label: `${kat}°` }] : [],
          punkty: [{ p: "P" }],
          okrag: { s: "O", r: 1 },
          osie: { x: [-1.15, 1.15], y: [-0.1, 1.1], bezLiczb: true },
        }}
      >
        <Wartosci dane={[
          { nazwa: "sin α (w górę)", w: pl(y), kolor: CZERWONY },
          { nazwa: "cos α (w bok)", w: pl(x), kolor: x < 0 ? CZERWONY : NIEBIESKI },
          { nazwa: "tg α", w: kat === 90 ? "nie ma" : pl(y / x), kolor: x < 0 ? CZERWONY : FIOLETOWY },
        ]} />
        <p>Kąt {rodzaj}. {x < 0 ? "Ramię idzie w lewo, więc cosinus jest ujemny." : x > 0 ? "Ramię idzie w prawo, więc cosinus jest dodatni." : "Ramię stoi pionowo: cosinus to 0, a tangens nie istnieje."} Sinus {y > 0 ? "jest dodatni" : "to 0"}.</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Jedynka: jedna czekolada na dwoje ---------- */

export function TrygJedynka() {
  const [kat, setKat] = useState(30);
  const s2 = sin(kat) ** 2, c2 = cos(kat) ** 2;
  return (
    <Ramka tytul="Jedna czekolada, dwie części" opis="Zmieniaj kąt. Jedna część rośnie, druga maleje, a razem jest zawsze 1.">
      <div className="mt-2"><Suwak nazwa="kąt α" w={kat} min={0} max={180} krok={5} jedn="°" zmien={setKat} /></div>
      <div className={KARTA}>
        <div className="flex h-14 overflow-hidden rounded-lg border-2 border-slate-700 text-sm font-bold text-white" role="img" aria-label={`Sinus kwadrat to ${pl(s2)}, cosinus kwadrat to ${pl(c2)}, razem 1`}>
          <div className="flex items-center justify-center overflow-hidden bg-red-600 transition-all duration-200 motion-reduce:transition-none" style={{ width: `${s2 * 100}%` }}>{s2 > 0.15 && pl(s2)}</div>
          <div className="flex items-center justify-center overflow-hidden bg-blue-600 transition-all duration-200 motion-reduce:transition-none" style={{ width: `${c2 * 100}%` }}>{c2 > 0.15 && pl(c2)}</div>
        </div>
        <Opis>
          <Wzor><span className="text-red-700">sin² α</span> + <span className="text-blue-700">cos² α</span> = {pl(s2)} + {pl(c2)} = 1</Wzor>
          <p>sin {kat}° ≈ {pl(sin(kat))}, a cos {kat}° ≈ {pl(cos(kat))}. {kat > 90 ? "Cosinus jest ujemny, ale jego kwadrat jest dodatni." : "Do paska wchodzą kwadraty tych liczb."}</p>
        </Opis>
      </div>
    </Ramka>
  );
}

/* ---------- Upraszczanie ze sprawdzaniem liczbą ---------- */

type Krok = { w: string; f: (s: number, c: number) => number; co: string };
const PRZYKLADY: { nazwa: string; kroki: Krok[] }[] = [
  { nazwa: "przed nawias", kroki: [
    { w: "sin³ α + sin α · cos² α", f: (s, c) => s ** 3 + s * c * c, co: "Szukaj klocka, który jest w obu kawałkach." },
    { w: "sin α · (sin² α + cos² α)", f: (s, c) => s * (s * s + c * c), co: "Wyciągamy sin α przed nawias." },
    { w: "sin α · 1", f: (s) => s, co: "W nawiasie jest jedynka trygonometryczna." },
    { w: "sin α", f: (s) => s, co: "Gotowe." },
  ] },
  { nazwa: "z tangensem", kroki: [
    { w: "tg α · cos α", f: (s, c) => (s / c) * c, co: "Jest tangens. Zamień go." },
    { w: "(sin α : cos α) · cos α", f: (s, c) => (s / c) * c, co: "Tangens to sinus przez cosinus." },
    { w: "sin α", f: (s) => s, co: "Dzielenie przez cos α i mnożenie przez cos α się znoszą." },
  ] },
  { nazwa: "ukryta jedynka", kroki: [
    { w: "(1 − cos² α) : sin α", f: (s, c) => (1 - c * c) / s, co: "Popatrz na nawias." },
    { w: "sin² α : sin α", f: (s) => (s * s) / s, co: "Z jedynki: 1 − cos² α = sin² α." },
    { w: "sin α", f: (s) => s, co: "Skracamy jeden sinus." },
  ] },
  { nazwa: "kwadrat sumy", kroki: [
    { w: "(sin α + cos α)² − 1", f: (s, c) => (s + c) ** 2 - 1, co: "Użyj wzoru na kwadrat sumy." },
    { w: "sin² α + 2 · sin α · cos α + cos² α − 1", f: (s, c) => s * s + 2 * s * c + c * c - 1, co: "Są trzy kawałki, nie dwa." },
    { w: "1 + 2 · sin α · cos α − 1", f: (s, c) => 1 + 2 * s * c - 1, co: "Kwadraty dają razem 1." },
    { w: "2 · sin α · cos α", f: (s, c) => 2 * s * c, co: "Jedynki się znoszą." },
  ] },
];

export function TrygUpraszczanie() {
  const [nr, setNr] = useState(0);
  const [ile, setIle] = useState(1);
  const [kat, setKat] = useState(30);
  const { kroki } = PRZYKLADY[nr];
  return (
    <Ramka tytul="Uprość i sprawdź liczbą" opis="Odkrywaj kroki po jednym. Po prawej widać wartość dla wybranego kąta. Nie może się zmienić.">
      <div className="mt-3 flex flex-wrap gap-2">
        {PRZYKLADY.map((q, i) => <button key={q.nazwa} type="button" aria-pressed={i === nr} onClick={() => { setNr(i); setIle(1); }} className={przycisk(i === nr)}>{q.nazwa}</button>)}
      </div>
      <div className="mt-2"><Suwak nazwa="kąt α" w={kat} min={10} max={80} krok={5} jedn="°" zmien={setKat} /></div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={GLOWNY} disabled={ile === kroki.length} onClick={() => setIle(ile + 1)}>Następny krok</button>
        <button type="button" className={przycisk(false)} onClick={() => setIle(1)}>Od nowa</button>
      </div>
      <ol className="mt-3 space-y-2" aria-live="polite">
        {kroki.slice(0, ile).map((k, i) => (
          <li key={i} className={`rounded-lg border p-3 ${i === kroki.length - 1 ? "border-green-300 bg-green-50" : "border-slate-200 bg-white"}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-bold text-slate-800">{k.w}</span>
              <span className="text-sm font-semibold tabular-nums text-violet-700">≈ {pl(k.f(sin(kat), cos(kat)), 3)}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{k.co}</p>
          </li>
        ))}
      </ol>
    </Ramka>
  );
}

/* ---------- Pole: dwa boki i kąt ---------- */

export function TrygPole() {
  const [a, setA] = useState(8);
  const [b, setB] = useState(5);
  const [kat, setKat] = useState(60);
  const [dwa, setDwa] = useState(false);
  const x = b * cos(kat), h = b * sin(kat), P = (a * h) / 2;
  const tepy = kat > 90, prosty = kat === 90;
  return (
    <Ramka tytul="Dwa boki i kąt: jakie pole?" opis="Zmieniaj boki i kąt. Kiedy pole jest największe? Potem dołóż drugi taki sam trójkąt.">
      <div className="mt-2">
        <Suwak nazwa="bok a" w={a} min={4} max={10} zmien={setA} />
        <Suwak nazwa="bok b" w={b} min={3} max={7} zmien={setB} />
        <Suwak nazwa="kąt" w={kat} min={20} max={160} krok={5} jedn="°" zmien={setKat} />
      </div>
      <button type="button" aria-pressed={dwa} className={`mt-2 ${GLOWNY}`} onClick={() => setDwa(!dwa)}>{dwa ? "Zabierz drugi trójkąt" : "Dołóż drugi taki sam trójkąt"}</button>
      <Rysunek
        alt={`${dwa ? "Równoległobok" : "Trójkąt"} o bokach ${a} i ${b} z kątem ${kat} stopni i wysokością ${pl(h, 1)}`}
        figura={{
          pkt: { A: [0, 0], B: [a, 0], C: [x, h], D: [x, 0], ...(dwa ? { E: [a + x, h] } : {}), G: [Math.min(0, x), 7] },
          pole: dwa ? ["A", "B", "E", "C"] : ["A", "B", "C"],
          boki: [
            ...(tepy ? [{ od: "D", do: "A", color: "m", dash: true }] : []),
            { od: "A", do: "B", label: `${a}`, color: "h" }, { od: "A", do: "C", label: `${b}`, color: "l", strona: tepy ? -1 : undefined },
            ...(dwa ? [{ od: "B", do: "C", color: "m", dash: true }] : []),
            ...(prosty ? [] : [{ od: "C", do: "D", label: `h = ${pl(h, 1)}`, color: "wynik", dash: true, strona: tepy ? undefined : -1 }]),
          ],
          katy: [{ w: "A", od: "B", do: "C", label: kat > 135 ? undefined : `${kat}°` }],
        }}
      >
        <Wzor>P = {dwa ? "" : "½ · "}{a} · {b} · sin {kat}° ≈ {pl(dwa ? 2 * P : P, 1)}</Wzor>
        <p>{dwa ? "Dwa trójkąty tworzą równoległobok, więc połowa znika ze wzoru." : prosty ? "Kąt prosty: sinus to 1, więc pole jest największe." : `Wysokość to ${b} · sin ${kat}° ≈ ${pl(h, 1)}.${tepy ? " Leży poza trójkątem, ale wzór działa." : ""}`}</p>
      </Rysunek>
    </Ramka>
  );
}

/* ---------- Twierdzenie cosinusów: nożyczki ---------- */

export function TrygCosinusy() {
  const [b, setB] = useState(8);
  const [c, setC] = useState(5);
  const [kat, setKat] = useState(60);
  const popr = 2 * b * c * cos(kat), a2 = b * b + c * c - popr;
  return (
    <Ramka tytul="Otwieraj nożyczki" opis="Dwa ostrza to boki b i c. Zmieniaj kąt i patrz na trzeci bok oraz na poprawkę do Pitagorasa.">
      <div className="mt-2">
        <Suwak nazwa="bok b" w={b} min={3} max={8} zmien={setB} />
        <Suwak nazwa="bok c" w={c} min={3} max={8} zmien={setC} />
        <Suwak nazwa="kąt α" w={kat} min={20} max={160} krok={5} jedn="°" zmien={setKat} />
      </div>
      <Rysunek
        alt={`Trójkąt o bokach ${b} i ${c} z kątem ${kat} stopni. Trzeci bok ma około ${pl(Math.sqrt(a2), 1)}`}
        figura={{
          pkt: { A: [0, 0], B: [b, 0], C: [c * cos(kat), c * sin(kat)], G: [Math.min(0, c * cos(kat)), Math.max(c, 5)] },
          pole: ["A", "B", "C"],
          boki: [{ od: "A", do: "B", label: `b = ${b}`, color: "h" }, { od: "A", do: "C", label: `c = ${c}`, color: "l" }, { od: "B", do: "C", label: `a ≈ ${pl(Math.sqrt(a2), 1)}`, color: "r" }],
          katy: [{ w: "A", od: "B", do: "C", label: kat > 135 ? undefined : `${kat}°` }],
        }}
      >
        <p>a² = {b}² + {c}² − 2 · {b} · {c} · {wNaw(cos(kat))}</p>
        <Wzor>a² ≈ {b * b + c * c} {popr < 0 ? "+" : "−"} {pl(Math.abs(popr), 1)} ≈ {pl(a2, 1)}</Wzor>
        <p>{kat === 90 ? "Kąt prosty: poprawka to 0. Został sam Pitagoras!" : kat < 90 ? "Kąt ostry: odejmujesz poprawkę. Bok jest krótszy niż przy kącie prostym." : "Kąt rozwarty: cosinus jest ujemny, więc poprawkę dodajesz. Bok jest dłuższy."}</p>
      </Rysunek>
    </Ramka>
  );
}
