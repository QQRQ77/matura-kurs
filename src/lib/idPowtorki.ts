// Identyfikatory elementów w systemie powtórek: <id lekcji>#<rodzaj>:<id elementu w lekcji>.
// Rodzaje: q = pytanie quizu po sekcji, z = zadanie z lekcji („Sprawdź się”), b = zadanie z bazy sprawdzianu,
// f = fiszka ze wzoru (katalog formulas lekcji), t = fiszka teorii napisana ręcznie (src/content/fiszki.ts).

export type RodzajPowtorki = "q" | "z" | "b" | "f" | "t";

export const idPowtorki = (lekcja: string, rodzaj: RodzajPowtorki, element: string) => `${lekcja}#${rodzaj}:${element}`;

export function rozbierzIdPowtorki(id: string): { lekcja: string; rodzaj: RodzajPowtorki; element: string } | null {
  const m = id.match(/^(.+)#([qzbft]):(.+)$/);
  return m ? { lekcja: m[1], rodzaj: m[2] as RodzajPowtorki, element: m[3] } : null;
}

export const NAZWA_RODZAJU: Record<RodzajPowtorki, string> = {
  q: "pytania z quizów",
  z: "zadania z lekcji",
  b: "zadania ze sprawdzianu",
  f: "fiszki ze wzorami",
  t: "fiszki z teorii",
};

/** Czy element to fiszka teorii (a nie zadanie). */
export const czyFiszka = (id: string) => /#[ft]:/.test(id);
