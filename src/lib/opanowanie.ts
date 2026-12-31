"use client";

// Postęp i stopień opanowania materiału, liczone z danych powtórek (oceny i karty FSRS).
// Każde pytanie quizu, zadanie z lekcji i zadanie ze sprawdzianu ma wynik 0–1:
//   nierozwiązane 0; ostatnio „nie umiem” 0,05; „trudne” 0,25 + pamięć; „dobrze” 0,4 + pamięć,
//   gdzie pamięć rośnie z odstępem powtórek (stabilność FSRS) do 0,6 przy 30 dniach.
// Opanowanie lekcji = średni wynik wszystkich jej elementów (także nierozwiązanych).

import { rozbierzIdPowtorki } from "./idPowtorki";
import { opanowany, pozaPowtorkami, type StanPowtorek, type Wpis } from "./powtorki";

export function wynikElementu(w: Wpis | undefined): number {
  if (!w) return 0;
  const r = w.h.at(-1)?.r ?? 3;
  if (r <= 1) return 0.05;
  const pamiec = 0.6 * Math.min(1, (w.k.stability ?? 0) / 30);
  return Math.min(1, (r === 2 ? 0.25 : 0.4) + pamiec);
}

export type Opanowanie = { zrobione: number; ile: number; procent: number };

/** Opanowanie podanych elementów (id z systemu powtórek). */
export function opanowanieElementow(stan: StanPowtorek, ids: string[]): Opanowanie {
  let suma = 0, zrobione = 0;
  for (const id of ids) {
    const w = stan.karty[id];
    if (w) zrobione++;
    suma += wynikElementu(w);
  }
  return { zrobione, ile: ids.length, procent: ids.length ? Math.round((100 * suma) / ids.length) : 0 };
}

/** Opanowanie lekcji (lub kilku): `ile` = liczba wszystkich zadań i pytań lekcji. */
export function opanowanieLekcji(stan: StanPowtorek, lekcje: { id: string; ile: number }[]): Opanowanie {
  const ids = new Set(lekcje.map((l) => l.id));
  let suma = 0, zrobione = 0;
  for (const [id, w] of Object.entries(stan.karty)) {
    const m = id.match(/^(.+)#[qzb]:/);
    if (!m || !ids.has(m[1])) continue;
    zrobione++;
    suma += wynikElementu(w);
  }
  const ile = lekcje.reduce((s, l) => s + l.ile, 0);
  return { zrobione: Math.min(zrobione, ile), ile, procent: ile ? Math.min(100, Math.round((100 * suma) / ile)) : 0 };
}

// ---------- postęp całego materiału (ścieżka maturalna albo wszystkie działy) ----------

/** Materiał jednej lekcji: liczba pytań quizów (q), zadań (z) i zadań jednego sprawdzianu (b). */
export type MaterialLekcji = { id: string; q: number; z: number; b: number };

export type PostepMaterialu = { ile: number; przerobione: number; opanowane: number };

/**
 * Ile materiału uczeń przerobił (rozwiązał choć raz) i ile z tego opanował. Opanowane jest:
 * pytanie quizu bez żadnej pomyłki (nie wraca do powtórek) oraz element z powtórką odłożoną na co najmniej 3 tygodnie.
 * Ze sprawdzianu lekcji liczy się tyle zadań, ile losuje jeden zestaw, a nie cała baza –
 * inaczej uczeń po wszystkich lekcjach i sprawdzianach nie doszedłby do 100%.
 */
export function postepMaterialu(stan: StanPowtorek, lekcje: MaterialLekcji[]): PostepMaterialu {
  const licznik = new Map(lekcje.map((l) => [l.id, { q: [0, 0], z: [0, 0], b: [0, 0] }]));
  for (const [id, w] of Object.entries(stan.karty)) {
    const e = rozbierzIdPowtorki(id);
    if (!e || (e.rodzaj !== "q" && e.rodzaj !== "z" && e.rodzaj !== "b")) continue;
    const l = licznik.get(e.lekcja)?.[e.rodzaj];
    if (!l) continue;
    l[0]++;
    if (opanowany(w) || pozaPowtorkami(id, w)) l[1]++;
  }
  const suma: PostepMaterialu = { ile: 0, przerobione: 0, opanowane: 0 };
  for (const l of lekcje) {
    const n = licznik.get(l.id)!;
    for (const r of ["q", "z", "b"] as const) {
      suma.ile += l[r];
      suma.przerobione += Math.min(l[r], n[r][0]);
      suma.opanowane += Math.min(l[r], n[r][1]);
    }
  }
  return suma;
}

export type Poziom = { nazwa: string; opis: string; pill: string; pasek: string; kropka: string };

export const POZIOMY: Poziom[] = [
  { nazwa: "nie zaczęte", opis: "jeszcze nic nie rozwiązane", pill: "bg-slate-100 text-slate-600", pasek: "bg-slate-300", kropka: "bg-slate-300" },
  { nazwa: "początek", opis: "opanowanie poniżej 30%", pill: "bg-rose-100 text-rose-800", pasek: "bg-rose-500", kropka: "bg-rose-500" },
  { nazwa: "ćwiczysz", opis: "30–54%", pill: "bg-amber-100 text-amber-800", pasek: "bg-amber-500", kropka: "bg-amber-500" },
  { nazwa: "dobrze", opis: "55–79%", pill: "bg-lime-100 text-lime-800", pasek: "bg-lime-500", kropka: "bg-lime-500" },
  { nazwa: "opanowane", opis: "80% i więcej (zadania pamiętasz od tygodni)", pill: "bg-emerald-100 text-emerald-800", pasek: "bg-emerald-600", kropka: "bg-emerald-600" },
];

export function poziom(o: Opanowanie): Poziom {
  if (o.zrobione === 0) return POZIOMY[0];
  if (o.procent < 30) return POZIOMY[1];
  if (o.procent < 55) return POZIOMY[2];
  if (o.procent < 80) return POZIOMY[3];
  return POZIOMY[4];
}
