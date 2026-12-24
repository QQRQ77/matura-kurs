// Ręcznie napisane pytania teorii (quiz ABCD): pojęcia, typowe pułapki i „gdzie na karcie wzorów CKE”.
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
  /** pytanie ABCD: jedna dobra odpowiedź i trzy błędne (kolejność losowana raz na stałe), wyjaśnienie po odpowiedzi */
  | { rodzaj: "pytanie"; przod: string; dobra: string; zle: [string, string, string]; tyl: string }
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
const KOMB = ["kombinatoryka-wypisywanie", "kombinatoryka-regula-mnozenia", "kombinatoryka-liczby-z-cyfr", "kombinatoryka-regula-dodawania", "kombinatoryka-kolejki-pary", "matura-kombinatoryka"];
const DIAG = ["matura-diagnoza"];

export const fiszkiReczne: FiszkaReczna[] = [
  // ---------- zbiory liczb i działania ----------
  { id: "wymierna", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pytanie",
    przod: "Która liczba jest wymierna?", dobra: "$0{,}(3)$", zle: ["$\\sqrt2$", "$\\pi$", "$\\sqrt5$"],
    tyl: "Wymierna to taka, którą da się zapisać ułamkiem liczb całkowitych: $0{,}(3)=\\frac13$. Rozwinięcie okresowe = liczba wymierna." },
  { id: "niewymierna", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pytanie",
    przod: "Która liczba jest niewymierna?", dobra: "$\\sqrt3$", zle: ["$\\sqrt9$", "$-\\frac72$", "$1{,}(25)$"],
    tyl: "$\\sqrt3$ nie da się zapisać ułamkiem: rozwinięcie jest nieskończone i nieokresowe. $\\sqrt9=3$, a ułamek okresowy jest wymierny." },
  { id: "pf-zero-naturalna", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pytanie",
    przod: "Który zbiór to zbiór liczb naturalnych $\\mathbb{N}$ (tak jak na maturze)?", dobra: "$\\{0,1,2,3,\\ldots\\}$",
    zle: ["$\\{1,2,3,\\ldots\\}$", "$\\{\\ldots,-1,0,1,\\ldots\\}$", "$\\{0,2,4,6,\\ldots\\}$"],
    tyl: "W polskiej szkole i na maturze $0$ jest liczbą naturalną: $\\mathbb{N}=\\{0,1,2,\\ldots\\}$." },
  { id: "pf-pierwiastek4", lekcje: ZBIORY, temat: "Zbiory liczb", rodzaj: "pytanie",
    przod: "Do którego najmniejszego zbioru należy $\\sqrt4$?", dobra: "liczb naturalnych", zle: ["liczb niewymiernych", "tylko liczb rzeczywistych", "liczb ujemnych"],
    tyl: "$\\sqrt4=2$, a $2$ to liczba naturalna (więc też całkowita, wymierna i rzeczywista). Niewymierne są pierwiastki z liczb, które nie są kwadratami." },
  { id: "pf-kolejnosc", lekcje: ZBIORY, temat: "Działania", rodzaj: "pytanie",
    przod: "Ile wynosi $2+3\\cdot4$?", dobra: "$14$", zle: ["$20$", "$24$", "$9$"],
    tyl: "Mnożenie wykonujemy przed dodawaniem: $2+3\\cdot4=2+12=14$. Wynik $20$ to liczenie po kolei, jak kalkulator prosty." },
  { id: "pf-minus-kwadrat", lekcje: [...ZBIORY, ...POTEGI], temat: "Działania", rodzaj: "pytanie",
    przod: "Ile wynosi $-3^2$?", dobra: "$-9$", zle: ["$9$", "$-6$", "$6$"],
    tyl: "Potęga dotyczy tylko $3$, minus stoi przed nią: $-3^2=-9$. Natomiast $(-3)^2=9$." },
  { id: "odwrotna-przeciwna", lekcje: ZBIORY, temat: "Działania", rodzaj: "pytanie",
    przod: "Liczba odwrotna do $\\frac23$ to:", dobra: "$\\frac32$", zle: ["$-\\frac23$", "$-\\frac32$", "$\\frac13$"],
    tyl: "Odwrotna: iloczyn z daną liczbą to $1$, czyli ułamek „do góry nogami”: $\\frac32$. Przeciwna (suma $0$) to $-\\frac23$." },

  // ---------- potęgi i pierwiastki ----------
  { id: "pf-ujemny-wykladnik", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pytanie",
    przod: "Ile wynosi $2^{-3}$?", dobra: "$\\frac18$", zle: ["$-8$", "$-6$", "$-\\frac18$"],
    tyl: "Minus w wykładniku to odwrotność, a nie liczba ujemna: $2^{-3}=\\frac{1}{2^3}=\\frac18$." },
  { id: "pf-suma-poteg", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pytanie",
    przod: "Ile wynosi $2^3+2^4$?", dobra: "$3\\cdot2^3$", zle: ["$2^7$", "$2^{12}$", "$4^7$"],
    tyl: "Wykładniki dodajemy tylko przy **mnożeniu** potęg. Przy sumie wyłączamy wspólny czynnik: $2^3+2^4=2^3(1+2)=3\\cdot2^3=24$." },
  { id: "pf-pierwiastek-sumy", lekcje: POTEGI, temat: "Pierwiastki", rodzaj: "pytanie",
    przod: "Ile wynosi $\\sqrt{9+16}$?", dobra: "$5$", zle: ["$7$", "$25$", "$\\sqrt7$"],
    tyl: "Najpierw dodajemy pod pierwiastkiem: $\\sqrt{25}=5$. Pierwiastek z sumy to nie suma pierwiastków ($3+4=7$ to błąd)." },
  { id: "pf-potega-zero", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pytanie",
    przod: "Ile wynosi $7^0$?", dobra: "$1$", zle: ["$0$", "$7$", "$\\frac17$"],
    tyl: "Każda liczba różna od zera do potęgi zerowej daje $1$." },
  { id: "notacja", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pytanie",
    przod: "Jak zapisać $0{,}00045$ w notacji wykładniczej?", dobra: "$4{,}5\\cdot10^{-4}$", zle: ["$4{,}5\\cdot10^{4}$", "$45\\cdot10^{-5}$", "$4{,}5\\cdot10^{-5}$"],
    tyl: "Liczba przed potęgą musi być od $1$ do $10$: $4{,}5$. Przecinek przesunęliśmy o $4$ miejsca w prawo, więc wykładnik $-4$." },
  { id: "potega-wymierna", lekcje: POTEGI, temat: "Potęgi", rodzaj: "pytanie",
    przod: "Ile wynosi $8^{\\frac23}$?", dobra: "$4$", zle: ["$\\frac{16}{3}$", "$2$", "$16$"],
    tyl: "Mianownik wykładnika to stopień pierwiastka, licznik to potęga: $8^{\\frac23}=\\left(\\sqrt[3]8\\right)^2=2^2=4$." },

  // ---------- logarytmy ----------
  { id: "log-co-to", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Co oznacza zapis $\\log_2 8=3$?", dobra: "$2^3=8$", zle: ["$8^3=2$", "$3^2=8$", "$2\\cdot3=8$"],
    tyl: "Logarytm to wykładnik: podstawę $2$ podnosimy do potęgi $3$ i dostajemy $8$." },
  { id: "pf-log-sumy", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Czemu równa się $\\log a+\\log b$ (dla $a,b>0$)?", dobra: "$\\log(a\\cdot b)$", zle: ["$\\log(a+b)$", "$\\log a\\cdot\\log b$", "$\\log\\frac{a}{b}$"],
    tyl: "Suma logarytmów o tej samej podstawie to logarytm **iloczynu**. Logarytmu sumy $\\log(a+b)$ nie da się rozbić." },
  { id: "pf-log-ilorazu", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Ile wynosi $\\log_3 18-\\log_3 2$?", dobra: "$2$", zle: ["$\\log_3 16$", "$9$", "$\\log_3 36$"],
    tyl: "Różnica logarytmów to logarytm ilorazu: $\\log_3\\frac{18}{2}=\\log_3 9=2$." },
  { id: "pf-log-ujemny", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Ile wynosi $\\log_2\\frac14$?", dobra: "$-2$", zle: ["$2$", "$\\frac12$", "nie istnieje"],
    tyl: "$2^{-2}=\\frac14$, więc wynik to $-2$. Ujemny może być wynik logarytmu; ujemna nie może być liczba logarytmowana." },
  { id: "pf-log1", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Ile wynosi $\\log_5 1$?", dobra: "$0$", zle: ["$1$", "$5$", "$\\frac15$"],
    tyl: "$\\log_a 1=0$, bo $a^0=1$. Jedynkę daje logarytm z podstawy: $\\log_5 5=1$." },
  { id: "log-dziesietny", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Ile wynosi $\\log 100$?", dobra: "$2$", zle: ["$10$", "$100$", "$1$"],
    tyl: "Gdy nie ma podstawy, jest nią $10$: $10^2=100$, więc $\\log 100=2$." },
  { id: "log-zalozenia", lekcje: LOG, temat: "Logarytmy", rodzaj: "pytanie",
    przod: "Który logarytm **nie istnieje**?", dobra: "$\\log_2(-8)$", zle: ["$\\log_2\\frac18$", "$\\log_{\\frac12}8$", "$\\log_9 3$"],
    tyl: "Liczba logarytmowana musi być dodatnia. Podstawa musi być dodatnia i różna od $1$ (ułamek $\\frac12$ jest dozwolony)." },

  // ---------- przedziały ----------
  { id: "przedzial-nawiasy", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pytanie",
    przod: "Który zapis oznacza liczby $x$ spełniające $-2\\le x<5$?", dobra: "$[-2,5)$", zle: ["$(-2,5]$", "$[-2,5]$", "$(-2,5)$"],
    tyl: "Nawias kwadratowy: koniec należy ($\\le$). Okrągły: nie należy ($<$). Na osi: kropka pełna przy $-2$, pusta przy $5$." },
  { id: "pf-nieskonczonosc", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pytanie",
    przod: "Który zapis przedziału jest poprawny?", dobra: "$[2,+\\infty)$", zle: ["$[2,+\\infty]$", "$(2,+\\infty]$", "$[+\\infty,2)$"],
    tyl: "Przy nieskończoności zawsze stoi nawias okrągły, bo nieskończoność nie jest liczbą." },
  { id: "pf-nierownosc-znak", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pytanie",
    przod: "Rozwiązaniem nierówności $-2x>6$ jest:", dobra: "$x<-3$", zle: ["$x>-3$", "$x>3$", "$x<3$"],
    tyl: "Dzielimy przez $-2$, czyli liczbę **ujemną**, więc odwracamy znak nierówności: $x<-3$." },
  { id: "czesc-wspolna-suma", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pytanie",
    przod: "Ile wynosi $[1,5]\\cap[3,8]$?", dobra: "$[3,5]$", zle: ["$[1,8]$", "$[1,3]$", "$[5,8]$"],
    tyl: "Część wspólna to liczby, które są w **obu** przedziałach naraz: od $3$ do $5$. Suma $[1,8]$ to wszystko, co zaznaczone." },
  { id: "pf-calkowite", lekcje: PRZEDZ, temat: "Przedziały", rodzaj: "pytanie",
    przod: "Ile liczb całkowitych należy do przedziału $(2,6]$?", dobra: "$4$", zle: ["$5$", "$3$", "$6$"],
    tyl: "To $3,4,5,6$. Liczba $2$ nie należy (nawias okrągły), $6$ należy (nawias kwadratowy)." },

  // ---------- wartość bezwzględna ----------
  { id: "wb-odleglosc", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pytanie",
    przod: "Co oznacza na osi liczbowej $|x-3|$?", dobra: "odległość $x$ od $3$", zle: ["odległość $x$ od $-3$", "liczbę $x$ pomniejszoną o $3$", "odległość $x$ od $0$"],
    tyl: "$|x-a|$ to odległość $x$ od $a$. Na przykład $|x-3|=2$ dla $x=1$ i $x=5$." },
  { id: "pf-wb-ujemna", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pytanie",
    przod: "Ile rozwiązań ma równanie $|x|=-4$?", dobra: "żadnego", zle: ["dwa: $4$ i $-4$", "jedno: $-4$", "jedno: $4$"],
    tyl: "Wartość bezwzględna (odległość) nigdy nie jest ujemna, więc równanie nie ma rozwiązań." },
  { id: "pf-wb-minus", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pytanie",
    przod: "Ile wynosi $|-x|$ dla $x=-5$?", dobra: "$5$", zle: ["$-5$", "$0$", "$-10$"],
    tyl: "$|-x|=|-(-5)|=|5|=5$. Wartość bezwzględna jest zawsze nieujemna." },
  { id: "pf-pierwiastek-kwadratu", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pytanie",
    przod: "Ile wynosi $\\sqrt{(-7)^2}$?", dobra: "$7$", zle: ["$-7$", "$49$", "$\\pm7$"],
    tyl: "$\\sqrt{x^2}=|x|$, więc $\\sqrt{(-7)^2}=\\sqrt{49}=7$." },
  { id: "wb-zdejmowanie", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pytanie",
    przod: "Czemu równa się $|\\sqrt3-2|$?", dobra: "$2-\\sqrt3$", zle: ["$\\sqrt3-2$", "$\\sqrt3+2$", "$-\\sqrt3-2$"],
    tyl: "$\\sqrt3\\approx1{,}73<2$, więc w środku jest liczba ujemna i zmieniamy znak: $2-\\sqrt3$." },
  { id: "wb-nierownosc", lekcje: WB, temat: "Wartość bezwzględna", rodzaj: "pytanie",
    przod: "Zbiorem rozwiązań nierówności $|x-1|\\le3$ jest:", dobra: "$[-2,4]$", zle: ["$(-\\infty,-2]\\cup[4,+\\infty)$", "$[-4,2]$", "$[-2,4)$"],
    tyl: "Liczby oddalone od $1$ o co najwyżej $3$: od $1-3=-2$ do $1+3=4$, z końcami." },

  // ---------- procenty ----------
  { id: "pf-plus-minus-20", lekcje: PROC, temat: "Procenty", rodzaj: "pytanie",
    przod: "Cenę podniesiono o $20\\%$, a potem obniżono o $20\\%$. Jak zmieniła się w porównaniu z początkową?", dobra: "spadła o $4\\%$", zle: ["nie zmieniła się", "wzrosła o $4\\%$", "spadła o $20\\%$"],
    tyl: "Mnożniki się mnoży: $1{,}2\\cdot0{,}8=0{,}96$, czyli $96\\%$ ceny początkowej." },
  { id: "punkty-procentowe", lekcje: PROC, temat: "Procenty", rodzaj: "pytanie",
    przod: "Oprocentowanie wzrosło z $5\\%$ do $6\\%$. To wzrost o:", dobra: "$1$ punkt procentowy, czyli o $20\\%$", zle: ["$1\\%$", "$1$ punkt procentowy, czyli o $1\\%$", "$20$ punktów procentowych"],
    tyl: "Różnica to $6-5=1$ punkt procentowy. Względnie: $\\frac15\\cdot100\\%=20\\%$." },
  { id: "pf-cena-przed", lekcje: PROC, temat: "Procenty", rodzaj: "pytanie",
    przod: "Po obniżce o $20\\%$ towar kosztuje $80$ zł. Ile kosztował przed obniżką?", dobra: "$100$ zł", zle: ["$96$ zł", "$64$ zł", "$120$ zł"],
    tyl: "$80$ zł to $80\\%$ starej ceny: $80:0{,}8=100$ zł. Nie dolicza się $20\\%$ od nowej ceny." },
  { id: "o-ile-wiecej", lekcje: PROC, temat: "Procenty", rodzaj: "pytanie",
    przod: "O ile procent liczba $60$ jest większa od $50$?", dobra: "o $20\\%$", zle: ["o $10\\%$", "o $\\frac{50}{3}\\%$", "o $120\\%$"],
    tyl: "Różnicę dzielimy przez liczbę, z którą porównujemy (po słowie „od”): $\\frac{10}{50}\\cdot100\\%=20\\%$." },
  { id: "kapitalizacja", lekcje: PROC, temat: "Procent składany", rodzaj: "pytanie",
    przod: "Lokata $4\\%$ w skali roku z kapitalizacją kwartalną na $2$ lata. Ile będzie z kwoty $K$?", dobra: "$K\\cdot1{,}01^8$", zle: ["$K\\cdot1{,}04^2$", "$K\\cdot1{,}04^8$", "$K\\cdot1{,}01^2$"],
    tyl: "Procent dzielimy na $4$ kwartały: mnożnik $1{,}01$. W $2$ latach jest $8$ kwartałów." },

  // ---------- dowody podzielności ----------
  { id: "dowod-szablon", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pytanie",
    przod: "Od czego zaczynamy dowód podzielności?", dobra: "od zapisania liczb wzorem, np. $n$, $n+1$, $2k+1$", zle: ["od sprawdzenia kilku przykładów liczb", "od napisania wniosku", "od podzielenia przez dzielnik na kalkulatorze"],
    tyl: "Szablon: 1. zapis liczb wzorem, 2. przekształcenie i wyłączenie dzielnika przed nawias, 3. wniosek." },
  { id: "dowod-nieparzyste", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pytanie",
    przod: "Jak zapisać dwie kolejne liczby nieparzyste ($n$ całkowite)?", dobra: "$2n+1$ i $2n+3$", zle: ["$2n+1$ i $2n+2$", "$n$ i $n+2$", "$2n$ i $2n+2$"],
    tyl: "Liczba nieparzysta to $2n+1$, a kolejne nieparzyste różnią się o $2$." },
  { id: "pf-przyklad-dowod", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pytanie",
    przod: "Co jest dowodem, że $n(n+1)$ jest parzyste dla każdego całkowitego $n$?", dobra: "uzasadnienie dla dowolnego $n$: z dwóch kolejnych liczb jedna jest parzysta", zle: ["sprawdzenie dla $n=1,2,3$", "sprawdzenie dla $10$ różnych liczb", "obliczenie $n(n+1)$ dla $n=100$"],
    tyl: "Przykłady nie dowodzą niczego dla **wszystkich** liczb. Dowód musi działać dla dowolnego $n$." },
  { id: "pf-wniosek", lekcje: DOW, temat: "Dowód podzielności", rodzaj: "pytanie",
    przod: "Doszedłeś do postaci $6(n^2+n)$. Co jeszcze trzeba napisać?", dobra: "wniosek: liczba jest postaci $6k$, $k$ całkowite, więc dzieli się przez $6$", zle: ["nic, to już koniec", "sprawdzenie dla $n=1$", "wynik dzielenia przez $6$ na kalkulatorze"],
    tyl: "Bez zdania z wnioskiem można stracić punkt za dowód." },

  // ---------- bryły obrotowe ----------
  { id: "tworzaca", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pytanie",
    przod: "Stożek ma $r=3$ i $h=4$. Ile wynosi tworząca $l$?", dobra: "$5$", zle: ["$7$", "$\\sqrt7$", "$12$"],
    tyl: "Z Pitagorasa: $l^2=r^2+h^2=9+16=25$, więc $l=5$." },
  { id: "pf-stozek-pb", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pytanie",
    przod: "Wzór na pole boczne stożka to:", dobra: "$\\pi r l$", zle: ["$\\pi r h$", "$2\\pi r h$", "$\\pi r^2 l$"],
    tyl: "We wzorze jest tworząca $l$, a nie wysokość $h$." },
  { id: "pf-stozek-walec", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pytanie",
    przod: "Stożek i walec mają tę samą podstawę i wysokość. Objętość stożka to:", dobra: "$\\frac13$ objętości walca", zle: ["$\\frac12$ objętości walca", "tyle samo co walca", "$3$ razy więcej niż walca"],
    tyl: "$V_{stożka}=\\frac13\\pi r^2h$, a $V_{walca}=\\pi r^2h$." },
  { id: "obrot-trojkata", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pytanie",
    przod: "Jaka bryła powstanie z obrotu trójkąta prostokątnego wokół przyprostokątnej?", dobra: "stożek", zle: ["walec", "kula", "ostrosłup"],
    tyl: "Przyprostokątna na osi to wysokość $h$, druga przyprostokątna to promień $r$, przeciwprostokątna to tworząca $l$." },
  { id: "przekroj-osiowy", lekcje: BRYLY, temat: "Bryły obrotowe", rodzaj: "pytanie",
    przod: "Przekrój osiowy walca o promieniu $r$ i wysokości $h$ to:", dobra: "prostokąt $2r\\times h$", zle: ["prostokąt $r\\times h$", "koło o promieniu $r$", "trójkąt równoramienny"],
    tyl: "Jeden bok przekroju to średnica podstawy $2r$, drugi to wysokość $h$." },

  // ---------- kombinatoryka ----------
  { id: "komb-i-albo", lekcje: [KOMB[1], KOMB[3], KOMB[5]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "Wybierasz bluzę **i** spodnie. Co robisz z liczbami możliwości?", dobra: "mnożę", zle: ["dodaję", "odejmuję", "dzielę"],
    tyl: "Jedno i drugie: mnożysz. Jedno albo drugie: dodajesz." },
  { id: "komb-kod", lekcje: [KOMB[1], KOMB[2], KOMB[5]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "Kod ma $4$ miejsca, a na każdym jest jeden z $6$ znaków (mogą się powtarzać). Ile jest kodów?", dobra: "$6^4$", zle: ["$4^6$", "$6\\cdot4$", "$6\\cdot5\\cdot4\\cdot3$"],
    tyl: "Cztery kratki, w każdej $6$. Na dole potęgi jest liczba znaków, na górze liczba miejsc." },
  { id: "komb-zero", lekcje: [KOMB[2], KOMB[5]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "Ile cyfr może stać na pierwszym miejscu liczby trzycyfrowej?", dobra: "$9$", zle: ["$10$", "$8$", "$5$"],
    tyl: "Od $1$ do $9$. Liczba nie zaczyna się od zera. Kod może." },
  { id: "komb-parzyste", lekcje: [KOMB[2], KOMB[5]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "Ile cyfr może stać na końcu liczby **parzystej**?", dobra: "$5$", zle: ["$4$", "$9$", "$2$"],
    tyl: "$0,2,4,6,8$. Zero też jest parzyste." },
  { id: "komb-kolejka", lekcje: [KOMB[4], KOMB[5]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "Na ile sposobów ustawisz $5$ osób w kolejce?", dobra: "$5\\cdot4\\cdot3\\cdot2\\cdot1$", zle: ["$5^5$", "$5+4+3+2+1$", "$5\\cdot5$"],
    tyl: "Każda następna kratka ma o $1$ mniej. To $5!=120$." },
  { id: "komb-mecze", lekcje: [KOMB[4]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "Gra $6$ drużyn, każda z każdą jeden raz. Ile jest meczów?", dobra: "$15$", zle: ["$30$", "$36$", "$12$"],
    tyl: "$6\\cdot5=30$, ale każdy mecz liczysz dwa razy. Dlatego $30:2=15$." },
  { id: "komb-co-najmniej", lekcje: [KOMB[3]], temat: "Kombinatoryka", rodzaj: "pytanie",
    przod: "„**Co najmniej jedna** piątka” najszybciej policzysz tak:", dobra: "wszystkie minus te bez piątki", zle: ["tylko te z jedną piątką", "wszystkie minus te z jedną piątką", "te bez piątki"],
    tyl: "Odejmujesz to, czego nie chcesz: zapisy bez ani jednej piątki." },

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
  { id: "karta-silnia", lekcje: [...DIAG, KOMB[4], KOMB[5]], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest liczba ustawień $n$ osób w kolejce, czyli $n!$?", dzial: 13, opcje: [8, 13, 14, null],
    tyl: "Dział „Kombinatoryka”: tam jest też $n^k$ i wzór na wybory bez powtórzeń." },
  { id: "karta-regula-mnozenia", lekcje: [...DIAG, KOMB[1], KOMB[5]], temat: "Karta wzorów", rodzaj: "karta",
    przod: "Gdzie na karcie wzorów jest **reguła mnożenia**?", dzial: null, opcje: [13, 14, 15, null],
    tyl: "Nigdzie. Zapamiętaj: jedno i drugie to mnożenie, jedno albo drugie to dodawanie." },
];
