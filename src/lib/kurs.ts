// Moduły kursu (plan v2 z 13.12.2026: od najłatwiejszych typów zadań). Treść lekcji jest w src/content/lekcje.

import { lekcje as wszystkieLekcje } from "@/content/lekcje";
import type { Lekcja } from "./typy";

/** Adres lekcji w obrębie modułu, np. "bryly-obrotowe" z id "stereometria-bryly-obrotowe". */
export function slugLekcji(l: Lekcja) {
  const prefiks = moduly.find((m) => m.numer === l.module.number)?.slug;
  return prefiks && l.id.startsWith(prefiks + "-") ? l.id.slice(prefiks.length + 1) : l.id;
}

export type Etap = "A" | "B" | "C";

/** Etapy kursu (plan v2): najpierw najłatwiejsze typy zadań. */
export const etapy: Record<Etap, { tytul: string; opis: string }> = {
  A: { tytul: "Etap A: łatwe punkty", opis: "Szablonowe zadania zamknięte. Po tym etapie masz już próg zdania." },
  B: { tytul: "Etap B: zadania średnie", opis: "Zadania wymagające rysunku lub kilku kroków. Dokładają punkty do celu 50%." },
  C: { tytul: "Etap C: pierwszy krok", opis: "Trudniejsze zadania otwarte, w których uczymy się zdobyć punkt za dobry początek." },
};

export type Modul = {
  numer: number;
  slug: string;
  tytul: string;
  opis: string;
  godziny: number;
  etap?: Etap;
};

export const moduly: Modul[] = [
  { numer: 0, slug: "diagnoza", tytul: "Diagnoza i narzędzia", opis: "Test startowy, karta wzorów CKE, kalkulator i jak rozwiązywać zadania zamknięte.", godziny: 3 },
  { numer: 1, slug: "liczby", tytul: "Liczby", opis: "Potęgi i pierwiastki, logarytmy, wartość bezwzględna, przedziały i nierówność liniowa.", godziny: 10, etap: "A" },
  { numer: 2, slug: "statystyka-prawdopodobienstwo", tytul: "Statystyka, kombinatoryka, prawdopodobieństwo", opis: "Średnia, mediana, dominanta, zliczanie możliwości i prawdopodobieństwo klasyczne.", godziny: 8, etap: "A" },
  { numer: 3, slug: "wykresy", tytul: "Odczyt z wykresu", opis: "Dziedzina, zbiór wartości, miejsca zerowe i monotoniczność odczytane z wykresu funkcji.", godziny: 7, etap: "A" },
  { numer: 4, slug: "ciagi", tytul: "Ciągi: wzór ogólny i geometryczny", opis: "Wyraz ciągu ze wzoru ogólnego i ciąg geometryczny ze wzorów z karty.", godziny: 5, etap: "A" },
  { numer: 5, slug: "uklad-wspolrzednych", tytul: "Punkty i proste w układzie, kąty w okręgu", opis: "Środek i długość odcinka, okrąg, proste równoległe i prostopadłe, kąt środkowy i wpisany.", godziny: 8, etap: "A" },
  { numer: 6, slug: "algebra", tytul: "Algebra krok po kroku", opis: "Wzory skróconego mnożenia, wyrażenia wymierne, równania wielomianowe, nierówność kwadratowa i układy równań.", godziny: 12, etap: "B" },
  { numer: 7, slug: "funkcje", tytul: "Funkcja liniowa i kwadratowa", opis: "Współczynniki funkcji liniowej, wierzchołek paraboli, oś symetrii i postacie wzoru.", godziny: 10, etap: "B" },
  { numer: 8, slug: "ciag-arytmetyczny", tytul: "Ciąg arytmetyczny", opis: "n-ty wyraz i suma ze wzorów z karty.", godziny: 3, etap: "B" },
  { numer: 9, slug: "trygonometria-planimetria", tytul: "Trygonometria i planimetria", opis: "sin, cos i tg w trójkącie prostokątnym, Pitagoras, pola figur i podobieństwo.", godziny: 12, etap: "B" },
  { numer: 10, slug: "stereometria", tytul: "Bryły", opis: "Graniastosłupy, ostrosłupy, walec, stożek i kula: pola, objętości i kąty.", godziny: 8, etap: "B" },
  { numer: 11, slug: "optymalizacja-dowod", tytul: "Optymalizacja i dowód: pierwszy krok", opis: "Jak zacząć zadanie optymalizacyjne i dowód, żeby zdobyć punkt za start.", godziny: 4, etap: "C" },
  { numer: 12, slug: "arkusze", tytul: "Arkusze i strategia", opis: "Pełne arkusze CKE na czas, analiza błędów i kolejność rozwiązywania.", godziny: 14 },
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
