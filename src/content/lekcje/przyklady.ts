// Krótkie przykładowe lekcje (wypełnienie). Docelowo zastąpią je pliki JSON.
import type { Lekcja } from "@/lib/typy";

export const potegi: Lekcja = {
  schemaVersion: 1,
  id: "liczby-potegi",
  title: "Potęgi i ich własności (przykład)",
  module: { number: 1, title: "Liczby" },
  estimatedMinutes: 30,
  goals: ["Stosować działania na potęgach o tej samej podstawie.", "Zamieniać potęgi o wykładniku ujemnym i wymiernym."],
  sections: [
    {
      id: "wzory",
      title: "Najważniejsze wzory",
      body: "Potęga $a^n$ to iloczyn $n$ czynników równych $a$.\n\n$$a^m\\cdot a^n=a^{m+n},\\qquad \\frac{a^m}{a^n}=a^{m-n},\\qquad (a^m)^n=a^{mn}$$\n\n$$a^{-n}=\\frac{1}{a^n},\\qquad a^{\\frac1n}=\\sqrt[n]{a}$$",
    },
  ],
  examples: [
    {
      id: "p1",
      title: "Iloraz potęg",
      problem: "Oblicz $\\dfrac{2^7\\cdot 2^{-3}}{2^2}$.",
      steps: [
        { explain: "Mnożymy potęgi o tej samej podstawie, więc dodajemy wykładniki: $7+(-3)=4$.", work: "$2^7\\cdot 2^{-3}=2^4$" },
        { explain: "Dzielimy potęgi o tej samej podstawie, więc odejmujemy wykładniki: $4-2=2$.", work: "$2^4:2^2=2^2=4$" },
      ],
      answer: "$4$",
    },
  ],
  exercises: [
    {
      id: "z1",
      type: "closed",
      points: 1,
      difficulty: 1,
      problem: "Liczba $3^{5}\\cdot 3^{-2}$ jest równa",
      options: { A: "$3^{-10}$", B: "$3^{3}$", C: "$9^{3}$", D: "$3^{7}$" },
      answer: "B",
      explanation: "Wykładniki dodajemy: $5+(-2)=3$.",
    },
    {
      id: "z2",
      type: "closed",
      points: 1,
      difficulty: 1,
      problem: "Liczba $16^{\\frac12}$ jest równa",
      options: { A: "$8$", B: "$\\frac14$", C: "$4$", D: "$32$" },
      answer: "C",
      explanation: "Wykładnik $\\frac12$ to pierwiastek kwadratowy: $\\sqrt{16}=4$.",
    },
    {
      id: "z3",
      type: "numeric",
      points: 1,
      difficulty: 2,
      problem: "Oblicz $\\left(2^3\\right)^4:2^{10}$.",
      answer: 4,
      answerLatex: "$4$",
      explanation: "$(2^3)^4=2^{12}$, a $2^{12}:2^{10}=2^2=4$.",
    },
  ],
};

export const funkcjaLiniowa: Lekcja = {
  schemaVersion: 1,
  id: "funkcje-liniowa",
  title: "Funkcja liniowa (przykład)",
  module: { number: 7, title: "Funkcja liniowa i kwadratowa" },
  estimatedMinutes: 30,
  sections: [
    {
      id: "wzor",
      title: "Wzór i monotoniczność",
      body: "$$f(x)=ax+b$$\n\nJeśli $a>0$, funkcja rośnie, jeśli $a<0$, maleje, a dla $a=0$ jest stała. Wykres przecina oś $Oy$ w punkcie $(0,b)$.",
    },
  ],
  examples: [
    {
      id: "p1",
      title: "Miejsce zerowe",
      problem: "Wyznacz miejsce zerowe funkcji $f(x)=2x-6$.",
      steps: [
        { explain: "Miejsce zerowe to argument, dla którego $f(x)=0$. Przyrównujemy wzór funkcji do zera.", work: "$2x-6=0$" },
        { explain: "Przenosimy $-6$ na prawą stronę i dzielimy obie strony przez $2$.", work: "$2x=6$, więc $x=3$" },
      ],
      answer: "$x=3$",
    },
  ],
  exercises: [
    {
      id: "z1",
      type: "closed",
      points: 1,
      difficulty: 1,
      problem: "Funkcja $f(x)=-3x+5$ jest",
      options: { A: "rosnąca", B: "malejąca", C: "stała", D: "rosnąca tylko dla $x>0$" },
      answer: "B",
      explanation: "$a=-3<0$, więc funkcja maleje.",
    },
    {
      id: "z2",
      type: "numeric",
      points: 1,
      difficulty: 1,
      problem: "Podaj miejsce zerowe funkcji $f(x)=4x+8$.",
      answer: -2,
      answerLatex: "$-2$",
      explanation: "$4x+8=0\\Rightarrow x=-2$.",
    },
  ],
};
