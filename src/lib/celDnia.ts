"use client";

// Cel dnia (XP), który uczeń ustawia sam na stronie /postepy.
//
// Pamiętamy, od którego dnia obowiązuje każdy cel, żeby zmiana celu nie przemalowywała minionych dni w kalendarzu:
// dzień zaliczony przy celu 50 XP zostaje zaliczony także po podniesieniu celu do 100 XP.
//
// Zapis: localStorage, a u zalogowanych także dane konta Supabase (user_metadata.cel_dnia), więc nie trzeba osobnej tabeli.
// Gdy cel różni się między urządzeniami, wygrywa ostatnia zmiana.

import { useSyncExternalStore } from "react";
import { supabasePrzegladarka } from "./supabase/klient";

export const DOMYSLNY_CEL_XP = 50;
export const MIN_CEL_XP = 10;
export const MAX_CEL_XP = 500;
/** Dane konta trafiają do ciasteczka sesji, więc lista zmian musi być krótka. */
const MAX_ZMIAN = 20;

/** Cel `xp` obowiązuje od dnia `od` (klucz dnia, np. „2026-12-30”). */
type ZmianaCelu = { od: string; xp: number };
type DaneCelu = { cele: ZmianaCelu[]; /** kiedy ostatnio zmieniono (ms) */ zmieniono: number };
export type StanCelu = DaneCelu & { wersja: 1; wlasciciel?: string | null };

export const poprawnyCel = (xp: unknown): xp is number =>
  typeof xp === "number" && Number.isInteger(xp) && xp >= MIN_CEL_XP && xp <= MAX_CEL_XP;

/** Cel obowiązujący w danym dniu (lista `cele` jest ułożona od najstarszej zmiany). */
export function celWDniu(cele: ZmianaCelu[], dzien: string) {
  return cele.findLast((c) => c.od <= dzien)?.xp ?? DOMYSLNY_CEL_XP;
}

/** Lista zmian po ustawieniu celu `xp` od dnia `dzis`; kolejna zmiana tego samego dnia zastępuje poprzednią. */
export function zmienCele(cele: ZmianaCelu[], dzis: string, xp: number): ZmianaCelu[] {
  const starsze = cele.filter((c) => c.od < dzis);
  if (celWDniu(starsze, dzis) === xp) return starsze;
  return [...starsze, { od: dzis, xp }].slice(-MAX_ZMIAN);
}

/** Dane z zapisu albo z konta; null, gdy ich nie ma lub są uszkodzone. */
function odczytaj(d: unknown): DaneCelu | null {
  const { cele, zmieniono } = (d ?? {}) as Partial<DaneCelu>;
  if (!Array.isArray(cele) || typeof zmieniono !== "number") return null;
  if (!cele.every((c) => typeof c?.od === "string" && poprawnyCel(c.xp))) return null;
  return { cele, zmieniono };
}

// ---------- zapis w przeglądarce ----------

const KLUCZ = "matura-cel-dnia";
const ZDARZENIE = "matura-cel-dnia-zmiana";
const PUSTY: StanCelu = { wersja: 1, cele: [], zmieniono: 0 };

let pamiec: StanCelu | null = null; // gdy localStorage nie działa (np. tryb prywatny)
const cache = { surowy: null as string | null, stan: PUSTY };

function migawka(): StanCelu {
  if (pamiec) return pamiec;
  let surowy: string | null = null;
  try {
    surowy = localStorage.getItem(KLUCZ);
  } catch {}
  if (surowy === cache.surowy) return cache.stan;
  let stan = PUSTY;
  try {
    const s = JSON.parse(surowy ?? "null") as StanCelu | null;
    const dane = odczytaj(s);
    if (dane) stan = { wersja: 1, wlasciciel: s?.wlasciciel, ...dane };
  } catch {}
  cache.surowy = surowy;
  cache.stan = stan;
  return stan;
}

function zapisz(stan: StanCelu) {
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

/** Ustawione cele (domyślne na serwerze i przed hydratacją). */
export function useCele(): ZmianaCelu[] {
  return useSyncExternalStore(subskrybuj, migawka, () => PUSTY).cele;
}

/** Ustawia cel od dnia `dzis` i wysyła go na konto. */
export function ustawCel(dzis: string, xp: number) {
  if (!poprawnyCel(xp)) return;
  const stan = migawka();
  zapisz({ ...stan, cele: zmienCele(stan.cele, dzis, xp), zmieniono: Date.now() });
  void synchronizujCel();
}

// ---------- konto (Supabase) ----------

let kolejka: Promise<void> = Promise.resolve();

/** Uzgadnia cel z kontem: nowsza zmiana wygrywa. Bez zalogowania nic nie robi. */
export function synchronizujCel() {
  kolejka = kolejka.then(uzgodnij).catch((e: unknown) => console.warn("Cel dnia: nie udało się zapisać na koncie", e));
  return kolejka;
}

async function uzgodnij() {
  const sb = supabasePrzegladarka();
  if (!sb) return;
  const { data: sesja } = await sb.auth.getSession();
  if (!sesja.session) return;
  // getUser pyta serwer, więc widać też zmiany z innych urządzeń (sesja w ciasteczku może być starsza).
  const { data, error } = await sb.auth.getUser();
  if (error) throw error;
  const uid = data.user.id;
  const zdalny = odczytaj(data.user.user_metadata?.cel_dnia);
  const stan = migawka();
  // Cel ustawiony przed zalogowaniem przechodzi na konto; cel innego ucznia z tej przeglądarki nie.
  const lokalny = stan.wlasciciel && stan.wlasciciel !== uid ? PUSTY : stan;
  if (lokalny.zmieniono > (zdalny?.zmieniono ?? 0)) {
    if (lokalny.wlasciciel !== uid) zapisz({ ...lokalny, wlasciciel: uid });
    const { error: e } = await sb.auth.updateUser({ data: { cel_dnia: { cele: lokalny.cele, zmieniono: lokalny.zmieniono } } });
    if (e) throw e;
  } else if (stan.wlasciciel !== uid || (zdalny && zdalny.zmieniono > stan.zmieniono)) {
    zapisz({ wersja: 1, wlasciciel: uid, ...(zdalny ?? { cele: [], zmieniono: 0 }) });
  }
}
