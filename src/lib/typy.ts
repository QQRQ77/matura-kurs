// Typy zgodne z src/content/lekcje/FORMAT.md (schemaVersion 1).
// Wszystkie teksty to Markdown z LaTeX-em ($...$ w linii, $$...$$ w bloku).

export type Sekcja = {
  id: string;
  title: string;
  body?: string;
  table?: { headers: string[]; rows: string[][] };
  list?: string[];
  /** Rysunki pod treścią sekcji. src to ścieżka w katalogu public (np. /rysunki/bryly/walec.svg). */
  figures?: { src: string; alt: string; caption?: string }[];
  /** Gdzie wstawić rysunki: "top" – zaraz pod tytułem sekcji, domyślnie na końcu treści. */
  figuresPlacement?: "top" | "bottom";
  /** Interaktywny element pod sekcją, nazwa z rejestru w components/widzety (np. "bryla-obrotowa"). */
  widget?: string;
};

/** Krok rozwiązania: sam zapis albo zapis z wyjaśnieniem, co się w tym kroku dzieje. */
export type Krok = string | { explain: string; work: string };

export type Przyklad = {
  id: string;
  title: string;
  problem: string;
  steps: Krok[];
  answer: string;
};

type ZadanieWspolne = {
  id: string;
  points: number;
  difficulty: 1 | 2 | 3 | number;
  problem: string;
  note?: string;
};

export type ZadanieZamkniete = ZadanieWspolne & {
  type: "closed";
  options: { A: string; B: string; C: string; D: string };
  answer: "A" | "B" | "C" | "D" | string;
  explanation: string;
};

export type ZadanieLiczbowe = ZadanieWspolne & {
  type: "numeric";
  answer: number;
  answerLatex?: string;
  explanation: string;
};

export type ZadanieOtwarte = ZadanieWspolne & {
  type: "extended";
  solution: Krok[];
  answer: string;
  scoring: { points: number; criterion: string }[];
};

export type Zadanie = ZadanieZamkniete | ZadanieLiczbowe | ZadanieOtwarte;

export type Lekcja = {
  schemaVersion: number;
  id: string;
  title: string;
  module: { number: number; title: string };
  estimatedMinutes: number;
  ckeRequirements?: string[];
  examContext?: string;
  goals?: string[];
  sections: Sekcja[];
  examples: Przyklad[];
  exercises: Zadanie[];
};
