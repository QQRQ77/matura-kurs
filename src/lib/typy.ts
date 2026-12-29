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
  /** Gdzie wstawić rysunki: "top" – nad tytułem sekcji, domyślnie na końcu treści. */
  figuresPlacement?: "top" | "bottom";
  /** Interaktywny element pod sekcją, nazwa z rejestru w components/widzety (np. "bryla-obrotowa"). */
  widget?: string;
  /** Kolejne interaktywne elementy pod sekcją, gdy jeden nie wystarcza (wyświetlane po `widget`). */
  widgets?: string[];
  /** Krótki quiz po sekcji: sprawdza, czy uczeń zrozumiał tę część teorii. */
  quiz?: PytanieQuizu[];
  /** Odnośnik „Nie pamiętasz teorii?” do pełnej lekcji z działu (id lekcji, opcjonalnie kotwica sekcji i podpis). */
  fullLesson?: { id: string; anchor?: string; label?: string };
  /** Gotowe prompty do czatu AI („Zapytaj AI”) pod sekcją: krótki opis i pełna treść promptu. */
  aiPrompts?: { label: string; prompt: string }[];
  /** Ramka „Ważne! Zapamiętaj”: rzeczy, których karta wzorów CKE nie podpowie na egzaminie. */
  remember?: DoZapamietania[];
};

/** kind: "brak-na-karcie" – nie ma tego na karcie wzorów; "rozumienie" – wzór jest, ale trzeba go dobrze rozumieć. */
export type DoZapamietania = { kind: "brak-na-karcie" | "rozumienie"; text: string };

/** Pytanie quizu: 2–4 odpowiedzi, answer to indeks poprawnej (od 0), explanation pokazuje się po wyborze. */
export type PytanieQuizu = {
  id: string;
  /** Rysunek widoczny od razu pod treścią pytania; nie może zdradzać odpowiedzi. */
  sketch?: Szkic;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

/**
 * Wiersz panelu „czynniki”: kolorowe kafelki czynników (licznik i opcjonalnie mianownik ułamka) albo sam tekst.
 * Przykład: { label: "2³ · 2²", factors: ["2","2","2","2","2"], result: "= 2⁵" }.
 */
/** Przedział na rysunku osi: a/b = końce (null lub brak = nieskończoność), ca/cb = czy koniec należy (kropka pełna). */
export type PrzedzialSzkic = { a?: number | null; b?: number | null; ca?: boolean; cb?: boolean };
/** Pasek panelu „przedzialy”: jedna oś z zaznaczonymi przedziałami (np. A, B, A ∩ B). */
import type { RodzajBryly } from "./bryly3d";

export type PasekPrzedzialow = { label?: string; color?: "h" | "r" | "l" | "kat" | "wynik"; parts: PrzedzialSzkic[] };

export type WierszCzynnikow = { label?: string; factors?: string[]; den?: string[]; result?: string; text?: string };

/** Rząd panelu „miejsca”: `n` w kratce (liczba albo „?”), `top` nad i `pod` pod kratką, znak między kratkami `sep` (domyślnie „·”). */
export type WierszMiejsc = {
  label?: string;
  slots: { n: string; top?: string; pod?: string; color?: "h" | "r" | "l" | "kat" | "wynik" | "k" }[];
  sep?: string;
  result?: string;
};

/** Krzywa panelu „wykres”: linia przez punkty `pts` (`gladka` = zaokrąglona) albo wzór `fn`:
 *  kwadratowa ax²+bx+c (prosta, gdy a = 0), wykladnicza b·aˣ+c, odwrotna a/x, log = logarytm o podstawie a. */
export type KrzywaWykresu = {
  pts?: number[][];
  gladka?: boolean;
  /** Wielokąt: lekko pokolorowane wnętrze (ostatni punkt = pierwszy). */
  wypelnij?: boolean;
  fn?: "kwadratowa" | "wykladnicza" | "odwrotna" | "log";
  a?: number;
  b?: number;
  c?: number;
  /** Przedział, na którym rysujemy wzór. */
  od?: number;
  do?: number;
  /** Lewy i prawy koniec: „p” pełna kropka, „o” pusta, „-” bez kropki (domyślnie „pp”). */
  konce?: string;
  color?: string;
  dash?: boolean;
};

/** Panel rysunku pomocniczego. r i h to liczby (ustalają proporcje), labels to podpisy, np. { r: "r = 3", h: "h = ?" }. */
export type Panel = {
  type: "walec" | "stozek" | "kula" | "trojkat" | "przekroj-stozka" | "przekroj-walca" | "prostokat-os" | "trojkat-os" | "kolo-os" | "czynniki" | "kwadrat" | "szescian" | "schemat" | "os-liczbowa" | "przedzialy" | "bryla" | "miejsca" | "drzewko" | "pary" | "diagram" | "kule" | "tabelka" | "liczby" | "proste" | "waga" | "znaki" | "wykres" | "ciag" | "figura";
  /** Tylko dla typu "czynniki": kolejne wiersze rozpisania potęg na czynniki. */
  rows?: WierszCzynnikow[];
  r?: number;
  h?: number;
  /** Panele „prostokat-os” i „kolo-os”: odstęp figury od osi obrotu (w tych samych jednostkach co r). */
  odstep?: number;
  labels?: { r?: string; h?: string; l?: string; d?: string; alpha?: string; beta?: string; a?: string; P?: string; V?: string };
  caption?: string;
  /** Panel „schemat”: linijki tekstu (zwykły tekst z indeksami Unicode, np. „2³ · 2⁴”), każda w osobnej ramce. */
  lines?: string[];
  /** Panel „miejsca” (kombinatoryka): rzędy kratek z liczbą możliwości na każdym miejscu. */
  miejsca?: WierszMiejsc[];
  /** Panel „drzewko”: kolejne poziomy drzewka możliwości (krótkie napisy, najlepiej do 7 znaków). */
  levels?: string[][];
  /** Panel „pary”: `lines` to napisy w kółkach; true = same kółka, bez linii między nimi. */
  bezLinii?: boolean;
  /** Panel „diagram”: słupki (podpis pod słupkiem i wysokość) oraz podpisy osi. */
  slupki?: { x: string; y: number; color?: string }[];
  osX?: string;
  osY?: string;
  /** Panel „kule”: grupy kul w pudełku; kolor: biala, czarna, czerwona, niebieska, zielona, zolta. */
  kule?: { n: number; kolor: string; label: string }[];
  /** Panel „tabelka” (dwa losowania): nagłówki kolumn i wierszy, co wpisać w kratki, `wyr` = rzędy znaków: „1” pasuje, „0” nie, „x” nie ma takiego wyniku. */
  kol?: string[];
  wier?: string[];
  op?: "suma" | "iloczyn";
  wyr?: string[];
  /** Panel „ciag”: wyrazy w kratkach, skoki na łukach między sąsiadami (np. „+3”; pusty = bez łuku) i podpisy pod kratkami. */
  ciag?: { wyrazy: string[]; skoki?: string[]; podpisy?: string[] };
  /**
   * Panel „figura” (płaska figura z punktów): `pkt` = współrzędne nazwanych punktów, `pole` = wierzchołki wypełnionego wielokąta,
   * `boki` = kolorowe odcinki z podpisem na zewnątrz (`strona: -1` = po drugiej stronie, `gdzie` = miejsce podpisu na odcinku od 0 do 1, domyślnie w połowie), `katy` = kąt w punkcie `w` od ramienia `od` do `do`,
   * `nazwy` = które punkty podpisać, `osie` = układ współrzędnych, `okrag` = górny półokrąg.
   * `kola` = całe okręgi (środek i promień), `wycinki` = wycinek koła od punktu `od` do `do` przeciwnie do ruchu wskazówek zegara
   * (`luk` = tylko pogrubiony łuk), `duzy` w kącie = kąt większy niż 180°.
   */
  figura?: {
    pkt: Record<string, number[]>;
    pole?: string[];
    boki?: { od: string; do: string; label?: string; color?: string; dash?: boolean; strona?: number; gdzie?: number }[];
    katy?: { w: string; od: string; do: string; label?: string; prosty?: boolean; duzy?: boolean; color?: string }[];
    nazwy?: string[];
    punkty?: { p: string; label?: string; color?: string }[];
    osie?: { x: number[]; y: number[]; bezLiczb?: boolean };
    okrag?: { s: string; r: number };
    kola?: { s: string; r: number; color?: string; dash?: boolean; pelne?: boolean }[];
    wycinki?: { s: string; od: string; do: string; color?: string; luk?: boolean }[];
  };
  /** Panele „liczby” i „ciag”: numery (od 0) wyróżnionych karteczek; w „liczby” same liczby są w `lines`. */
  wyroznione?: number[];
  /** Panel „waga” (równanie): co leży na szalkach, "x" = pudełko, liczba = odważnik. */
  waga?: { lewa: string[]; prawa: string[] };
  /** Panel „znaki” (nierówność kwadratowa): parabola na osi x; `zera` = podpisy miejsc zerowych (0–2), `rozw` = zielona część nad albo pod osią, `pelne` = miejsca zerowe należą. */
  znaki?: { ramiona: "gora" | "dol"; zera: string[]; rozw?: "nad" | "pod"; pelne?: boolean };
  /** Panel „proste” (układ współrzędnych od −zakres do zakres, domyślnie 5): proste y = a·x + b albo pionowe x = c; `label` stoi pod rysunkiem. Punkty są w `punkty`. */
  zakres?: number;
  proste?: { a?: number; b?: number; x?: number; color?: string; label?: string; dash?: boolean }[];
  /** Panel „os-liczbowa”: zakres osi i zaznaczone punkty. */
  min?: number;
  max?: number;
  points?: { x: number; label: string }[];
  /** Panel „przedzialy”: osie jedna pod drugą (każda z przedziałami) i podpisane wartości na osi. */
  bands?: PasekPrzedzialow[];
  ticks?: (number | { x: number; label: string })[];
  /** Panel „wykres”: zakres osi, co ile działek podpis i siatka (kx, ky), rozciągnięcie w pionie (sy). */
  x?: number[];
  y?: number[];
  kx?: number;
  ky?: number;
  sy?: number;
  /** Panel „wykres”: największa szerokość jednej działki w pikselach (domyślnie 24); większa rozciąga krótką oś x na cały rysunek. */
  j?: number;
  krzywe?: KrzywaWykresu[];
  punkty?: { x: number; y: number; label?: string; color?: string; pusty?: boolean; poz?: "g" | "d" | "p" | "l" }[];
  /** Panel „wykres”: okręgi (środek i promień w jednostkach osi; wymaga sy = 1). */
  kola?: { x: number; y: number; r: number; color?: string; dash?: boolean }[];
  /** Panel „wykres”: proste pionowe (`x`) i poziome (`y`), domyślnie przerywane; od–do ogranicza ich długość. */
  linie?: { x?: number; y?: number; od?: number; do?: number; label?: string; color?: string; ciagla?: boolean }[];
  /** Panel „wykres”: zaznaczony kawałek osi x (albo osi y). */
  pasma?: { od: number; do: number; os?: "x" | "y"; color?: string }[];
  nazwa?: { x: number; y: number; label: string };
  bezSiatki?: boolean;
  bezLiczb?: boolean;
  /** Panel „bryla”: graniastosłup, ostrosłup albo figura płaska (rysunek z danych, src/lib/bryly3d.ts). */
  solid?: RodzajBryly;
  a?: number;
  b?: number;
  /** Stała skala rysunku bryły w pikselach na jednostkę (do porównywania wielkości brył); bez niej bryła wypełnia panel. */
  skala?: number;
  /** Ostrosłup: wierzchołek podstawy, nad którym leży S (domyślnie nad środkiem podstawy). */
  apex?: string;
  /** Dodatkowe punkty, np. { E: "mid(B,C)" }. */
  named?: Record<string, string>;
  /** Wyróżnione odcinki (krawędzie, przekątne, wysokości). Kolor: r, h, l, kat, wynik albo k (kontur). */
  segments?: { from: string; to: string; color?: string; label?: string; dash?: boolean }[];
  /** Kąty: łuk w punkcie `at` między odcinkami do `from` i `to`. */
  angles?: { at: string; from: string; to: string; label?: string }[];
  /** Kąty proste (kwadracik) w punkcie `at`. */
  rights?: { at: string; from: string; to: string }[];
  /** Zamalowane wielokąty (np. trójkąt prostokątny w bryle), lista nazw punktów. */
  fills?: string[][];
  /** Podpisy wierzchołków: true = wszystkie wierzchołki, lista = tylko te (także punkty z `named`). */
  vertexLabels?: boolean | string[];
  /** Inna nazwa wyświetlana dla punktu, np. { A: "K" }. */
  rename?: Record<string, string>;
  /** Napisy w punktach (np. „Pp” na podstawie). */
  texts?: { at: string; text: string; color?: string }[];
};

/** Rysunek pomocniczy: w przykładzie i zadaniu pod przyciskiem „Pokaż rysunek”, w pytaniu quizu widoczny od razu. */
export type Szkic = { alt: string; panels: Panel[]; arrows?: boolean };

/** Krok rozwiązania: sam zapis albo zapis z wyjaśnieniem, co się w tym kroku dzieje. */
export type Krok = string | { explain: string; work: string };

export type Przyklad = {
  id: string;
  sketch?: Szkic;
  /** Klucze wzorów z katalogu lekcji (Lekcja.formulas) pokazywanych przyciskiem „Pokaż wzory”. */
  formulas?: string[];
  title: string;
  problem: string;
  steps: Krok[];
  answer: string;
};

type ZadanieWspolne = {
  id: string;
  sketch?: Szkic;
  /** Klucze wzorów z katalogu lekcji (Lekcja.formulas) pokazywanych przyciskiem „Pokaż wzory”. */
  formulas?: string[];
  points: number;
  difficulty: 1 | 2 | 3 | number;
  problem: string;
  note?: string;
  /** Rysunek należący do treści (np. „zobacz rysunek”): widoczny zawsze, w odróżnieniu od pomocniczego `sketch`. */
  figure?: Szkic;
  /** Wspólny wstęp do kilku zadań pod rząd (np. wykres do zadań 12.1–12.3). W arkuszu pokazujemy go raz. */
  stem?: string;
  stemFigure?: Szkic;
  /** Tylko w arkuszach: id lekcji ścieżki, która uczy tego typu zadania (do analizy błędów). */
  lesson?: string;
};

/** Prawda czy fałsz: punkt tylko za wszystkie poprawne odpowiedzi (jak w CKE). */
export type ZadaniePrawdaFalsz = ZadanieWspolne & {
  type: "truefalse";
  statements: { text: string; answer: boolean }[];
  explanation: string;
};

/** Wybór dwóch prawdziwych odpowiedzi z sześciu (A–F): 2 pkt za obie, 1 pkt za jedną. */
export type ZadanieDwieOdpowiedzi = ZadanieWspolne & {
  type: "multi";
  options: Record<"A" | "B" | "C" | "D" | "E" | "F", string>;
  answers: string[];
  explanation: string;
};

export type ZadanieZamkniete = ZadanieWspolne & {
  type: "closed";
  options: { A: string; B: string; C: string; D: string };
  /** Odpowiedzi w postaci rysunków (np. „Na którym rysunku zaznaczono…”); tekst z options pokazuje się pod rysunkiem. */
  optionSketches?: Partial<Record<"A" | "B" | "C" | "D", Szkic>>;
  answer: "A" | "B" | "C" | "D" | string;
  explanation: string;
};

export type ZadanieLiczbowe = ZadanieWspolne & {
  type: "numeric";
  answer: number;
  /** Dopuszczalna różnica (np. 0.0006, gdy wynik 5/36 można podać jako 0,139). */
  tolerance?: number;
  answerLatex?: string;
  explanation: string;
};

export type ZadanieOtwarte = ZadanieWspolne & {
  type: "extended";
  solution: Krok[];
  answer: string;
  /** Zasady oceniania; points to suma punktów po tym etapie, step – numer kroku z solution (od 0), przy którym pokazujemy przyznany punkt. */
  scoring: { points: number; step: number; criterion: string }[];
  /** Rozwiązanie prowadzone: gdy wynik końcowy jest zły, uczeń wpisuje wyniki kolejnych kroków, zanim zobaczy całe rozwiązanie. */
  guided?: EtapProwadzony[];
  /** Wynik końcowy, sprawdzany przed krokami: numery etapów z guided albo osobne pytania (bez explain).
   *  Bez tego pola sprawdzamy ostatni etap, pod neutralnym poleceniem „Wpisz wynik końcowy”. Pusta lista = dowód, bez wyniku do wpisania. */
  final?: (number | PytanieKoncowe)[];
};

export type PytanieKoncowe =
  | { kind: "choice"; question: string; options: ({ text: string } | { sketch: Szkic })[]; answer: number }
  | { kind: "numeric"; question: string; answer: number; prefix?: string; suffix?: string; tolerance?: number };

/** Etap rozwiązania prowadzonego. step to numer kroku z solution (od 0) pokazywanego przyciskiem „Pokaż ten krok”. */
export type EtapProwadzony = {
  question: string;
  explain: string;
  step?: number;
} & (
  | { kind: "choice"; options: ({ text: string } | { sketch: Szkic })[]; answer: number }
  | { kind: "numeric"; answer: number; prefix?: string; suffix?: string; tolerance?: number }
);

export type Zadanie = ZadanieZamkniete | ZadanieLiczbowe | ZadanieOtwarte | ZadaniePrawdaFalsz | ZadanieDwieOdpowiedzi;

/** Wzór w katalogu lekcji: nazwa, wzór w LaTeX-u i krótkie wyjaśnienie słowami. */
export type Wzor = { name: string; tex: string; note?: string };

export type Lekcja = {
  schemaVersion: number;
  /** Lekcja ścieżki maturalnej (/matura/...): same typy zadań i przepisy, teoria w pełnych lekcjach działów. */
  sciezka?: boolean;
  /** Pełny arkusz próbny (krok 12): same zadania w `exercises`, rozwiązywane na czas i ocenianie dopiero na końcu. */
  arkusz?: { numer: number; minuty: number; punkty: number };
  /** Id pełnych lekcji z działów, w których jest teoria do tej lekcji ścieżki. */
  fullLessons?: string[];
  /** Baza zadań do sprawdzianu lekcji i działu (losowanych po bankDraw sztuk), w formacie zadań otwartych z guided. */
  bank?: ZadanieOtwarte[];
  bankDraw?: number;
  /** Katalog wzorów lekcji, do którego odwołują się przykłady i zadania przez pole formulas. */
  formulas?: Record<string, Wzor>;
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
