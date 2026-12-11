// Moduły kursu (z planu v1). Treść lekcji jest w src/content/lekcje.

import { lekcje as wszystkieLekcje } from "@/content/lekcje";
import type { Lekcja } from "./typy";

/** Adres lekcji w obrębie modułu, np. "bryly-obrotowe" z id "stereometria-bryly-obrotowe". */
export function slugLekcji(l: Lekcja) {
  const prefiks = moduly.find((m) => m.numer === l.module.number)?.slug;
  return prefiks && l.id.startsWith(prefiks + "-") ? l.id.slice(prefiks.length + 1) : l.id;
}

export type Modul = {
  numer: number;
  slug: string;
  tytul: string;
  opis: string;
  godziny: number;
};

export const moduly: Modul[] = [
  {
    numer: 0,
    slug: "diagnoza",
    tytul: "Diagnoza",
    opis: "Test startowy, który pokaże, od czego zacząć i co już umiesz.",
    godziny: 2,
  },
  {
    numer: 1,
    slug: "liczby",
    tytul: "Liczby rzeczywiste",
    opis: "Potęgi, pierwiastki, procenty, wartość bezwzględna i logarytmy.",
    godziny: 12,
  },
  {
    numer: 2,
    slug: "statystyka-prawdopodobienstwo",
    tytul: "Statystyka i prawdopodobieństwo",
    opis: "Średnia, mediana, kombinatoryka i proste doświadczenia losowe.",
    godziny: 10,
  },
  {
    numer: 3,
    slug: "algebra",
    tytul: "Wyrażenia algebraiczne, równania i nierówności",
    opis: "Wzory skróconego mnożenia, równania i nierówności liniowe oraz kwadratowe.",
    godziny: 14,
  },
  {
    numer: 4,
    slug: "funkcje",
    tytul: "Funkcje",
    opis: "Funkcja liniowa i kwadratowa, odczytywanie własności z wykresu.",
    godziny: 16,
  },
  {
    numer: 5,
    slug: "ciagi",
    tytul: "Ciągi",
    opis: "Ciąg arytmetyczny i geometryczny, wzór ogólny i suma wyrazów.",
    godziny: 8,
  },
  {
    numer: 6,
    slug: "trygonometria-planimetria",
    tytul: "Trygonometria i planimetria",
    opis: "Funkcje trygonometryczne kąta ostrego, trójkąty, czworokąty i okręgi.",
    godziny: 14,
  },
  {
    numer: 7,
    slug: "geometria-analityczna",
    tytul: "Geometria analityczna",
    opis: "Proste w układzie współrzędnych, odległość punktów, środek odcinka.",
    godziny: 8,
  },
  {
    numer: 8,
    slug: "optymalizacja",
    tytul: "Optymalizacja",
    opis: "Zadania na największą i najmniejszą wartość z użyciem funkcji kwadratowej.",
    godziny: 4,
  },
  {
    numer: 9,
    slug: "stereometria",
    tytul: "Stereometria",
    opis: "Graniastosłupy, ostrosłupy i bryły obrotowe: pola i objętości.",
    godziny: 7,
  },
  {
    numer: 10,
    slug: "arkusze",
    tytul: "Arkusze maturalne",
    opis: "Rozwiązywanie pełnych arkuszy CKE w warunkach egzaminacyjnych.",
    godziny: 8,
  },
];

export function lekcjeModulu(m: Modul) {
  return wszystkieLekcje.filter((l) => l.module.number === m.numer);
}

export function znajdzModul(slug: string) {
  return moduly.find((m) => m.slug === slug);
}

export function znajdzLekcje(modulSlug: string, lekcjaSlug: string) {
  const modul = znajdzModul(modulSlug);
  const lekcja = modul && lekcjeModulu(modul).find((l) => slugLekcji(l) === lekcjaSlug);
  return modul && lekcja ? { modul, lekcja } : undefined;
}
