// Punkty (XP) i serie dni nauki, liczone z historii ocen w powtórkach.
// Nic osobno nie zapisujemy: każda ocena w powtórkach ma datę, rodzaj elementu i wynik, więc XP i serie
// same synchronizują się z kontem razem z powtórkami.
//
// XP za element: podstawa zależna od rodzaju × mnożnik wyniku.
//   podstawa: pytanie quizu 5, zadanie z lekcji 10, zadanie ze sprawdzianu 15, pytanie z teorii 3;
//   mnożnik: wszystko dobrze 100%, co najmniej połowa 60%, mniej 20% (za próbę też coś jest, ale mało).
// Ten sam element liczy się raz dziennie (pierwsza próba danego dnia), żeby nie dało się „nabijać” punktów,
// rozwiązując w kółko to samo zadanie.
//
// Seria: liczba dni z rzędu z co najmniej jednym rozwiązanym zadaniem lub powtórką.
// Zamrożenie: jeden dzień przerwy w tygodniu (pon.–niedz.) nie przerywa serii, ale też jej nie wydłuża.
// Dziś jeszcze bez nauki nie przerywa serii – jest czas do północy.

import type { OcenaZapis, StanPowtorek } from "./powtorki";

export const PODSTAWA_XP: Record<string, number> = { q: 5, z: 10, b: 15, f: 3, t: 3 };
export const CEL_DNIA_XP = 50;

/** Mnożnik XP z wyniku 0–1 (te same progi co ocena w powtórkach). */
export function mnoznikWyniku(w: number) {
  if (w >= 0.999) return 1;
  if (w >= 0.5) return 0.6;
  return 0.2;
}

export function xpZaOcene(rodzaj: string, w: number) {
  const podstawa = PODSTAWA_XP[rodzaj] ?? 5;
  return Math.max(1, Math.round(podstawa * mnoznikWyniku(w)));
}

/** Rodzaj elementu z id powtórki (q, z, b, f, t). */
export const rodzajZId = (id: string) => id.match(/#([qzbft]):/)?.[1] ?? "z";

/** Klucz dnia w czasie lokalnym: „2026-12-21”. */
export function dzien(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const dzienISO = (iso: string) => dzien(new Date(iso));

/** Czy wpis historii to „archiwum” (starsze oceny zwinięte, gdy historia elementu się zapełni). */
export const czyArchiwum = (o: OcenaZapis) => o.r === 0;

/**
 * XP za każdą ocenę w historii jednego elementu, w kolejności wpisów (archiwum: jego zapisane XP).
 * Liczy się tylko pierwsza ocena elementu w danym dniu.
 */
export function xpHistorii(id: string, h: OcenaZapis[]): number[] {
  const rodzaj = rodzajZId(id);
  const byly = new Set<string>();
  return h.map((o) => {
    if (czyArchiwum(o)) {
      for (const d of o.s ?? []) byly.add(d);
      return o.x ?? 0;
    }
    const d = dzienISO(o.d);
    if (byly.has(d)) return 0;
    byly.add(d);
    return xpZaOcene(rodzaj, o.w);
  });
}

/**
 * Zwija najstarsze oceny w jeden wpis-archiwum, gdy historia przekracza limit,
 * żeby zdobyte XP i dni nauki nie znikały razem ze starymi ocenami.
 */
export function zwinHistorie(id: string, h: OcenaZapis[], limit: number): OcenaZapis[] {
  if (h.length <= limit) return h;
  const ile = h.length - limit + 1; // tyle najstarszych wpisów trafia do archiwum
  const xp = xpHistorii(id, h);
  const stare = h.slice(0, ile);
  const dni = new Set<string>();
  let suma = 0;
  stare.forEach((o, i) => {
    suma += xp[i];
    if (czyArchiwum(o)) (o.s ?? []).forEach((d) => dni.add(d));
    else dni.add(dzienISO(o.d));
  });
  const archiwum: OcenaZapis = { d: stare[0].d, r: 0, w: 0, x: suma, s: [...dni].sort() };
  return [archiwum, ...h.slice(ile)];
}

/** XP zdobyte w poszczególnych dniach (klucz dnia → XP) i liczba ocen. */
export function xpWedlugDni(stan: StanPowtorek) {
  const dni = new Map<string, number>();
  for (const [id, w] of Object.entries(stan.karty)) {
    const xp = xpHistorii(id, w.h);
    w.h.forEach((o, i) => {
      if (czyArchiwum(o)) {
        // XP archiwum przypisujemy do jego ostatniego dnia, a pozostałe dni liczymy jako dni nauki
        const s = o.s ?? [];
        s.forEach((d, j) => dni.set(d, (dni.get(d) ?? 0) + (j === s.length - 1 ? xp[i] : 0)));
        return;
      }
      const d = dzienISO(o.d);
      dni.set(d, (dni.get(d) ?? 0) + xp[i]);
    });
  }
  return dni;
}

export type WynikDnia = { dobrze: number; razem: number };
export type StatystykaDnia = { zadania: WynikDnia; quizy: WynikDnia; teoria: WynikDnia };

/**
 * Ile elementów uczeń rozwiązał w poszczególnych dniach i ile z nich poprawnie za pierwszym razem.
 * Każdy element liczy się raz dziennie: decyduje jego pierwsza ocena danego dnia (jak w XP),
 * więc poprawienie błędu w kolejnej rundzie tego samego dnia nie zmienia wyniku.
 * Dni z archiwum (zwinięte stare oceny) pomijamy, bo nie ma w nich wyników.
 */
export function pierwszeProbyWedlugDni(stan: StanPowtorek) {
  const dni = new Map<string, StatystykaDnia>();
  for (const [id, w] of Object.entries(stan.karty)) {
    const rodzaj = rodzajZId(id);
    const grupa = rodzaj === "q" ? "quizy" : rodzaj === "f" || rodzaj === "t" ? "teoria" : "zadania";
    const byly = new Set<string>();
    for (const o of w.h) {
      if (czyArchiwum(o)) {
        for (const d of o.s ?? []) byly.add(d);
        continue;
      }
      const d = dzienISO(o.d);
      if (byly.has(d)) continue;
      byly.add(d);
      const s = dni.get(d) ?? { zadania: { dobrze: 0, razem: 0 }, quizy: { dobrze: 0, razem: 0 }, teoria: { dobrze: 0, razem: 0 } };
      s[grupa].razem++;
      if (o.w >= 0.999) s[grupa].dobrze++;
      dni.set(d, s);
    }
  }
  return dni;
}

const dodajDni = (d: Date, n: number) => {
  const k = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  return k;
};
/** Poniedziałek tygodnia, w którym jest dzień (klucz). */
const tydzien = (d: Date) => dzien(dodajDni(d, -((d.getDay() + 6) % 7)));

export type Seria = {
  /** bieżąca seria (dni) */
  dni: number;
  /** najdłuższa seria w historii */
  rekord: number;
  /** czy dziś już była nauka */
  dzis: boolean;
  /** czy w tym tygodniu zamrożenie jest już wykorzystane (przez dzień w bieżącej serii) */
  zamrozenieWykorzystane: boolean;
  /** dni wybaczone zamrożeniem w bieżącej serii */
  zamrozone: string[];
};

/** Seria liczona wstecz od dnia `teraz`; `aktywne` = dni z nauką. */
export function policzSerie(aktywne: Set<string>, teraz: Date): Seria {
  const dzis = dzien(teraz);
  const najstarszy = [...aktywne].sort()[0];
  const zamrozone: string[] = [];
  const tygodnieZZamrozeniem = new Set<string>();
  let dni = 0;
  if (najstarszy) {
    // dziś bez nauki jeszcze nie przerywa serii
    let d = aktywne.has(dzis) ? new Date(teraz) : dodajDni(teraz, -1);
    let wybaczone: string[] = [];
    while (dzien(d) >= najstarszy) {
      const k = dzien(d);
      if (aktywne.has(k)) {
        dni++;
        zamrozone.push(...wybaczone);
        wybaczone = [];
      } else {
        const t = tydzien(d);
        if (tygodnieZZamrozeniem.has(t) || wybaczone.length > 0) break; // dwa dni przerwy pod rząd przerywają serię
        tygodnieZZamrozeniem.add(t);
        wybaczone.push(k);
      }
      d = dodajDni(d, -1);
    }
  }
  return {
    dni,
    rekord: Math.max(dni, rekordSerii(aktywne)),
    dzis: aktywne.has(dzis),
    zamrozenieWykorzystane: zamrozone.some((k) => tydzien(new Date(`${k}T12:00:00`)) === tydzien(teraz)),
    zamrozone,
  };
}

/** Najdłuższa seria w historii (te same zasady: jeden wolny dzień w tygodniu). */
export function rekordSerii(aktywne: Set<string>) {
  const posortowane = [...aktywne].sort();
  if (posortowane.length === 0) return 0;
  let rekord = 0, biezaca = 0;
  let tydzienZamrozenia: string | null = null;
  let d = new Date(`${posortowane[0]}T12:00:00`);
  const koniec = posortowane[posortowane.length - 1];
  let wybaczony = false;
  while (dzien(d) <= koniec) {
    const k = dzien(d);
    if (aktywne.has(k)) {
      biezaca++;
      wybaczony = false;
    } else {
      const t = tydzien(d);
      if (tydzienZamrozenia !== t && !wybaczony) {
        tydzienZamrozenia = t;
        wybaczony = true;
      } else {
        biezaca = 0;
        wybaczony = false;
        tydzienZamrozenia = null;
      }
    }
    rekord = Math.max(rekord, biezaca);
    d = dodajDni(d, 1);
  }
  return rekord;
}

export type Postepy = {
  xp: number;
  xpDzis: number;
  dni: Map<string, number>;
  seria: Seria;
};

export function policzPostepy(stan: StanPowtorek, teraz: Date): Postepy {
  const dni = xpWedlugDni(stan);
  let xp = 0;
  for (const v of dni.values()) xp += v;
  return { xp, xpDzis: dni.get(dzien(teraz)) ?? 0, dni, seria: policzSerie(new Set(dni.keys()), teraz) };
}

/** XP za ostatnią ocenę elementu (0, gdy ten element był już dziś liczony). */
export function xpOstatniejOceny(id: string, h: OcenaZapis[]) {
  const xp = xpHistorii(id, h);
  return xp.at(-1) ?? 0;
}

export { dodajDni, tydzien };
