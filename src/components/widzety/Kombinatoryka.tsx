"use client";

import { useState, type ReactNode } from "react";
import Szkic from "@/components/Szkic";
import type { WierszMiejsc } from "@/lib/typy";

/* Interaktywne elementy działu Kombinatoryka: drzewko możliwości, fabryka kodów i liczb, uściski dłoni. */

const RAMKA = "my-6 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4";
const przycisk = (wybrany: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm ${wybrany ? "border-indigo-600 bg-indigo-600 font-semibold text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

/** Polska odmiana po liczbie: 1 zestaw, 2 zestawy, 5 zestawów. */
function odmiana(n: number, [jeden, kilka, wiele]: [string, string, string]) {
  if (n === 1) return jeden;
  const d = n % 10, s = n % 100;
  return d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? kilka : wiele;
}

function Licznik({ nazwa, n, min, max, zmien }: { nazwa: string; n: number; min: number; max: number; zmien: (n: number) => void }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="min-w-20 font-medium">{nazwa}</span>
      <button type="button" aria-label={`Mniej: ${nazwa}`} disabled={n <= min} onClick={() => zmien(n - 1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">−</button>
      <span className="w-5 text-center text-lg font-bold" aria-live="polite">{n}</span>
      <button type="button" aria-label={`Więcej: ${nazwa}`} disabled={n >= max} onClick={() => zmien(n + 1)} className="size-9 rounded-md border border-slate-300 bg-white text-lg disabled:opacity-40">+</button>
    </div>
  );
}

/* ---------- Drzewko możliwości ---------- */

const UBRANIA: { nazwa: string; rzeczy: string[]; max: number }[] = [
  { nazwa: "Koszulki", rzeczy: ["biała", "czarna", "zielona", "żółta"], max: 4 },
  { nazwa: "Spodnie", rzeczy: ["długie", "krótkie", "dżinsy"], max: 3 },
  { nazwa: "Buty", rzeczy: ["trampki", "sandały"], max: 2 },
];

export function DrzewkoMozliwosci() {
  const [ile, setIle] = useState([2, 3, 1]);
  const [pokazane, setPokazane] = useState(0);
  const poziomy = UBRANIA.map((u, i) => u.rzeczy.slice(0, ile[i]));
  const zestawy = poziomy.reduce<string[][]>((acc, l) => acc.flatMap((z) => l.map((r) => [...z, r])), [[]]);
  const razem = zestawy.length;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Drzewko możliwości: ile strojów ułożysz?</p>
      <p className="mt-1 text-sm text-slate-600">Zmieniaj liczbę ubrań. Patrz, jak rośnie drzewko.</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {UBRANIA.map((u, i) => (
          <Licznik key={u.nazwa} nazwa={u.nazwa} n={ile[i]} min={1} max={u.max} zmien={(n) => { setIle(ile.map((x, j) => (j === i ? n : x))); setPokazane(0); }} />
        ))}
      </div>
      <div className="mt-3 rounded-lg bg-white p-3 shadow-sm">
        <Szkic szkic={{ alt: `Drzewko: ${ile[0]} razy ${ile[1]} razy ${ile[2]} to ${razem} końców gałązek`, panels: [{ type: "drzewko", levels: poziomy }] }} />
        <p className="mt-3 text-center text-lg font-bold text-indigo-900" aria-live="polite">
          {ile.join(" · ")} = {razem} {odmiana(razem, ["strój", "stroje", "strojów"])}
        </p>
        <p className="text-center text-sm text-slate-600">Tyle samo jest końców gałązek po prawej stronie.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={pokazane >= razem} onClick={() => setPokazane(pokazane + 1)} className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">Wypisz następny strój</button>
          <button type="button" disabled={pokazane >= razem} onClick={() => setPokazane(razem)} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-40">Wypisz wszystkie</button>
        </div>
        {pokazane > 0 && (
          <ol className="mt-3 grid gap-x-6 text-sm sm:grid-cols-2">
            {zestawy.slice(0, pokazane).map((z, i) => <li key={i}>{z.join(", ")}</li>)}
          </ol>
        )}
      </div>
    </div>
  );
}

/* ---------- Fabryka kodów i liczb ---------- */

type Warunek = "dowolna" | "parzysta" | "nieparzysta" | "piec";
const WARUNKI: { id: Warunek; nazwa: string; pasuje: (d: number) => boolean }[] = [
  { id: "dowolna", nazwa: "bez warunku", pasuje: () => true },
  { id: "parzysta", nazwa: "parzysta", pasuje: (d) => d % 2 === 0 },
  { id: "nieparzysta", nazwa: "nieparzysta", pasuje: (d) => d % 2 === 1 },
  { id: "piec", nazwa: "podzielna przez 5", pasuje: (d) => d % 5 === 0 },
];
const MIEJSCA = ["tysiące", "setki", "dziesiątki", "jedności"];

type Ustawienia = { cyfry: number[]; dl: number; powt: boolean; kod: boolean; warunek: Warunek };

/** Wszystkie napisy spełniające ustawienia, wypisane po kolei. */
function wypisz({ cyfry, dl, powt, kod, warunek }: Ustawienia): string[] {
  const ost = WARUNKI.find((w) => w.id === warunek)!.pasuje;
  let r: number[][] = [[]];
  for (let i = 0; i < dl; i++) {
    r = r.flatMap((z) =>
      cyfry.filter((c) => (powt || !z.includes(c)) && (kod || i > 0 || c !== 0) && (i < dl - 1 || ost(c))).map((c) => [...z, c]),
    );
  }
  return r.map((z) => z.join(""));
}

/** Rozpisanie na kratki: zwykle jeden rząd, a gdy cyfry są różne i zero może stać na końcu – dwa przypadki. */
function kratki({ cyfry, dl, powt, kod, warunek }: Ustawienia): { rzad: WierszMiejsc; ile: number }[] {
  const n = cyfry.length;
  const zero = cyfry.includes(0);
  const ost = cyfry.filter(WARUNKI.find((w) => w.id === warunek)!.pasuje);
  const nazwy = kod ? Array.from({ length: dl }, (_, i) => `${i + 1}.`) : MIEJSCA.slice(4 - dl);
  const wolno = (x: number) => Math.max(0, x);
  const rzad = (liczby: number[], label?: string) => {
    const ile = liczby.reduce((a, x) => a * x, 1);
    return { rzad: { label, slots: liczby.map((x, i) => ({ n: String(x), top: nazwy[i] })), result: `= ${ile}` }, ile };
  };
  const pierwsza = !kod && zero ? n - 1 : n;
  if (powt) return [rzad(Array.from({ length: dl }, (_, i) => (i === dl - 1 ? ost.length : i === 0 ? pierwsza : n)))];
  if (warunek === "dowolna") return [rzad(Array.from({ length: dl }, (_, i) => (i === 0 ? pierwsza : wolno(n - i))))];
  // cyfry różne i warunek na końcu: najpierw jedności, potem pierwsza cyfra, potem środek
  const zPoczatkiem = (ileOst: number, ilePierwszych: number, label?: string) =>
    rzad(Array.from({ length: dl }, (_, i) => (i === dl - 1 ? ileOst : i === 0 ? wolno(ilePierwszych) : wolno(n - 1 - i))), label);
  if (kod || !zero) return [zPoczatkiem(ost.length, n - 1)];
  const bezZera = ost.filter((c) => c !== 0).length;
  if (!ost.includes(0)) return [zPoczatkiem(bezZera, n - 2)];
  if (bezZera === 0) return [zPoczatkiem(1, n - 1)];
  return [zPoczatkiem(1, n - 1, "0 stoi na końcu"), zPoczatkiem(bezZera, n - 2, "na końcu nie ma 0")];
}

export function FabrykaLiczb({ kod: kodStart = false }: { kod?: boolean }) {
  const [u, setU] = useState<Ustawienia>({ cyfry: kodStart ? [1, 2, 3, 4] : [0, 1, 2, 3, 4], dl: 3, powt: true, kod: kodStart, warunek: "dowolna" });
  const zmien = (z: Partial<Ustawienia>) => setU({ ...u, ...z });
  const lista = wypisz(u);
  const rozpis = kratki(u);
  const slowa: [string, string, string] = u.kod ? ["kod", "kody", "kodów"] : ["liczba", "liczby", "liczb"];
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">{u.kod ? "Fabryka kodów" : "Fabryka liczb"}: ustaw zasady i zobacz, ile ich jest</p>
      <div className="mt-3 space-y-3">
        <div>
          <p className="text-sm font-medium">Których cyfr wolno użyć?</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {Array.from({ length: 10 }, (_, c) => {
              const jest = u.cyfry.includes(c);
              return (
                <button key={c} type="button" aria-pressed={jest} disabled={jest && u.cyfry.length === 1}
                  onClick={() => zmien({ cyfry: jest ? u.cyfry.filter((x) => x !== c) : [...u.cyfry, c].sort((a, b) => a - b) })}
                  className={`size-9 rounded-md border text-lg font-bold ${jest ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-500"}`}>
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={u.kod} onClick={() => zmien({ kod: true, warunek: "dowolna" })} className={przycisk(u.kod)}>kod (zero z przodu wolno)</button>
          <button type="button" aria-pressed={!u.kod} onClick={() => zmien({ kod: false })} className={przycisk(!u.kod)}>liczba (zero z przodu nie)</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={u.powt} onClick={() => zmien({ powt: true })} className={przycisk(u.powt)}>cyfry mogą się powtarzać</button>
          <button type="button" aria-pressed={!u.powt} onClick={() => zmien({ powt: false })} className={przycisk(!u.powt)}>każda cyfra inna</button>
        </div>
        {!u.kod && (
          <div className="flex flex-wrap gap-2">
            {WARUNKI.map((w) => <button key={w.id} type="button" aria-pressed={u.warunek === w.id} onClick={() => zmien({ warunek: w.id })} className={przycisk(u.warunek === w.id)}>{w.nazwa}</button>)}
          </div>
        )}
        <Licznik nazwa="Ile miejsc" n={u.dl} min={2} max={4} zmien={(dl) => zmien({ dl })} />
      </div>
      <div className="mt-3 rounded-lg bg-white p-3 shadow-sm">
        <Szkic szkic={{ alt: `Kratki: ${rozpis.map((r) => r.rzad.slots.map((s) => s.n).join(" razy ")).join(" oraz ")}`, panels: [{ type: "miejsca", miejsca: rozpis.map((r) => r.rzad) }] }} />
        <p className="mt-2 text-center text-lg font-bold text-indigo-900" aria-live="polite">
          {rozpis.length > 1 && `${rozpis.map((r) => r.ile).join(" + ")} = `}{lista.length} {odmiana(lista.length, slowa)}
        </p>
        {lista.length > 0 && (
          <p className="mt-1 break-words text-center text-sm text-slate-600">
            {lista.slice(0, 18).join(", ")}{lista.length > 18 && " …"}
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- Uściski dłoni ---------- */

const IMIONA = ["A", "B", "C", "D", "E", "F", "G", "H"];

export function UsciskiDloni() {
  const [n, setN] = useState(5);
  const [krok, setKrok] = useState(0);
  const pkt = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round(130 + 95 * Math.cos(a)), Math.round(125 + 95 * Math.sin(a))];
  });
  const skladniki = Array.from({ length: krok }, (_, i) => n - 1 - i);
  const suma = skladniki.reduce((a, x) => a + x, 0);
  const koniec = krok >= n - 1;
  let info: ReactNode = `Osoba ${IMIONA[krok]} podchodzi do wszystkich, z którymi jeszcze się nie witała.`;
  if (koniec) info = <>Każdy z {n} podał rękę {n - 1} osobom. Każdy uścisk policzylibyśmy dwa razy, więc dzielimy przez 2: <b>{n} · {n - 1} : 2 = {(n * (n - 1)) / 2}</b></>;
  return (
    <div className={RAMKA}>
      <p className="font-semibold text-indigo-900">Uściski dłoni: każdy wita się z każdym</p>
      <div className="mt-3"><Licznik nazwa="Ile osób" n={n} min={2} max={8} zmien={(x) => { setN(x); setKrok(0); }} /></div>
      <div className="mt-3 rounded-lg bg-white p-3 shadow-sm">
        <svg viewBox="0 0 260 250" className="mx-auto w-full max-w-xs" role="img" aria-label={`${n} osób, narysowanych uścisków: ${suma}`}>
          {pkt.flatMap((a, i) => pkt.slice(i + 1).map((b, j) => {
            if (i >= krok) return null;
            const nowe = i === krok - 1;
            return <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={nowe ? "#dc2626" : "#7c3aed"} strokeWidth={nowe ? 3 : 1.8} />;
          }))}
          {pkt.map((a, i) => (
            <g key={i}>
              <circle cx={a[0]} cy={a[1]} r={17} fill={i === krok - 1 ? "#fee2e2" : "#dbeafe"} stroke={i === krok - 1 ? "#dc2626" : "#2563eb"} strokeWidth={2} />
              <text x={a[0]} y={a[1] + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e293b">{IMIONA[i]}</text>
            </g>
          ))}
        </svg>
        <p className="mt-2 text-center text-lg font-bold text-indigo-900" aria-live="polite">
          {krok === 0 ? "Jeszcze nikt się nie przywitał" : `${skladniki.length > 1 ? `${skladniki.join(" + ")} = ` : ""}${suma} ${odmiana(suma, ["uścisk", "uściski", "uścisków"])}`}
        </p>
        <p className="mt-1 text-center text-sm text-slate-600">{info}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" disabled={koniec} onClick={() => setKrok(krok + 1)} className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">Następna osoba się wita</button>
          <button type="button" onClick={() => setKrok(0)} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm">Od nowa</button>
        </div>
      </div>
    </div>
  );
}
