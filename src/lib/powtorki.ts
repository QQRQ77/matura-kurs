"use client";

// System powtórek rozłożonych w czasie (algorytm FSRS, następca SuperMemo/SM-2, ten sam co w Anki).
// Każde zadanie, które uczeń rozwiąże (pytanie quizu, zadanie z lekcji, zadanie ze sprawdzianu),
// dostaje „kartę” z terminem następnej powtórki. Wynik (0–1) zamieniamy na ocenę FSRS:
//   wszystko dobrze → „dobrze” (Good), co najmniej połowa → „trudne” (Hard), mniej → „nie umiem” (Again).
// Karty są w localStorage, a u zalogowanych także w Supabase (tabela powtorki).

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from "ts-fsrs";
import { czyFiszka, rozbierzIdPowtorki } from "./idPowtorki";
import { zwinHistorie } from "./postepy";
import { supabasePrzegladarka } from "./supabase/klient";

type KartaZapis = Omit<Card, "due" | "last_review"> & { due: string; last_review?: string };

/**
 * Jedna ocena w historii: data (ISO), ocena FSRS (1 nie umiem, 2 trudne, 3 dobrze) i wynik 0–1.
 * p = 1: ocena elementu, którego termin powtórki już minął (do dziennego limitu powtórek).
 * r = 0 to archiwum starszych ocen (gdy historia się zapełni): x = zdobyte w nich XP, s = dni nauki (zob. postepy.ts).
 */
export type OcenaZapis = { d: string; r: number; w: number; x?: number; s?: string[]; p?: 1 };

/** Element w systemie powtórek. */
export type Wpis = {
  /** karta FSRS (termin, stabilność pamięci, trudność…) */
  k: KartaZapis;
  /** kiedy zmieniono (ISO) – do łączenia danych z przeglądarki i z konta */
  z: string;
  /** karta sprzed ostatniej oceny (null = nowa), żeby samoocenę można było poprawić */
  p?: KartaZapis | null;
  /** znacznik widoku, w którym wystawiono ostatnią ocenę */
  t?: string;
  /** ostatnie oceny */
  h: OcenaZapis[];
  /** kiedy element trafił do powtórek (ISO) – do dziennego limitu nowych fiszek */
  u?: string;
};

export type StanPowtorek = { wersja: 1; wlasciciel?: string | null; karty: Record<string, Wpis> };

export const KLUCZ_POWTOREK = "matura-powtorki";
const ZDARZENIE = "matura-powtorki-zmiana";
const HISTORIA = 20;

const harmonogram = fsrs(
  generatorParameters({
    request_retention: 0.9,
    maximum_interval: 180,
    enable_fuzz: true,
    // źle rozwiązane zadanie wraca jeszcze tego samego dnia (po 10 minutach)
    learning_steps: ["10m"],
    relearning_steps: ["10m"],
  }),
);

/** Ocena FSRS z wyniku 0–1 (ułamek punktów albo kroków zrobionych samodzielnie). */
export function ocenaZWyniku(wynik: number): Grade {
  if (wynik >= 0.999) return Rating.Good;
  if (wynik >= 0.5) return Rating.Hard;
  return Rating.Again;
}

export const NAZWA_OCENY: Record<number, string> = { 1: "nie umiem", 2: "trudne", 3: "dobrze", 4: "łatwe" };

const doZapisu = (c: Card): KartaZapis => ({ ...c, due: c.due.toISOString(), last_review: c.last_review?.toISOString() });
const zZapisu = (k: KartaZapis): Card => ({ ...k, due: new Date(k.due), last_review: k.last_review ? new Date(k.last_review) : undefined });

export const termin = (w: Wpis) => new Date(w.k.due);

/**
 * Pytanie z quizu, na które uczeń nigdy nie odpowiedział źle, nie wraca do powtórek
 * (quiz sprawdza zrozumienie w trakcie lekcji; do powtórek trafiają tylko pomyłki).
 */
export function pozaPowtorkami(id: string, w: Wpis) {
  if (rozbierzIdPowtorki(id)?.rodzaj !== "q") return false;
  const oceny = w.h.filter((o) => o.r > 0);
  return oceny.length > 0 && oceny.every((o) => o.r === Rating.Good);
}
/** Karta „opanowana”: następna powtórka za co najmniej 3 tygodnie. */
export const opanowany = (w: Wpis) => w.k.state === State.Review && w.k.scheduled_days >= 21;

// ---------- zapis w przeglądarce ----------

const PUSTY: StanPowtorek = { wersja: 1, karty: {} };

function odczytajSurowy() {
  try {
    return localStorage.getItem(KLUCZ_POWTOREK);
  } catch {
    return null;
  }
}

const cache = { surowy: undefined as string | null | undefined, stan: PUSTY };
function parsuj(surowy: string | null): StanPowtorek {
  if (surowy === cache.surowy) return cache.stan;
  let stan = PUSTY;
  try {
    const s = surowy ? (JSON.parse(surowy) as StanPowtorek) : null;
    if (s && s.wersja === 1 && s.karty) stan = s;
  } catch {
    stan = PUSTY;
  }
  cache.surowy = surowy;
  cache.stan = stan;
  return stan;
}

export function wczytajPowtorki(): StanPowtorek {
  return parsuj(odczytajSurowy());
}

let pamiec: StanPowtorek | null = null; // gdy localStorage nie działa (np. tryb prywatny)

function zapisz(stan: StanPowtorek) {
  try {
    localStorage.setItem(KLUCZ_POWTOREK, JSON.stringify(stan));
    pamiec = null;
  } catch {
    pamiec = stan;
  }
  window.dispatchEvent(new Event(ZDARZENIE));
}

function subskrybuj(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ZDARZENIE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ZDARZENIE, cb);
  };
}

const migawka = () => pamiec ?? wczytajPowtorki();

/** Stan powtórek (null podczas renderowania na serwerze i przed hydratacją). */
export function useStanPowtorek(): StanPowtorek | null {
  return useSyncExternalStore(subskrybuj, migawka, () => null);
}

// ---------- ocenianie ----------

/**
 * Zapisuje wynik rozwiązania elementu i wylicza termin następnej powtórki.
 * Jeden widok (token) liczy się raz: ponowna próba po „Spróbuj ponownie” nie poprawia oceny.
 * Wyjątek: `nadpisz` (np. samoocena wg kryteriów po krokach prowadzonych) zastępuje ocenę z tego widoku.
 */
export function zapiszOcene(id: string, wynik: number, token: string, nadpisz = false) {
  zapiszOceny([[id, wynik]], token, nadpisz);
}

/** Jak zapiszOcene, ale dla wielu elementów naraz (cały arkusz): jeden zapis w przeglądarce i na koncie. */
export function zapiszOceny(wyniki: [id: string, wynik: number][], token: string, nadpisz = false) {
  const stan = migawka();
  const nowe = wyniki.flatMap(([id, wynik]): [string, Wpis][] => {
    const wpis = nowyWpis(id, stan.karty[id], wynik, token, nadpisz);
    return wpis ? [[id, wpis]] : [];
  });
  if (nowe.length === 0) return;
  zapisz({ ...stan, karty: { ...stan.karty, ...Object.fromEntries(nowe) } });
  void wyslij(nowe);
}

/** Karta po ocenie albo null, gdy ten widok już ocenił element i nie wolno nadpisać. */
function nowyWpis(id: string, stary: Wpis | undefined, wynik: number, token: string, nadpisz: boolean): Wpis | null {
  const teraz = new Date();
  let baza: Card;
  let historia = stary?.h ?? [];
  let poprzednia: KartaZapis | null;
  if (stary && stary.t === token) {
    if (!nadpisz) return null;
    poprzednia = stary.p ?? null;
    baza = poprzednia ? zZapisu(poprzednia) : createEmptyCard(teraz);
    historia = historia.slice(0, -1);
  } else {
    poprzednia = stary ? stary.k : null;
    baza = stary ? zZapisu(stary.k) : createEmptyCard(teraz);
  }
  const w = Math.max(0, Math.min(1, wynik));
  const r = ocenaZWyniku(w);
  // Zadanie (z lekcji, sprawdzianu, arkusza) zrobione dobrze za pierwszym razem wraca dopiero po ok. 10 dniach
  // (FSRS „łatwe”), a nie po 2 – inaczej uczeń robiący kilka lekcji dziennie ma setki powtórek.
  const rodzaj = rozbierzIdPowtorki(id)?.rodzaj;
  const latwe = r === Rating.Good && baza.state === State.New && (rodzaj === "z" || rodzaj === "b");
  const karta = harmonogram.next(baza, teraz, latwe ? Rating.Easy : r).card;
  const powtorka = Boolean(poprzednia && new Date(poprzednia.due).getTime() <= koniecDnia(teraz).getTime());
  return {
    k: doZapisu(karta),
    z: teraz.toISOString(),
    p: poprzednia,
    t: token,
    h: zwinHistorie(id, [...historia, { d: teraz.toISOString(), r, w: Math.round(w * 100) / 100, ...(powtorka ? { p: 1 as const } : {}) }], HISTORIA),
    u: stary?.u ?? stary?.h[0]?.d ?? teraz.toISOString(),
  };
}

/**
 * Hook dla zadania: `ocen(wynik)` zapisuje wynik 0–1, `wpis` to karta po ocenie z tego widoku (do pokazania terminu).
 * Bez `id` nic nie zapisuje (np. przykład bez identyfikatora).
 */
export function useOcena(id?: string) {
  const token = useRef<string | null>(null);
  const [ocenione, setOcenione] = useState(false);
  const stan = useStanPowtorek();
  const ocen = useCallback(
    (wynik: number, nadpisz = false) => {
      if (!id) return;
      token.current ??= `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      zapiszOcene(id, wynik, token.current, nadpisz);
      setOcenione(true);
    },
    [id],
  );
  const wpis = id && ocenione && stan ? (stan.karty[id] ?? null) : null;
  return { ocen, wpis };
}

// ---------- terminy ----------

export function koniecDnia(d: Date) {
  const k = new Date(d);
  k.setHours(23, 59, 59, 999);
  return k;
}

/** Najwięcej tyle różnych zadań do powtórki dziennie; reszta zaległych czeka na kolejne dni (najpierw najstarsze). */
export const LIMIT_POWTOREK_DZIENNIE = 60;

const poczatekDnia = (d: Date) => {
  const p = new Date(d);
  p.setHours(0, 0, 0, 0);
  return p.getTime();
};

/**
 * Zadania (bez fiszek teorii) z terminem do końca dnia, podzielone dziennym limitem:
 * `dzis` – do zrobienia dziś (najpierw zadania z błędem z ostatnich minut, potem najbardziej zaległe),
 * `odlozone` – zaległe ponad limit, przechodzą na kolejne dni.
 * Zadania już dziś powtarzane (np. z błędem w pierwszej rundzie) nie zajmują nowego miejsca w limicie.
 */
export function zadaniaNaDzis(stan: StanPowtorek, teraz: Date) {
  const granica = koniecDnia(teraz).getTime();
  const od = poczatekDnia(teraz);
  const dzisPowtarzane = (w: Wpis) => w.h.some((o) => o.p && new Date(o.d).getTime() >= od);
  const wpisy = Object.entries(stan.karty).filter(([id, w]) => !czyFiszka(id) && !pozaPowtorkami(id, w));
  const ileDzis = wpisy.filter(([, w]) => dzisPowtarzane(w)).length;
  const terminowe = wpisy
    .filter(([, w]) => termin(w).getTime() <= granica)
    .sort((a, b) => Number(a[1].k.state === State.Review) - Number(b[1].k.state === State.Review) || termin(a[1]).getTime() - termin(b[1]).getTime());
  let wolne = Math.max(0, LIMIT_POWTOREK_DZIENNIE - ileDzis);
  const dzis: string[] = [];
  const odlozone: string[] = [];
  for (const [id, w] of terminowe) {
    if (dzisPowtarzane(w)) dzis.push(id);
    else if (wolne > 0) {
      dzis.push(id);
      wolne--;
    } else odlozone.push(id);
  }
  dzis.sort((a, b) => termin(stan.karty[a]).getTime() - termin(stan.karty[b]).getTime());
  return { dzis, odlozone, zrobione: ileDzis };
}

/** Elementy do powtórki dziś (termin przed końcem dnia, zadania w dziennym limicie), najpierw najbardziej zaległe. */
export function doPowtorkiDzis(stan: StanPowtorek, teraz: Date, filtr?: (id: string) => boolean) {
  const granica = koniecDnia(teraz).getTime();
  const zadania = new Set(zadaniaNaDzis(stan, teraz).dzis);
  return Object.entries(stan.karty)
    .filter(([id, w]) => (czyFiszka(id) ? termin(w).getTime() <= granica : zadania.has(id)) && (!filtr || filtr(id)))
    .sort((a, b) => termin(a[1]).getTime() - termin(b[1]).getTime())
    .map(([id]) => id);
}

/** Ile nowych fiszek teorii dziennie (jak w Anki: nowe dochodzą stopniowo, a nie wszystkie naraz). */
export const NOWE_FISZKI_DZIENNIE = 15;

/** Lekcje, w których uczeń rozwiązał już jakieś zadanie lub pytanie quizu. */
export function zaczeteLekcje(stan: StanPowtorek) {
  const lekcje = new Set<string>();
  for (const id of Object.keys(stan.karty)) {
    const m = id.match(/^(.+)#[qzb]:/);
    if (m) lekcje.add(m[1]);
  }
  return lekcje;
}

/**
 * Fiszki teorii na dziś: `stare` – już w powtórkach z terminem do końca dnia (najpierw zaległe),
 * `nowe` – jeszcze nieoglądane fiszki z zaczętych lekcji, do dziennego limitu.
 */
export function teoriaNaDzis(stan: StanPowtorek, fiszki: { id: string; lekcje: string[] }[], teraz: Date) {
  const ids = new Set(fiszki.map((f) => f.id));
  const stare = doPowtorkiDzis(stan, teraz, (id) => ids.has(id));
  const poczatek = new Date(teraz);
  poczatek.setHours(0, 0, 0, 0);
  const noweDzis = fiszki.filter((f) => {
    const w = stan.karty[f.id];
    const od = w && (w.u ?? w.h[0]?.d);
    return od && new Date(od) >= poczatek;
  }).length;
  const zaczete = zaczeteLekcje(stan);
  const dostepne = fiszki.filter((f) => !stan.karty[f.id] && f.lekcje.some((l) => zaczete.has(l))).map((f) => f.id);
  const nowe = dostepne.slice(0, Math.max(0, NOWE_FISZKI_DZIENNIE - noweDzis));
  return { stare, nowe, czekajace: dostepne.length };
}

const odmiana = (n: number, jeden: string, kilka: string, wiele: string) => {
  if (n === 1) return jeden;
  const d = n % 10, s = n % 100;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? kilka : wiele;
};

/** „za 10 min”, „jeszcze dziś”, „jutro”, „za 5 dni”, „za 3 tygodnie”… */
export function kiedy(due: Date, teraz: Date) {
  const ms = due.getTime() - teraz.getTime();
  if (ms <= 60_000) return "teraz";
  if (ms < 3_600_000) return `za ${Math.round(ms / 60_000)} min`;
  if (due <= koniecDnia(teraz)) return "jeszcze dziś";
  const dni = Math.round((koniecDnia(due).getTime() - koniecDnia(teraz).getTime()) / 86_400_000);
  if (dni === 1) return "jutro";
  if (dni < 14) return `za ${dni} dni`;
  if (dni < 60) {
    const t = Math.round(dni / 7);
    return `za ${t} ${odmiana(t, "tydzień", "tygodnie", "tygodni")}`;
  }
  const m = Math.round(dni / 30);
  return `za ${m} ${odmiana(m, "miesiąc", "miesiące", "miesięcy")}`;
}

export const dataKrotko = (d: Date) => d.toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" });

// ---------- konto (Supabase) ----------

type Wiersz = { uzytkownik: string; element: string; karta: KartaZapis; historia: OcenaZapis[]; zmieniono: string };

let uzytkownik: string | null = null;
let synchronizacja: Promise<void> | null = null;

async function wyslij(wpisy: [string, Wpis][]) {
  const sb = supabasePrzegladarka();
  if (!sb || !uzytkownik || wpisy.length === 0) return;
  const uid = uzytkownik;
  const wiersze: Wiersz[] = wpisy.map(([element, w]) => ({ uzytkownik: uid, element, karta: w.k, historia: w.h, zmieniono: w.z }));
  for (let i = 0; i < wiersze.length; i += 500) {
    const { error } = await sb.from("powtorki").upsert(wiersze.slice(i, i + 500));
    if (error) {
      console.warn("Powtórki: nie udało się zapisać na koncie", error.message);
      return;
    }
  }
}

/**
 * Łączy powtórki z przeglądarki z zapisanymi na koncie (raz na wczytanie strony).
 * Wygrywa nowsza wersja każdej karty. Postęp zrobiony bez logowania trafia na konto przy pierwszym logowaniu;
 * dane innego konta z tej samej przeglądarki są zastępowane danymi zalogowanego ucznia.
 */
export function synchronizujPowtorki() {
  synchronizacja ??= (async () => {
    const sb = supabasePrzegladarka();
    if (!sb) return;
    const { data: sesja } = await sb.auth.getSession();
    const uid = sesja.session?.user.id;
    if (!uid) return;

    const zdalne: Wiersz[] = [];
    for (let od = 0; ; od += 1000) {
      const { data, error } = await sb.from("powtorki").select("uzytkownik, element, karta, historia, zmieniono").range(od, od + 999);
      if (error) {
        console.warn("Powtórki: brak dostępu do tabeli powtorki", error.message);
        return;
      }
      zdalne.push(...(data as Wiersz[]));
      if (data.length < 1000) break;
    }
    uzytkownik = uid;

    const stan = migawka();
    const karty: Record<string, Wpis> = stan.wlasciciel && stan.wlasciciel !== uid ? {} : { ...stan.karty };
    const poId = new Map(zdalne.map((r) => [r.element, r]));
    for (const r of zdalne) {
      const l = karty[r.element];
      if (!l || new Date(r.zmieniono) > new Date(l.z)) karty[r.element] = { k: r.karta, z: r.zmieniono, h: r.historia ?? [] };
    }
    const doWyslania = Object.entries(karty).filter(([id, w]) => {
      const r = poId.get(id);
      return !r || new Date(w.z) > new Date(r.zmieniono);
    });
    zapisz({ wersja: 1, wlasciciel: uid, karty });
    await wyslij(doWyslania);
  })();
  return synchronizacja;
}
