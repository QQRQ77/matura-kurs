// Krótkie przykładowe lekcje (wypełnienie). Docelowo zastąpią je pliki JSON.
import type { Lekcja } from "@/lib/typy";

export const funkcjaLiniowa: Lekcja = {
  schemaVersion: 1,
  id: "funkcje-liniowa",
  title: "Funkcja liniowa (przykład)",
  module: { number: 5, title: "Funkcje" },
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
