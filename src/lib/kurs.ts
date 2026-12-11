// Dane kursu. Treść lekcji to na razie przykładowe wypełnienie.
// Tekst może zawierać wzory w linii zapisane jako $...$ (LaTeX).

export type Blok =
  | { typ: "naglowek"; tekst: string }
  | { typ: "tekst"; tekst: string }
  | { typ: "wzor"; tex: string; opis?: string }
  | { typ: "przyklad"; tytul: string; tresc: string; rozwiazanie: string }
  | {
      typ: "zadanie";
      id: string;
      tresc: string;
      odpowiedzi: [string, string, string, string]; // A, B, C, D
      poprawna: 0 | 1 | 2 | 3;
      wyjasnienie: string;
    };

export type Lekcja = {
  slug: string;
  tytul: string;
  czasMin: number;
  bloki: Blok[];
};

export type Modul = {
  numer: number;
  slug: string;
  tytul: string;
  opis: string;
  godziny: number;
  lekcje: Lekcja[];
};

const lekcjaWkrotce = (temat: string, slug = "wprowadzenie", tytul = `Wprowadzenie: ${temat}`): Lekcja => ({
  slug,
  tytul,
  czasMin: 20,
  bloki: [
    { typ: "naglowek", tekst: "Lekcja w przygotowaniu" },
    {
      typ: "tekst",
      tekst: `Tu pojawi się materiał z działu „${temat}”: krótka teoria, wzory z karty CKE, przykłady krok po kroku i zadania z arkuszy maturalnych.`,
    },
  ],
});

export const moduly: Modul[] = [
  {
    numer: 0,
    slug: "diagnoza",
    tytul: "Diagnoza",
    opis: "Test startowy, który pokaże, od czego zacząć i co już umiesz.",
    godziny: 2,
    lekcje: [lekcjaWkrotce("test diagnostyczny")],
  },
  {
    numer: 1,
    slug: "liczby",
    tytul: "Liczby rzeczywiste",
    opis: "Potęgi, pierwiastki, procenty, wartość bezwzględna i logarytmy.",
    godziny: 12,
    lekcje: [
      {
        slug: "potegi",
        tytul: "Potęgi i ich własności",
        czasMin: 30,
        bloki: [
          { typ: "naglowek", tekst: "Najważniejsze wzory" },
          {
            typ: "tekst",
            tekst:
              "Potęga $a^n$ to iloczyn $n$ czynników równych $a$. Wszystkie poniższe wzory znajdziesz w karcie wzorów CKE, ale warto umieć je stosować bez zaglądania.",
          },
          { typ: "wzor", tex: "a^m \\cdot a^n = a^{m+n}", opis: "mnożenie potęg o tej samej podstawie" },
          { typ: "wzor", tex: "\\frac{a^m}{a^n} = a^{m-n}", opis: "dzielenie potęg o tej samej podstawie" },
          { typ: "wzor", tex: "(a^m)^n = a^{m \\cdot n}", opis: "potęga potęgi" },
          { typ: "wzor", tex: "a^{-n} = \\frac{1}{a^n}, \\qquad a^{\\frac{1}{n}} = \\sqrt[n]{a}" },
          {
            typ: "przyklad",
            tytul: "Przykład",
            tresc: "Oblicz $\\dfrac{2^7 \\cdot 2^{-3}}{2^2}$.",
            rozwiazanie:
              "W liczniku $2^7 \\cdot 2^{-3} = 2^{4}$. Dzielimy: $2^4 : 2^2 = 2^2 = 4$.",
          },
          { typ: "naglowek", tekst: "Sprawdź się" },
          {
            typ: "zadanie",
            id: "potegi-1",
            tresc: "Liczba $3^{5} \\cdot 3^{-2}$ jest równa",
            odpowiedzi: ["$3^{-10}$", "$3^{3}$", "$9^{3}$", "$3^{7}$"],
            poprawna: 1,
            wyjasnienie: "Przy mnożeniu potęg o tej samej podstawie dodajemy wykładniki: $5 + (-2) = 3$.",
          },
          {
            typ: "zadanie",
            id: "potegi-2",
            tresc: "Liczba $\\left(2^{3}\\right)^{4} : 2^{10}$ jest równa",
            odpowiedzi: ["$2$", "$4$", "$2^{-3}$", "$8$"],
            poprawna: 1,
            wyjasnienie: "$(2^3)^4 = 2^{12}$, a $2^{12} : 2^{10} = 2^2 = 4$.",
          },
          {
            typ: "zadanie",
            id: "potegi-3",
            tresc: "Liczba $16^{\\frac{1}{2}}$ jest równa",
            odpowiedzi: ["$8$", "$\\frac{1}{4}$", "$4$", "$32$"],
            poprawna: 2,
            wyjasnienie: "Wykładnik $\\frac{1}{2}$ oznacza pierwiastek kwadratowy: $\\sqrt{16} = 4$.",
          },
        ],
      },
      lekcjaWkrotce("procenty", "procenty", "Procenty"),
    ],
  },
  {
    numer: 2,
    slug: "statystyka-prawdopodobienstwo",
    tytul: "Statystyka i prawdopodobieństwo",
    opis: "Średnia, mediana, kombinatoryka i proste doświadczenia losowe.",
    godziny: 10,
    lekcje: [lekcjaWkrotce("statystyka i prawdopodobieństwo")],
  },
  {
    numer: 3,
    slug: "algebra",
    tytul: "Wyrażenia algebraiczne, równania i nierówności",
    opis: "Wzory skróconego mnożenia, równania i nierówności liniowe oraz kwadratowe.",
    godziny: 14,
    lekcje: [lekcjaWkrotce("algebra")],
  },
  {
    numer: 4,
    slug: "funkcje",
    tytul: "Funkcje",
    opis: "Funkcja liniowa i kwadratowa, odczytywanie własności z wykresu.",
    godziny: 16,
    lekcje: [
      {
        slug: "funkcja-liniowa",
        tytul: "Funkcja liniowa",
        czasMin: 30,
        bloki: [
          { typ: "naglowek", tekst: "Wzór funkcji liniowej" },
          { typ: "wzor", tex: "f(x) = ax + b", opis: "a to współczynnik kierunkowy, b to wyraz wolny" },
          {
            typ: "tekst",
            tekst:
              "Jeśli $a > 0$, funkcja rośnie, jeśli $a < 0$, maleje, a dla $a = 0$ jest stała. Wykres przecina oś $Oy$ w punkcie $(0, b)$.",
          },
          {
            typ: "przyklad",
            tytul: "Przykład",
            tresc: "Wyznacz miejsce zerowe funkcji $f(x) = 2x - 6$.",
            rozwiazanie: "Rozwiązujemy $2x - 6 = 0$, czyli $x = 3$.",
          },
          { typ: "naglowek", tekst: "Sprawdź się" },
          {
            typ: "zadanie",
            id: "liniowa-1",
            tresc: "Funkcja $f(x) = -3x + 5$ jest",
            odpowiedzi: ["rosnąca", "malejąca", "stała", "rosnąca tylko dla $x > 0$"],
            poprawna: 1,
            wyjasnienie: "Współczynnik kierunkowy $a = -3 < 0$, więc funkcja maleje.",
          },
          {
            typ: "zadanie",
            id: "liniowa-2",
            tresc: "Miejscem zerowym funkcji $f(x) = 4x + 8$ jest",
            odpowiedzi: ["$2$", "$8$", "$-2$", "$-\\frac{1}{2}$"],
            poprawna: 2,
            wyjasnienie: "$4x + 8 = 0 \\Rightarrow x = -2$.",
          },
        ],
      },
    ],
  },
  {
    numer: 5,
    slug: "ciagi",
    tytul: "Ciągi",
    opis: "Ciąg arytmetyczny i geometryczny, wzór ogólny i suma wyrazów.",
    godziny: 8,
    lekcje: [lekcjaWkrotce("ciągi")],
  },
  {
    numer: 6,
    slug: "trygonometria-planimetria",
    tytul: "Trygonometria i planimetria",
    opis: "Funkcje trygonometryczne kąta ostrego, trójkąty, czworokąty i okręgi.",
    godziny: 14,
    lekcje: [lekcjaWkrotce("trygonometria i planimetria")],
  },
  {
    numer: 7,
    slug: "geometria-analityczna",
    tytul: "Geometria analityczna",
    opis: "Proste w układzie współrzędnych, odległość punktów, środek odcinka.",
    godziny: 8,
    lekcje: [lekcjaWkrotce("geometria analityczna")],
  },
  {
    numer: 8,
    slug: "optymalizacja",
    tytul: "Optymalizacja",
    opis: "Zadania na największą i najmniejszą wartość z użyciem funkcji kwadratowej.",
    godziny: 4,
    lekcje: [lekcjaWkrotce("optymalizacja")],
  },
  {
    numer: 9,
    slug: "stereometria",
    tytul: "Stereometria",
    opis: "Graniastosłupy, ostrosłupy i bryły obrotowe: pola i objętości.",
    godziny: 7,
    lekcje: [lekcjaWkrotce("stereometria")],
  },
  {
    numer: 10,
    slug: "arkusze",
    tytul: "Arkusze maturalne",
    opis: "Rozwiązywanie pełnych arkuszy CKE w warunkach egzaminacyjnych.",
    godziny: 8,
    lekcje: [lekcjaWkrotce("arkusze maturalne")],
  },
];

export function znajdzModul(slug: string) {
  return moduly.find((m) => m.slug === slug);
}

export function znajdzLekcje(modulSlug: string, lekcjaSlug: string) {
  const modul = znajdzModul(modulSlug);
  const lekcja = modul?.lekcje.find((l) => l.slug === lekcjaSlug);
  return modul && lekcja ? { modul, lekcja } : undefined;
}
