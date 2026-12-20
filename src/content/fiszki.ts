// Ręcznie napisane fiszki teorii: pojęcia, pułapki (prawda/fałsz) i „gdzie na karcie wzorów CKE”.
// Fiszki ze wzorów powstają same z katalogów `formulas` lekcji (src/lib/fiszki.ts).
// Fiszka wchodzi do powtórek, gdy uczeń zacznie którąś z lekcji z pola `lekcje`.
// id musi być stałe (zmiana id = utrata historii powtórek tej fiszki).

/** Działy karty wzorów CKE (od 2023), w tej kolejności co na karcie. */
export const DZIALY_KARTY = [
  "Wartość bezwzględna liczby", "Potęgi i pierwiastki", "Logarytmy", "Silnia. Współczynnik dwumianowy", "Wzór dwumianowy Newtona",
  "Wzory skróconego mnożenia", "Funkcja kwadratowa", "Ciągi", "Trygonometria", "Planimetria", "Geometria analityczna",
  "Stereometria", "Kombinatoryka", "Rachunek prawdopodobieństwa", "Parametry danych statystycznych", "Pochodna funkcji",
  "Tablica wartości funkcji trygonometrycznych",
] as const;

export const NIE_MA_NA_KARCIE = "Nie ma go na karcie";

export type FiszkaReczna = { id: string; lekcje: string[]; temat: string } & (
  /** pytanie → odpowiedź (uczeń sam ocenia, czy pamiętał) */
  | { rodzaj: "pojecie"; przod: string; tyl: string }
  /** zdanie do oceny: prawda czy fałsz, z wyjaśnieniem */
  | { rodzaj: "pulapka"; przod: string; prawda: boolean; tyl: string }
  /** w którym dziale karty wzorów szukać (numer działu od 1, null = nie ma na karcie) */
  | { rodzaj: "karta"; przod: string; dzial: number | null; opcje: (number | null)[]; tyl: string }
);

const ZBIORY = ["liczby-zbiory-dzialania", "matura-zbiory-dzialania"];
const POTEGI = ["liczby-potegi-pierwiastki", "matura-potegi-pierwiastki"];
const LOG = ["liczby-logarytmy", "liczby-logarytmy-wzory", "matura-logarytmy"];
const PRZEDZ = ["liczby-przedzialy", "matura-przedzialy"];
const WB = ["liczby-wartosc-bezwzgledna", "matura-wartosc-bezwzgledna"];
const PROC = ["liczby-procenty", "liczby-procent-skladany", "matura-procenty"];
const DOW = ["liczby-dowody-podzielnosci", "matura-dowod-podzielnosci"];
const BRYLY = ["stereometria-bryly-obrotowe", "matura-bryly-obrotowe"];
const DIAG = ["matura-diagnoza"];

export const fiszkiReczne: FiszkaReczna[] = [
  // ---------- zbiory liczb i działania ----------
  { id: "wymierna", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pojecie",
    przod: "Co to jest liczba wymierna? Podaj przykład.",
    tyl: "Liczba, którą da się zapisać jako ułamek $\\frac{p}{q}$ dwóch liczb całkowitych ($q\\neq0$), np. $\\frac34$, $-5$, $0{,}(3)$. Jej rozwinięcie dziesiętne jest skończone albo okresowe." },
  { id: "niewymierna", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pojecie",
    przod: "Co to jest liczba niewymierna? Podaj dwa przykłady.",
    tyl: "Liczba rzeczywista, której nie da się zapisać ułamkiem liczb całkowitych. Rozwinięcie jest nieskończone i nieokresowe, np. $\\sqrt2$, $\\pi$." },
  { id: "pf-zero-naturalna", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pulapka",
    przod: "Liczba $0$ jest liczbą naturalną.", prawda: true,
    tyl: "Prawda. W polskiej szkole i na maturze $\\mathbb{N}=\\{0,1,2,\\ldots\\}$." },
  { id: "pf-pierwiastek4", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pulapka",
    przod: "$\\sqrt4$ jest liczbą niewymierną.", prawda: false,
    tyl: "Fałsz. $\\sqrt4=2$, a $2$ to liczba naturalna, więc też wymierna. Niewymierne są pierwiastki z liczb, które nie są kwadratami, np. $\\sqrt5$." },
  { id: "pf-kolejnosc", lekcje: ZBIORY, temat: "Działania", rodzaj: "pulapka",
    przod: "$2+3\\cdot4=20$", prawda: false,
    tyl: "Fałsz. Mnożenie wykonujemy przed dodawaniem: $2+3\\cdot4=2+12=14$." },
  { id: "pf-minus-kwadrat", lekcje: [...ZBIORY, ...POTEGI], temat: "Działania", rodzaj: "pulapka",
    przod: "$-3^2=9$", prawda: false,
    tyl: "Fałsz. Potęga dotyczy tylko $3$, minus stoi przed nią: $-3^2=-9$. Natomiast $(-3)^2=9$." },
  { id: "odwrotna-przeciwna", lekcje: ZBIORY, temat: "Działania", rodzaj: "pojecie",
    przod: "Czym różni się liczba przeciwna od odwrotnej? Podaj obie dla $\\frac23$.",
    tyl: "Przeciwna ma zmieniony znak (suma $=0$): $-\\frac23$. Odwrotna to ułamek „do góry nogami” (iloczyn $=1$): $\\frac32$." },

  // ---------- potęgi i pierwiastki ----------
  { id: "pf-ujemny-wykladnik", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pulapka",
    przod: "$2^{-3}=-8$", prawda: false,
    tyl: "Fałsz. Minus w wykładniku to odwrotność, a nie liczba ujemna: $2^{-3}=\\frac{1}{2^3}=\\frac18$." },
  { id: "pf-suma-poteg", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pulapka",
    przod: "$2^3+2^4=2^7$", prawda: false,
    tyl: "Fałsz. Wykładniki dodajemy tylko przy **mnożeniu** potęg. Tu $8+16=24$, a $2^7=128$. Przy sumie wyłączamy wspólny czynnik: $2^3(1+2)=3\\cdot2^3$." },
  { id: "pf-pierwiastek-sumy", lekcje: POTEGI, temat: "Pierwiastki", rodzaj: "pulapka",
    przod: "$\\sqrt{9+16}=\\sqrt9+\\sqrt{16}$", prawda: false,
    tyl: "Fałsz. $\\sqrt{25}=5$, a $3+4=7$. Pierwiastek z sumy to nie suma pierwiastków. Wolno za to rozbić iloczyn: $\\sqrt{9\\cdot16}=\\sqrt9\\cdot\\sqrt{16}$." },
  { id: "pf-potega-zero", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pulapka",
    przod: "$7^0=0$", prawda: false,
    tyl: "Fałsz. Każda liczba różna od zera do potęgi zerowej daje $1$: $7^0=1$." },
  { id: "notacja", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pojecie",
    przod: "Zapisz $0{,}00045$ w notacji wykładniczej.",
    tyl: "$4{,}5\\cdot10^{-4}$. Liczba przed potęgą musi być od $1$ do $10$; przecinek przesunęliśmy o $4$ miejsca w prawo, więc wykładnik $-4$." },
  { id: "potega-wymierna", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pojecie",
    przod: "Ile to jest $8^{\\frac23}$ i jak to liczyć?",
    tyl: "Mianownik wykładnika to stopień pierwiastka, licznik to potęga: $8^{\\frac23}=\\left(\\sqrt[3]8\\right)^2=2^2=4$." },

  // ---------- logarytmy ----------
  { id: "log-co-to", lekcje: LOG, temat: "Logarytmy", rodzaj: "pojecie",
    przod: "Co oznacza zapis $\\log_2 8=3$ (powiedz słowami)?",
    tyl: "Logarytm to wykładnik: $2$ trzeba podnieść do potęgi $3$, żeby otrzymać $8$, bo $2^3=8$." },
  { id: "pf-log-sumy", lekcje: LOG, temat: "Logarytmy", rodzaj: "pulapka",
    przod: "$\\log(a+b)=\\log a+\\log b$", prawda: false,
    tyl: "Fałsz. Suma logarytmów to logarytm **iloczynu**: $\\log a+\\log b=\\log(a\\cdot b)$. Logarytmu sumy nie da się tak rozbić." },
  { id: "pf-log-ilorazu", lekcje: LOG, temat: "Logarytmy", rodzaj: "pulapka",
    przod: "$\\dfrac{\\log_3 18}{\\log_3 2}=\\log_3 9$", prawda: false,
    tyl: "Fałsz. Iloraz logarytmów to nie logarytm ilorazu (to wzór na zmianę podstawy: $\\log_2 18$). Logarytm ilorazu to **różnica**: $\\log_3 18-\\log_3 2=\\log_3 9=2$." },
  { id: "pf-log-ujemny", lekcje: LOG, temat: "Logarytmy", rodzaj: "pulapka",
    przod: "Logarytm może być liczbą ujemną.", prawda: true,
    tyl: "Prawda. Ujemny może być **wynik**, np. $\\log_2\\frac14=-2$. Ujemna nie może być liczba logarytmowana ani podstawa." },
  { id: "pf-log1", lekcje: LOG, temat: "Logarytmy", rodzaj: "pulapka",
    przod: "$\\log_5 1=1$", prawda: false,
    tyl: "Fałsz. $\\log_a 1=0$, bo $a^0=1$. Jedynkę daje logarytm z podstawy: $\\log_5 5=1$." },
  { id: "log-dziesietny", lekcje: LOG, temat: "Logarytmy", rodzaj: "pojecie",
    przod: "Jaką podstawę ma $\\log 100$ i ile wynosi?",
    tyl: "Gdy podstawy nie ma, jest nią $10$: $\\log 100=\\log_{10}100=2$." },

  // ---------- przedziały ----------
  { id: "przedzial-nawiasy", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pojecie",
    przod: "Co znaczy nawias kwadratowy, a co okrągły w zapisie przedziału? Jak to wygląda na osi?",
    tyl: "Kwadratowy $[\\ ]$: koniec należy do przedziału, kropka pełna. Okrągły $(\\ )$: koniec nie należy, kropka pusta." },
  { id: "pf-nieskonczonosc", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pulapka",
    przod: "Zapis $[2,+\\infty]$ jest poprawny.", prawda: false,
    tyl: "Fałsz. Przy nieskończoności zawsze stoi nawias okrągły, bo nieskończoność nie jest liczbą: $[2,+\\infty)$." },
  { id: "pf-nierownosc-znak", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pulapka",
    przod: "Rozwiązaniem $-2x>6$ jest $x>-3$.", prawda: false,
    tyl: "Fałsz. Przy dzieleniu przez liczbę **ujemną** odwracamy znak nierówności: $x<-3$." },
  { id: "czesc-wspolna-suma", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pojecie",
    przod: "Czym różni się część wspólna $A\\cap B$ od sumy $A\\cup B$?",
    tyl: "Część wspólna: liczby, które są w **obu** zbiorach (tam, gdzie zaznaczenia się nakładają). Suma: liczby z **co najmniej jednego** zbioru (wszystko zaznaczone)." },
  { id: "pf-calkowite", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pulapka",
    przod: "W przedziale $(2,6]$ są $4$ liczby całkowite.", prawda: true,
    tyl: "Prawda: $3,4,5,6$. Liczba $2$ nie należy (nawias okrągły), $6$ należy (nawias kwadratowy)." },

  // ---------- wartość bezwzględna ----------
  { id: "wb-odleglosc", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pojecie",
    przod: "Co oznacza na osi liczbowej $|x-3|$?",
    tyl: "Odległość liczby $x$ od $3$. Na przykład $|x-3|=2$ to liczby oddalone od $3$ o $2$: $x=1$ lub $x=5$." },
  { id: "pf-wb-ujemna", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pulapka",
    przod: "Równanie $|x|=-4$ ma dwa rozwiązania: $4$ i $-4$.", prawda: false,
    tyl: "Fałsz. Wartość bezwzględna (odległość) nigdy nie jest ujemna, więc równanie nie ma rozwiązań." },
  { id: "pf-wb-minus", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pulapka",
    przod: "$|-x|$ jest zawsze liczbą ujemną.", prawda: false,
    tyl: "Fałsz. $|-x|=|x|\\ge0$ dla każdego $x$, np. dla $x=-5$: $|-(-5)|=5$." },
  { id: "pf-pierwiastek-kwadratu", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pulapka",
    przod: "$\\sqrt{(-7)^2}=-7$", prawda: false,
    tyl: "Fałsz. $\\sqrt{x^2}=|x|$, więc $\\sqrt{(-7)^2}=\\sqrt{49}=7$." },
  { id: "wb-zdejmowanie", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pojecie",
    przod: "Jak zapisać $|\\sqrt3-2|$ bez wartości bezwzględnej?",
    tyl: "Sprawdź znak: $\\sqrt3\\approx1{,}73<2$, więc w środku jest liczba ujemna i zmieniamy znak: $|\\sqrt3-2|=2-\\sqrt3$." },

  // ---------- procenty ----------
  { id: "pf-plus-minus-20", lekcje: PROC, temat: "Procenty", rodzaj: "pulapka",
    przod: "Po podwyżce o $20\\%$ i obniżce o $20\\%$ cena wraca do początkowej.", prawda: false,
    tyl: "Fałsz. Mnożniki się mnoży: $1{,}2\\cdot0{,}8=0{,}96$, więc cena spada o $4\\%$." },
  { id: "punkty-procentowe", lekcje: PROC, temat: "Procenty", rodzaj: "pojecie",
    przod: "Oprocentowanie wzrosło z $5\\%$ do $6\\%$. O ile punktów procentowych i o ile procent?",
    tyl: "O $1$ punkt procentowy ($6-5$), czyli o $20\\%$ ($\\frac{1}{5}\\cdot100\\%$)." },
  { id: "pf-cena-przed", lekcje: PROC, temat: "Procenty", rodzaj: "pulapka",
    przod: "Po obniżce o $20\\%$ towar kosztuje $80$ zł, więc przed obniżką kosztował $96$ zł.", prawda: false,
    tyl: "Fałsz. $80$ zł to $80\\%$ starej ceny: $80:0{,}8=100$ zł. Nie dolicza się $20\\%$ od nowej ceny." },
  { id: "o-ile-wiecej", lekcje: PROC, temat: "Procenty", rodzaj: "pojecie",
    przod: "O ile procent liczba $60$ jest większa od $50$?",
    tyl: "Różnicę dzielimy przez liczbę, z którą porównujemy (po słowie „od”): $\\frac{60-50}{50}\\cdot100\\%=20\\%$." },
  { id: "kapitalizacja", lekcje: PROC, temat: "Procent składany", rodzaj: "pojecie",
    przod: "Lokata $4\\%$ w skali roku z kapitalizacją kwartalną. Jaki jest mnożnik na jeden kwartał i ile jest kwartałów w $2$ latach?",
    tyl: "Procent dzielimy na $4$ kwartały: $1+\\frac{0{,}04}{4}=1{,}01$. W $2$ latach jest $8$ kwartałów, więc $K\\cdot1{,}01^8$." },

  // ---------- dowody podzielności ----------
  { id: "dowod-szablon", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pojecie",
    przod: "Z jakich trzech kroków składa się dowód podzielności?",
    tyl: "1. Zapisz liczby wzorem (np. $n$, $n+1$, $2k+1$). 2. Przekształć wyrażenie i wyłącz dzielnik przed nawias. 3. Napisz wniosek: „liczba jest postaci $m\\cdot k$, więc jest podzielna przez $m$”." },
  { id: "dowod-nieparzyste", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pojecie",
    przod: "Jak zapisać dwie kolejne liczby nieparzyste?",
    tyl: "$2n+1$ i $2n+3$, gdzie $n$ jest liczbą całkowitą (różnią się o $2$)." },
  { id: "pf-przyklad-dowod", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pulapka",
    przod: "Sprawdzenie twierdzenia na kilku przykładach liczb jest dowodem.", prawda: false,
    tyl: "Fałsz. Przykłady nie dowodzą niczego dla **wszystkich** liczb. Dowód musi działać dla dowolnego $n$, czyli być zapisany ogólnie." },
  { id: "pf-wniosek", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pulapka",
    przod: "Na maturze wystarczy dojść do postaci $6(n^2+n)$; zdanie z wnioskiem jest zbędne.", prawda: false,
    tyl: "Fałsz. Bez wniosku („liczba jest podzielna przez $6$, bo jest postaci $6\\cdot k$, gdzie $k$ jest całkowite”) można stracić punkt." },

  // ---------- bryły obrotowe ----------
  { id: "tworzaca", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pojecie",
    przod: "Co to jest tworząca stożka i jak ją policzyć?",
    tyl: "Odcinek od wierzchołka stożka do brzegu podstawy ($l$). Z Pitagorasa: $l^2=r^2+h^2$." },
  { id: "pf-stozek-pb", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pulapka",
    przod: "Pole boczne stożka to $\\pi r h$.", prawda: false,
    tyl: "Fałsz. We wzorze jest tworząca, nie wysokość: $P_b=\\pi r l$." },
  { id: "pf-stozek-walec", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pulapka",
    przod: "Stożek ma $3$ razy mniejszą objętość niż walec o tej samej podstawie i wysokości.", prawda: true,
    tyl: "Prawda: $V_{stożka}=\\frac13\\pi r^2h$, $V_{walca}=\\pi r^2h$." },
  { id: "obrot-trojkata", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pojecie",
    przod: "Jaka bryła powstanie z obrotu trójkąta prostokątnego wokół przyprostokątnej? Co jest promieniem, a co wysokością?",
    tyl: "Stożek. Przyprostokątna na osi to wysokość $h$, druga przyprostokątna to promień $r$, przeciwprostokątna to tworząca $l$." },
  { id: "przekroj-osiowy", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pojecie",
    przod: "Jaką figurą jest przekrój osiowy walca, a jaką stożka?",
    tyl: "Walca: prostokąt $2r\\times h$. Stożka: trójkąt równoramienny o podstawie $2r$, wysokości $h$ i ramionach $l$." },

  // ---------- gdzie na karcie wzorów ----------
  { id: "karta-delta", lekcje: [...DIAG], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest wzór na deltę i miejsca zerowe paraboli?", dzial: 7, opcje: [6, 7, 11, 8],
    tyl: "Dział „Funkcja kwadratowa”: delta, miejsca zerowe, wierzchołek i postacie wzoru." },
  { id: "karta-stozek", lekcje: [...DIAG, ...BRYLY], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest objętość stożka?", dzial: 12, opcje: [10, 12, 9, 11],
    tyl: "Dział „Stereometria”: pola i objętości wszystkich brył." },
  { id: "karta-logarytm", lekcje: [...DIAG, ...LOG], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest logarytm iloczynu i zmiana podstawy?", dzial: 3, opcje: [2, 3, 1, 16],
    tyl: "Dział „Logarytmy”: definicja i wzory działań." },
  { id: "karta-procent-skladany", lekcje: [...DIAG, ...PROC], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest procent składany?", dzial: 8, opcje: [null, 8, 2, 15],
    tyl: "Dział „Ciągi”, zaraz po ciągu geometrycznym (kapitał rośnie jak ciąg geometryczny)." },
  { id: "karta-procent", lekcje: [...DIAG, ...PROC], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów znajdziesz, jak obliczyć $20\\%$ z liczby?", dzial: null, opcje: [8, 15, null, 2],
    tyl: "Nigdzie. Zwykłych procentów nie ma na karcie: trzeba pamiętać, że $p\\%$ z $a$ to $\\frac{p}{100}\\cdot a$." },
  { id: "karta-wb", lekcje: [...DIAG, ...WB, ...PRZEDZ], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest $|x-a|\\le r\\iff a-r\\le x\\le a+r$?", dzial: 1, opcje: [1, 7, 11, null],
    tyl: "Dział 1 „Wartość bezwzględna liczby”: definicja i nierówności z wartością bezwzględną." },
  { id: "karta-potegi", lekcje: [...DIAG, ...POTEGI], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów są prawa działań na potęgach, np. $a^m\\cdot a^n=a^{m+n}$?", dzial: 2, opcje: [3, 6, 2, null],
    tyl: "Dział „Potęgi i pierwiastki”." },
  { id: "karta-kwadrat-roznicy", lekcje: [...DIAG, ...DOW, ...POTEGI], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest $(a-b)^2=a^2-2ab+b^2$?", dzial: 6, opcje: [2, 6, 7, 5],
    tyl: "Dział „Wzory skróconego mnożenia”." },
  { id: "karta-tablica", lekcje: [...DIAG, ...BRYLY], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie odczytasz wartość $\\sin 35^\\circ$?", dzial: 17, opcje: [9, 17, 10, 12],
    tyl: "Ostatnia strona karty: tablica wartości sin, cos i tg dla kątów od $0^\\circ$ do $90^\\circ$." },
  { id: "karta-pole-prostokata", lekcje: [...DIAG], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest pole prostokąta?", dzial: null, opcje: [10, null, 11, 12],
    tyl: "Nigdzie. Pole prostokąta ($a\\cdot b$), kwadratu i obwody trzeba znać na pamięć." },
  { id: "karta-ciag-arytm", lekcje: [...DIAG], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest $n$-ty wyraz ciągu arytmetycznego?", dzial: 8, opcje: [8, 7, 15, 13],
    tyl: "Dział „Ciągi”: arytmetyczny, geometryczny i procent składany." },
];
