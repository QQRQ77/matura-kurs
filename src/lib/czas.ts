"use client";

// Licznik faktycznego czasu nauki: teoria, zadania, powtórki.
//
// Co liczymy, wynika z atrybutu data-czas na częściach strony: "teoria", "zadania", "arkusz" (też zadania, ale z dłuższą
// przerwą na liczenie na kartce) i "powtorki" (wygrywa z zadaniami w środku). Strony bez data-czas się nie liczą.
//
// Jak liczymy: każdy ruch ucznia (przewinięcie, kliknięcie, klawisz, mysz) dolicza czas od poprzedniego ruchu do tej części,
// którą uczeń miał właśnie na ekranie. Przerwa dłuższa niż LIMIT_PRZERWY znaczy, że odszedł: doliczamy z niej tylko minutę.
// Karta w tle (inna karta, zminimalizowane okno, zgaszony ekran) się nie liczy.
//
// Zapis: localStorage, a u zalogowanych także tabela czas_nauki w Supabase. Każda przeglądarka ma tam swoje wiersze.

import { useSyncExternalStore } from "react";
import { dzien } from "./postepy";
import { supabasePrzegladarka } from "./supabase/klient";

export const RODZAJE_CZASU = ["teoria", "zadania", "powtorki"] as const;
export type RodzajCzasu = (typeof RODZAJE_CZASU)[number];
/** Milisekundy nauki w podziale na rodzaje. */
export type CzasDnia = Record<RodzajCzasu, number>;
type Dni = Record<string, CzasDnia>;

export type StanCzasu = {
  wersja: 1;
  wlasciciel?: string | null;
  /** losowy identyfikator tej przeglądarki */
  urzadzenie: string;
  /** czas zmierzony w tej przeglądarce (klucz dnia → czas) */
  moje: Dni;
  /** czas z innych urządzeń ucznia, pobrany z konta */
  inne: Dni;
  /** do kiedy czas jest już policzony (ms) – żeby dwie otwarte karty nie liczyły tej samej chwili dwa razy */
  ost: number;
};

const MINUTA = 60_000;
/** Najdłuższa przerwa między ruchami, którą uznajemy za naukę. W zadaniach dłuższa, bo uczeń liczy na kartce. */
export const LIMIT_PRZERWY = { teoria: 3 * MINUTA, zadania: 10 * MINUTA, powtorki: 10 * MINUTA, arkusz: 15 * MINUTA };
type Obszar = keyof typeof LIMIT_PRZERWY;
/** Tyle doliczamy, gdy przerwa była dłuższa niż limit. */
const PO_ODEJSCIU = MINUTA;
const CO_ILE_LICZYC = 2_000;
const CO_ILE_WYSYLAC = MINUTA;

export const pustyCzas = (): CzasDnia => ({ teoria: 0, zadania: 0, powtorki: 0 });
export const sumaCzasu = (c: CzasDnia) => c.teoria + c.zadania + c.powtorki;

// ---------- zapis w przeglądarce ----------

const KLUCZ = "matura-czas";
const ZDARZENIE = "matura-czas-zmiana";

let pamiec: StanCzasu | null = null; // gdy localStorage nie działa (np. tryb prywatny)
const cache = { surowy: undefined as string | null | undefined, stan: null as StanCzasu | null };

function migawka(): StanCzasu {
  if (pamiec) return pamiec;
  let surowy: string | null = null;
  try {
    surowy = localStorage.getItem(KLUCZ);
  } catch {}
  if (cache.stan && surowy === cache.surowy) return cache.stan;
  let stan: StanCzasu | null = null;
  try {
    const s = surowy ? (JSON.parse(surowy) as StanCzasu) : null;
    if (s?.wersja === 1 && s.urzadzenie && s.moje && s.inne) stan = s;
  } catch {}
  cache.surowy = surowy;
  cache.stan = stan ?? { wersja: 1, urzadzenie: Date.now().toString(36) + Math.random().toString(36).slice(2, 10), moje: {}, inne: {}, ost: 0 };
  return cache.stan;
}

function zapisz(stan: StanCzasu) {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(stan));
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

/** Zapisany czas nauki (null na serwerze i przed hydratacją). */
export function useStanCzasu(): StanCzasu | null {
  return useSyncExternalStore(subskrybuj, migawka, () => null);
}

/** Czas w poszczególnych dniach ze wszystkich urządzeń. */
export function czasWedlugDni(stan: StanCzasu) {
  const dni = new Map<string, CzasDnia>();
  for (const zrodlo of [stan.moje, stan.inne])
    for (const [d, c] of Object.entries(zrodlo)) {
      const s = dni.get(d) ?? pustyCzas();
      for (const r of RODZAJE_CZASU) s[r] += c[r];
      dni.set(d, s);
    }
  return dni;
}

/** „0 min”, „< 1 min”, „25 min”, „1 h 5 min”. */
export function czasTekst(ms: number) {
  const min = Math.floor(ms / MINUTA);
  if (min === 0) return ms > 0 ? "< 1 min" : "0 min";
  if (min < 60) return `${min} min`;
  return min % 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min / 60} h`;
}

/** Podział na pełne minuty, który sumuje się do pełnych minut całości (inaczej 5 + 3 + 2 dawałoby 11). */
export function pelneMinuty(c: CzasDnia): CzasDnia {
  const wynik = pustyCzas();
  for (const r of RODZAJE_CZASU) wynik[r] = Math.floor(c[r] / MINUTA) * MINUTA;
  const brakuje = Math.floor(sumaCzasu(c) / MINUTA) - sumaCzasu(wynik) / MINUTA;
  const wedlugReszty = [...RODZAJE_CZASU].sort((a, b) => (c[b] % MINUTA) - (c[a] % MINUTA));
  for (const r of wedlugReszty.slice(0, brakuje)) wynik[r] += MINUTA;
  for (const r of RODZAJE_CZASU) if (wynik[r] === 0) wynik[r] = c[r]; // zostaje „< 1 min”
  return wynik;
}

// ---------- pomiar ----------

const obszarElementu = (el: Element | null | undefined) =>
  (el?.closest('[data-czas="powtorki"]') ?? el?.closest("[data-czas]"))?.getAttribute("data-czas") as Obszar | null | undefined;

/** Część lekcji, którą uczeń ma na ekranie: większość z trzech punktów na środku. Null = strona bez nauki. */
function obszarNaEkranie(): Obszar | null {
  const glosy = new Map<Obszar, number>();
  for (const y of [0.5, 0.3, 0.7]) {
    const o = obszarElementu(document.elementFromPoint(window.innerWidth / 2, window.innerHeight * y));
    if (o) glosy.set(o, (glosy.get(o) ?? 0) + 1);
  }
  const [naj] = [...glosy].sort((a, b) => b[1] - a[1]);
  // Next trzyma poprzednią stronę ukrytą w DOM-ie, więc bierzemy tylko widoczną.
  return naj?.[0] ?? obszarElementu([...document.querySelectorAll("main [data-czas]")].find((e) => e.checkVisibility())) ?? null;
}

function dolicz(obszar: Obszar, od: number, teraz: number) {
  const stan = migawka();
  const start = stan.ost <= teraz ? Math.max(od, stan.ost) : od;
  const przerwa = teraz - start;
  if (przerwa <= 0) return;
  const ms = przerwa <= LIMIT_PRZERWY[obszar] ? przerwa : PO_ODEJSCIU;
  const rodzaj: RodzajCzasu = obszar === "arkusz" ? "zadania" : obszar;
  const d = dzien(new Date(teraz));
  const c = stan.moje[d] ?? pustyCzas();
  zapisz({ ...stan, moje: { ...stan.moje, [d]: { ...c, [rodzaj]: c[rodzaj] + ms } }, ost: teraz });
}

/** Uruchamia pomiar (raz, w nagłówku strony). Zwraca funkcję, która go kończy. */
export function mierzCzas() {
  /** ostatni ruch ucznia; null = karta w tle */
  let ostatni: number | null = document.visibilityState === "visible" ? Date.now() : null;
  let wyslano = Date.now();

  // Nasłuch w fazie „capture”: liczymy, zanim kliknięcie zmieni stronę, więc widać jeszcze to, nad czym uczeń pracował.
  const licz = (cel?: EventTarget | null) => {
    const teraz = Date.now();
    if (ostatni !== null) {
      const obszar = (cel instanceof Element ? obszarElementu(cel) : null) ?? obszarNaEkranie();
      if (obszar) dolicz(obszar, ostatni, teraz);
    }
    ostatni = teraz;
    if (teraz - wyslano >= CO_ILE_WYSYLAC) {
      wyslano = teraz;
      void zapiszNaKoncie();
    }
  };
  const ruch = () => {
    if (document.visibilityState === "visible" && (ostatni === null || Date.now() - ostatni >= CO_ILE_LICZYC)) licz();
  };
  // Klawisz przy zaznaczonym przycisku (np. strzałka w dół po odpowiedzi w quizie) to przewijanie, a nie praca nad quizem.
  const klik = (e: Event) => licz(e.type === "pointerdown" || (e.target instanceof Element && e.target.matches("input, textarea")) ? e.target : null);
  const widocznosc = () => {
    if (document.visibilityState === "visible") {
      ostatni = Date.now();
      return;
    }
    licz();
    ostatni = null;
    wyslano = Date.now();
    void zapiszNaKoncie();
  };

  const opcje = { capture: true, passive: true };
  const ruchy = ["scroll", "wheel", "pointermove", "touchmove"] as const;
  const klikniecia = ["pointerdown", "keydown", "input"] as const;
  for (const r of ruchy) window.addEventListener(r, ruch, opcje);
  for (const k of klikniecia) window.addEventListener(k, klik, opcje);
  window.addEventListener("popstate", ruch, opcje);
  document.addEventListener("visibilitychange", widocznosc);
  void zapiszNaKoncie();
  return () => {
    for (const r of ruchy) window.removeEventListener(r, ruch, opcje);
    for (const k of klikniecia) window.removeEventListener(k, klik, opcje);
    window.removeEventListener("popstate", ruch, opcje);
    document.removeEventListener("visibilitychange", widocznosc);
  };
}

// ---------- konto (Supabase) ----------

type Wiersz = CzasDnia & { uzytkownik: string; dzien: string; urzadzenie: string };

const sekundy = (c: CzasDnia): CzasDnia => ({
  teoria: Math.min(86_400, Math.floor(c.teoria / 1000)),
  zadania: Math.min(86_400, Math.floor(c.zadania / 1000)),
  powtorki: Math.min(86_400, Math.floor(c.powtorki / 1000)),
});
const odcisk = (c: CzasDnia) => RODZAJE_CZASU.map((r) => c[r]).join("|");

/** konto, z którym czas z tej przeglądarki jest już połączony, i to, co na nim zapisane (dzień → sekundy) */
let polaczone: { uid: string; zapisane: Map<string, string> } | null = null;
let brakTabeli = false;
let wToku: Promise<void> | null = null;

/** Czy czas zapisuje się na koncie (false także wtedy, gdy uczeń nie jest zalogowany albo nie ma tabeli). */
export function useCzasNaKoncie() {
  return useSyncExternalStore(subskrybuj, () => polaczone !== null, () => false);
}

function blad(e: { code?: string; message: string }) {
  // Bez tabeli nie próbujemy co minutę; błąd sieci minie sam i czas dośle następny zapis.
  if (e.code === "PGRST205" || e.code === "42P01") brakTabeli = true;
  console.warn("Czas nauki: nie udało się zapisać na koncie", e.message);
}

/** Łączy czas z kontem (za pierwszym razem i po zmianie konta) i wysyła dni, które się zmieniły. */
function zapiszNaKoncie() {
  wToku ??= synchronizuj()
    .catch((e: unknown) => console.warn("Czas nauki: nie udało się zapisać na koncie", e))
    .finally(() => {
      wToku = null;
    });
  return wToku;
}

async function synchronizuj() {
  const sb = supabasePrzegladarka();
  if (!sb || brakTabeli) return;
  const { data: sesja } = await sb.auth.getSession();
  const uid = sesja.session?.user.id;
  if (!uid) {
    if (polaczone) {
      polaczone = null;
      window.dispatchEvent(new Event(ZDARZENIE));
    }
    return;
  }

  if (polaczone?.uid !== uid) {
    const zdalne: Wiersz[] = [];
    for (let od = 0; ; od += 1000) {
      const { data, error } = await sb.from("czas_nauki").select("uzytkownik, dzien, urzadzenie, teoria, zadania, powtorki")
        .order("dzien").order("urzadzenie").range(od, od + 999);
      if (error) return blad(error);
      zdalne.push(...(data as Wiersz[]));
      if (data.length < 1000) break;
    }
    const stan = migawka();
    // Czas zmierzony przed zalogowaniem trafia na konto; czas innego ucznia z tej przeglądarki nie.
    const moje: Dni = stan.wlasciciel && stan.wlasciciel !== uid ? {} : { ...stan.moje };
    const inne: Dni = {};
    const zapisane = new Map<string, string>();
    for (const w of zdalne) {
      const swoj = w.urzadzenie === stan.urzadzenie;
      if (swoj) zapisane.set(w.dzien, odcisk(w));
      const cel = swoj ? moje : inne;
      const c = { ...(cel[w.dzien] ?? pustyCzas()) };
      for (const r of RODZAJE_CZASU) c[r] = swoj ? Math.max(c[r], w[r] * 1000) : c[r] + w[r] * 1000;
      cel[w.dzien] = c;
    }
    polaczone = { uid, zapisane };
    zapisz({ ...stan, wlasciciel: uid, moje, inne });
  }

  const { zapisane } = polaczone;
  const { moje, urzadzenie } = migawka();
  const wiersze = Object.entries(moje)
    .map(([d, c]) => ({ uzytkownik: uid, dzien: d, urzadzenie, ...sekundy(c) }))
    .filter((w) => sumaCzasu(w) > 0 && zapisane.get(w.dzien) !== odcisk(w));
  if (wiersze.length === 0) return;
  const { error } = await sb.from("czas_nauki").upsert(wiersze.map((w) => ({ ...w, zmieniono: new Date().toISOString() })));
  if (error) return blad(error);
  for (const w of wiersze) zapisane.set(w.dzien, odcisk(w));
}
