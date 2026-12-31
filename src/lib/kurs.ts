// Dwie drogi: pełny kurs (moduły = działy podstawy programowej) i ścieżka maturalna (plan v2 z 13.12.2026, od najłatwiejszych zadań). Treść lekcji jest w src/content/lekcje.

import { lekcje as wszystkieLekcje } from "@/content/lekcje";
import type { Lekcja } from "./typy";

/** Adres lekcji w obrębie modułu, np. "bryly-obrotowe" z id "stereometria-bryly-obrotowe". */
export function slugLekcji(l: Lekcja) {
  if (l.sciezka) return l.id.replace(/^matura-/, "");
  const prefiks = moduly.find((m) => m.numer === l.module.number)?.slug;
  if (!prefiks) return l.id;
  // id ma prefiks sluga działu albo jego pierwszego słowa (np. "wyrazenia-" dla "wyrazenia-algebraiczne")
  for (const p of [prefiks, prefiks.split("-")[0]]) if (l.id.startsWith(p + "-")) return l.id.slice(p.length + 1);
  return l.id;
}

/** Moduły pełnego kursu: wszystkie działy podstawy programowej (zakres podstawowy, liceum i technikum). */
export type Modul = {
  numer: number;
  slug: string;
  tytul: string;
  opis: string;
  godziny: number;
  /** Plan działu: wszystkie lekcje po kolei, także te, których jeszcze nie ma. */
  planowane?: LekcjaPlanowana[];
};

/** Lekcja z planu działu; `id` to przyszłe id pliku JSON lekcji. */
export type LekcjaPlanowana = { id: string; tytul: string; opis: string; godziny: number };

export const moduly: Modul[] = [
  { numer: 1, slug: "liczby", tytul: "Liczby rzeczywiste", opis: "Potęgi i pierwiastki, procenty, wartość bezwzględna, przedziały i logarytmy.", godziny: 15,
    planowane: [
      { id: "liczby-zbiory-dzialania", tytul: "Zbiory liczb i działania", opis: "rozpoznajesz liczby naturalne, całkowite, wymierne i niewymierne, liczysz na ułamkach w dobrej kolejności działań", godziny: 1 },
      { id: "liczby-potegi-pierwiastki", tytul: "Potęgi i pierwiastki", opis: "stosujesz prawa działań na potęgach, potęgi ujemne i wymierne, notację wykładniczą, wyłączasz czynnik przed pierwiastek", godziny: 4 },
      { id: "liczby-logarytmy", tytul: "Logarytm: definicja", opis: "obliczasz logarytm z definicji, wyznaczasz podstawę lub liczbę logarytmowaną", godziny: 1.5 },
      { id: "liczby-logarytmy-wzory", tytul: "Wzory na logarytmy", opis: "stosujesz wzory na logarytm iloczynu, ilorazu i potęgi", godziny: 1 },
      { id: "liczby-przedzialy", tytul: "Przedziały liczbowe", opis: "zapisujesz i zaznaczasz przedziały na osi, wyznaczasz ich sumę, część wspólną i różnicę", godziny: 1 },
      { id: "liczby-wartosc-bezwzgledna", tytul: "Wartość bezwzględna", opis: "czytasz wartość bezwzględną jako odległość na osi, rozwiązujesz proste równania i nierówności z nią", godziny: 1.5 },
      { id: "liczby-procenty", tytul: "Procenty", opis: "liczysz procent z liczby, podwyżki i obniżki, „o ile procent więcej”, punkty procentowe", godziny: 1.5 },
      { id: "liczby-procent-skladany", tytul: "Procent składany, lokaty i kredyty", opis: "obliczasz kwotę po kilku okresach kapitalizacji, zysk z lokaty i koszt kredytu", godziny: 1.5 },
      { id: "liczby-dowody-podzielnosci", tytul: "Dowód podzielności", opis: "przeprowadzasz dowód według szablonu: zapis liczby, przekształcenie, wniosek", godziny: 2 },
    ],
  },
  { numer: 2, slug: "wyrazenia-algebraiczne", tytul: "Wyrażenia algebraiczne", opis: "Wzory skróconego mnożenia, wielomiany i wyrażenia wymierne.", godziny: 10,
    planowane: [
      { id: "wyrazenia-wartosc-wzory", tytul: "Wartość wyrażenia i przekształcanie wzorów", opis: "obliczasz wartość wyrażenia dla podanej liczby, także z pierwiastkiem, i wyznaczasz jedną zmienną ze wzoru", godziny: 1.5 },
      { id: "wyrazenia-wielomiany-dzialania", tytul: "Jednomiany i wielomiany: działania", opis: "redukujesz wyrazy podobne, opuszczasz nawiasy z minusem, mnożysz sumę przez sumę, podajesz stopień wielomianu", godziny: 1.5 },
      { id: "wyrazenia-wzory-skroconego-mnozenia", tytul: "Wzory skróconego mnożenia", opis: "stosujesz wzory na kwadrat sumy, kwadrat różnicy i różnicę kwadratów w obie strony, także z pierwiastkami", godziny: 2 },
      { id: "wyrazenia-rozklad-na-czynniki", tytul: "Rozkład wielomianu na czynniki", opis: "wyłączasz wspólny czynnik przed nawias, grupujesz wyrazy i rozpoznajesz wzór skróconego mnożenia „w drugą stronę”", godziny: 1.5 },
      { id: "wyrazenia-wymierne-dziedzina", tytul: "Wyrażenia wymierne: dziedzina i skracanie", opis: "wyznaczasz, dla jakich x wyrażenie ma sens, i skracasz ułamek po rozłożeniu licznika i mianownika", godziny: 1 },
      { id: "wyrazenia-wymierne-dzialania", tytul: "Działania na wyrażeniach wymiernych", opis: "mnożysz, dzielisz, dodajesz i odejmujesz wyrażenia wymierne, sprowadzając je do wspólnego mianownika", godziny: 1.5 },
      { id: "wyrazenia-dowody-algebraiczne", tytul: "Dowody algebraiczne", opis: "wykazujesz równość lub nierówność, przekształcając wyrażenie do kwadratu, np. (x − 3)² + 1 > 0", godziny: 1 },
      { id: "wyrazenia-szesciany-dzielenie", tytul: "Dla ambitnych: sześciany i dzielenie wielomianów", opis: "stosujesz wzory na sześcian sumy i różnicy oraz sumę i różnicę sześcianów, dzielisz wielomian przez x − a (poza maturą podstawową)", godziny: 1 },
    ],
  },
  { numer: 3, slug: "rownania-nierownosci", tytul: "Równania i nierówności", opis: "Równania i nierówności liniowe i kwadratowe, równania wielomianowe i wymierne.", godziny: 14,
    planowane: [
      { id: "rownania-nierownosci-rownania-liniowe", tytul: "Równania liniowe", opis: "rozwiązujesz równanie jak wagę: przenosisz, usuwasz nawiasy i ułamki, rozpoznajesz brak rozwiązań", godziny: 1.5 },
      { id: "rownania-nierownosci-zadania-tekstowe", tytul: "Zadania z treścią: układasz równanie", opis: "oznaczasz niewiadomą przez x, układasz równanie z treści i sprawdzasz, czy wynik ma sens", godziny: 1.5 },
      { id: "rownania-nierownosci-nierownosci-liniowe", tytul: "Nierówności liniowe", opis: "rozwiązujesz nierówność, pilnujesz obrotu znaku i zapisujesz wynik przedziałem na osi", godziny: 1.5 },
      { id: "rownania-nierownosci-kwadratowe-bez-delty", tytul: "Równania kwadratowe bez delty", opis: "rozwiązujesz x² = a, wyciągasz x przed nawias i używasz zasady „iloczyn równy zero”", godziny: 1.5 },
      { id: "rownania-nierownosci-delta", tytul: "Równania kwadratowe z deltą", opis: "odczytujesz a, b, c, liczysz deltę i rozwiązania ze wzorów z karty", godziny: 2 },
      { id: "rownania-nierownosci-nierownosci-kwadratowe", tytul: "Nierówności kwadratowe", opis: "liczysz miejsca zerowe, szkicujesz parabolę i odczytujesz przedział", godziny: 2 },
      { id: "rownania-nierownosci-wielomianowe", tytul: "Równania wielomianowe", opis: "rozwiązujesz iloczyn równy zero i grupujesz wyrazy w równaniu z x³", godziny: 2 },
      { id: "rownania-nierownosci-wymierne", tytul: "Równania z x w mianowniku", opis: "zapisujesz założenie, rozwiązujesz ułamek równy zero i mnożysz na krzyż", godziny: 2 },
    ],
  },
  { numer: 4, slug: "uklady-rownan", tytul: "Układy równań", opis: "Układy równań liniowych i zadania tekstowe prowadzące do układów.", godziny: 7,
    planowane: [
      { id: "uklady-co-to-jest", tytul: "Układ równań: szukamy pary liczb", opis: "sprawdzasz, czy para liczb pasuje do obu równań naraz", godziny: 1 },
      { id: "uklady-podstawianie", tytul: "Metoda podstawiania", opis: "jedną literę zamieniasz na to, czemu jest równa", godziny: 1 },
      { id: "uklady-dodawanie", tytul: "Dodawanie równań stronami", opis: "sprawiasz, że jedna litera znika; układy bez rozwiązań", godziny: 1 },
      { id: "uklady-dwie-proste", tytul: "Układ na rysunku: dwie proste", opis: "dopasowujesz układ do rysunku i mówisz, ile ma rozwiązań", godziny: 1 },
      { id: "uklady-zadania-tekstowe", tytul: "Zadania z treścią: układamy układ", opis: "zakupy, bilety, prostokąt i wiek zamieniasz na dwa równania", godziny: 1.5 },
      { id: "uklady-procenty-zmiany", tytul: "Zadania z treścią: procenty i zmiany", opis: "procent z dwóch części, podwyżki, obniżki i mieszanki", godziny: 1.5 },
    ],
  },
  { numer: 5, slug: "funkcje", tytul: "Funkcje", opis: "Własności funkcji z wykresu, funkcja liniowa, kwadratowa, wykładnicza i proporcjonalność odwrotna.", godziny: 15,
    planowane: [
      { id: "funkcje-pojecie", tytul: "Co to jest funkcja?", opis: "sprawdzasz, czy coś jest funkcją, i liczysz wartość ze wzoru", godziny: 1 },
      { id: "funkcje-odczyt-z-wykresu", tytul: "Odczyt z wykresu: dziedzina, zbiór wartości, miejsca zerowe", opis: "czytasz z wykresu dziedzinę, zbiór wartości, miejsca zerowe i to, gdzie funkcja jest dodatnia", godziny: 1.5 },
      { id: "funkcje-monotonicznosc", tytul: "Gdzie funkcja rośnie, a gdzie maleje", opis: "wskazujesz przedziały, w których funkcja rośnie i maleje, oraz największą i najmniejszą wartość", godziny: 1.5 },
      { id: "funkcje-kawalki-przesuniecia", tytul: "Wzór przedziałami i przesuwanie wykresu", opis: "wybierasz dobry wzór z kilku i przesuwasz wykres w górę, w dół, w prawo i w lewo", godziny: 1.5 },
      { id: "funkcje-liniowa", tytul: "Funkcja liniowa: wzór, wykres, miejsce zerowe", opis: "rysujesz prostą, mówisz, co znaczą a i b, i liczysz miejsce zerowe", godziny: 1.5 },
      { id: "funkcje-liniowa-wzor", tytul: "Funkcja liniowa: układamy wzór i liczymy koszty", opis: "piszesz wzór z dwóch punktów, z wykresu i z zadania z życia", godziny: 1.5 },
      { id: "funkcje-kwadratowa-wykres", tytul: "Parabola: ramiona, wierzchołek, oś symetrii", opis: "znajdujesz wierzchołek, zbiór wartości i przedziały, w których parabola rośnie i maleje", godziny: 1.5 },
      { id: "funkcje-kwadratowa-postacie", tytul: "Miejsca zerowe paraboli i trzy postacie wzoru", opis: "liczysz deltę i miejsca zerowe, zamieniasz postać ogólną, kanoniczną i iloczynową", godziny: 1.5 },
      { id: "funkcje-kwadratowa-wzor", tytul: "Funkcja kwadratowa: wzór i największa wartość", opis: "piszesz wzór z wierzchołka albo z miejsc zerowych, szukasz największej wartości, też w zadaniach z życia", godziny: 2 },
      { id: "funkcje-wykladnicza", tytul: "Funkcja wykładnicza, logarytmiczna i proporcjonalność odwrotna", opis: "liczysz podwajanie i połowienie, używasz logarytmu i wielkości odwrotnie proporcjonalnych", godziny: 1.5 },
    ],
  },
  { numer: 6, slug: "ciagi", tytul: "Ciągi", opis: "Wzór ogólny, ciąg arytmetyczny i geometryczny, procent składany.", godziny: 10.5,
    planowane: [
      { id: "ciagi-wzor-ogolny", tytul: "Co to jest ciąg? Wzór ogólny", opis: "liczysz dowolny wyraz ze wzoru i sprawdzasz, który wyraz ma daną wartość", godziny: 1.5 },
      { id: "ciagi-rosnace-malejace", tytul: "Następny z poprzedniego. Ciąg rosnący i malejący", opis: "liczysz wyraz z poprzedniego i sprawdzasz, czy ciąg rośnie, czy maleje", godziny: 1.5 },
      { id: "ciagi-arytmetyczny", tytul: "Ciąg arytmetyczny: zawsze ten sam krok", opis: "znajdujesz różnicę, dowolny wyraz i wzór ogólny", godziny: 1.5 },
      { id: "ciagi-arytmetyczny-suma", tytul: "Suma ciągu arytmetycznego", opis: "dodajesz wiele liczb jednym wzorem, liczysz raty i miejsca na widowni", godziny: 1.5 },
      { id: "ciagi-geometryczny", tytul: "Ciąg geometryczny: zawsze ten sam mnożnik", opis: "znajdujesz iloraz, dowolny wyraz i wzór ogólny", godziny: 1.5 },
      { id: "ciagi-geometryczny-suma", tytul: "Suma ciągu geometrycznego i procent składany", opis: "liczysz sumę ze wzoru i pieniądze na lokacie", godziny: 1.5 },
      { id: "ciagi-trzy-wyrazy", tytul: "Trzy wyrazy z literą", opis: "układasz równanie, gdy w wyrazach ciągu jest x", godziny: 1.5 },
    ],
  },
  { numer: 7, slug: "trygonometria", tytul: "Trygonometria", opis: "sin, cos i tg kąta ostrego i rozwartego, tożsamości, pole trójkąta z sinusem i twierdzenie cosinusów.", godziny: 10.5,
    planowane: [
      { id: "trygonometria-sinus-cosinus-tangens", tytul: "Sinus, cosinus, tangens: trzy ułamki z trójkąta", opis: "poznajesz trzy ułamki z boków trójkąta prostokątnego i liczysz je dla każdego kąta", godziny: 1.5 },
      { id: "trygonometria-katy-30-45-60", tytul: "Kąty 30°, 45° i 60° oraz tablica z karty", opis: "używasz dokładnych wartości i czytasz tablicę w obie strony", godziny: 1.5 },
      { id: "trygonometria-boki-i-katy", tytul: "Szukamy boków i kątów: drabina, drzewo, rampa", opis: "liczysz brakujący bok albo kąt w zadaniach z życia", godziny: 1.5 },
      { id: "trygonometria-kat-rozwarty", tytul: "Kąt rozwarty i punkt w układzie współrzędnych", opis: "liczysz sinus, cosinus i tangens kąta większego niż 90° i z punktu na ramieniu", godziny: 1.5 },
      { id: "trygonometria-jedynka", tytul: "Jedynka trygonometryczna: znasz jedno, policz resztę", opis: "z jednej wartości liczysz pozostałe, także dla kąta rozwartego", godziny: 1.5 },
      { id: "trygonometria-wyrazenia-i-rownania", tytul: "Upraszczanie wyrażeń i warunki z sinusem i cosinusem", opis: "skracasz długie wyrażenia i znajdujesz kąt z warunku", godziny: 1.5 },
      { id: "trygonometria-pole-i-twierdzenie-cosinusow", tytul: "Pole z sinusem i twierdzenie cosinusów", opis: "liczysz pole z dwóch boków i kąta oraz trzeci bok trójkąta", godziny: 1.5 },
    ],
  },
  { numer: 8, slug: "planimetria", tytul: "Planimetria", opis: "Trójkąty, czworokąty, okręgi i kąty w okręgu, podobieństwo, pola figur.", godziny: 16.5,
    planowane: [
      { id: "planimetria-katy-w-trojkacie", tytul: "Kąty i boki trójkąta", opis: "liczysz trzeci kąt, rozpoznajesz trójkąt równoramienny i sprawdzasz, czy trójkąt istnieje", godziny: 1.5 },
      { id: "planimetria-pitagoras", tytul: "Twierdzenie Pitagorasa", opis: "liczysz brakujący bok i znajdujesz ukryte trójkąty prostokątne", godziny: 1.5 },
      { id: "planimetria-pole-trojkata", tytul: "Pole trójkąta", opis: "wybierasz wzór na pole i liczysz wysokość, także w trójkącie równobocznym", godziny: 1.5 },
      { id: "planimetria-czworokaty", tytul: "Prostokąt, kwadrat, równoległobok i romb", opis: "liczysz pola, kąty i przekątne prostokąta, równoległoboku i rombu", godziny: 1.5 },
      { id: "planimetria-trapez-wielokaty", tytul: "Trapez i wielokąty foremne", opis: "znajdujesz wysokość trapezu, kąty i liczbę przekątnych wielokąta", godziny: 1.5 },
      { id: "planimetria-kolo", tytul: "Koło: obwód, pole, wycinek i łuk", opis: "liczysz obwód i pole koła oraz kawałek: wycinek i łuk", godziny: 1.5 },
      { id: "planimetria-cieciwy-styczne", tytul: "Cięciwy, styczne i dwa okręgi", opis: "liczysz długość cięciwy i odcinka stycznej, sprawdzasz położenie dwóch okręgów", godziny: 1.5 },
      { id: "planimetria-katy-w-okregu", tytul: "Kąty w okręgu", opis: "zamieniasz kąt środkowy na wpisany i rozwiązujesz zadania z promieniami", godziny: 1.5 },
      { id: "planimetria-podobienstwo", tytul: "Trójkąty podobne i twierdzenie Talesa", opis: "znajdujesz trójkąty podobne, skalę i brakujący bok", godziny: 1.5 },
      { id: "planimetria-pola-podobne-dwusieczna", tytul: "Pola figur podobnych i dwusieczna", opis: "używasz skali do kwadratu i dzielisz bok dwusieczną", godziny: 1.5 },
      { id: "planimetria-punkty-trojkata", tytul: "Punkty szczególne trójkąta", opis: "znajdujesz środki okręgów, środek ciężkości i ortocentrum", godziny: 1.5 },
    ],
  },
  { numer: 9, slug: "geometria-analityczna", tytul: "Geometria analityczna", opis: "Odcinki, proste i okręgi w układzie współrzędnych.", godziny: 11.5,
    planowane: [
      { id: "geometria-odleglosc", tytul: "Punkty w układzie. Jak daleko jest z A do B?", opis: "zaznaczasz punkty i liczysz odległość z Pitagorasa", godziny: 1.5 },
      { id: "geometria-srodek", tytul: "Środek odcinka", opis: "liczysz środek odcinka, drugi koniec i brakującą współrzędną", godziny: 1.5 },
      { id: "geometria-prosta", tytul: "Równanie prostej", opis: "piszesz równanie prostej przez dwa punkty i znajdujesz przecięcia z osiami", godziny: 1.5 },
      { id: "geometria-rownolegle", tytul: "Proste równoległe i punkt wspólny", opis: "rozpoznajesz proste równoległe, szukasz litery m i punktu wspólnego", godziny: 1.5 },
      { id: "geometria-okrag", tytul: "Równanie okręgu", opis: "odczytujesz środek i promień, piszesz równanie okręgu", godziny: 1.5 },
      { id: "geometria-symetrie", tytul: "Odbicia w lustrze: symetrie", opis: "odbijasz punkty, trójkąty i okręgi względem osi i początku układu", godziny: 1.5 },
      { id: "geometria-figury", tytul: "Trójkąty i czworokąty w układzie", opis: "liczysz pola i obwody, sprawdzasz rodzaj trójkąta, rozwiązujesz zadania o kwadracie", godziny: 1.5 },
      { id: "geometria-prostopadle", tytul: "Dla ambitnych: proste prostopadłe", opis: "temat dodatkowy, od 2025 roku poza maturą podstawową", godziny: 1 },
    ],
  },
  { numer: 10, slug: "stereometria", tytul: "Stereometria", opis: "Graniastosłupy, ostrosłupy, walec, stożek i kula: pola, objętości i kąty.", godziny: 12,
    planowane: [
      { id: "stereometria-proste-katy", tytul: "Proste, płaszczyzny i kąty w przestrzeni", opis: "rozpoznajesz proste skośne, wskazujesz kąt prostej z płaszczyzną i kąt dwuścienny, liczysz kąt w trójkącie prostokątnym", godziny: 1.5 },
      { id: "stereometria-graniastoslupy", tytul: "Graniastosłupy: pole i objętość", opis: "liczysz pole podstawy, pole powierzchni i objętość graniastosłupa, przekątne prostopadłościanu i sześcianu", godziny: 2 },
      { id: "stereometria-katy-graniastoslupy", tytul: "Kąty w graniastosłupach", opis: "wskazujesz i liczysz kąt przekątnej z podstawą i ze ścianą, wyznaczasz wymiary bryły z kąta", godziny: 1.5 },
      { id: "stereometria-ostroslupy", tytul: "Ostrosłupy: pole i objętość", opis: "znajdujesz trzy trójkąty prostokątne w ostrosłupie prawidłowym, liczysz jego pole powierzchni i objętość", godziny: 2 },
      { id: "stereometria-katy-ostroslupy", tytul: "Kąty w ostrosłupach", opis: "liczysz kąt nachylenia krawędzi bocznej i ściany bocznej do podstawy, a z kąta – wymiary i objętość", godziny: 1.5 },
      { id: "stereometria-bryly-obrotowe", tytul: "Bryły obrotowe", opis: "liczysz objętość i pole walca, stożka i kuli, kąty w stożku i bryły powstałe z obrotu figury", godziny: 1.5 },
      { id: "stereometria-bryly-podobne", tytul: "Bryły podobne", opis: "stosujesz skalę podobieństwa: pola rosną k² razy, a objętości k³ razy", godziny: 1 },
    ],
  },
  { numer: 11, slug: "kombinatoryka", tytul: "Kombinatoryka", opis: "Reguła mnożenia i dodawania, zliczanie możliwości.", godziny: 5,
    planowane: [
      { id: "kombinatoryka-wypisywanie", tytul: "Wypisywanie i drzewko możliwości", opis: "wypisujesz wszystkie możliwości po kolei, w tabelce i na drzewku", godziny: 1 },
      { id: "kombinatoryka-regula-mnozenia", tytul: "Reguła mnożenia", opis: "rysujesz kratki i mnożysz: kody, szyfry, zestawy", godziny: 1 },
      { id: "kombinatoryka-liczby-z-cyfr", tytul: "Ile jest takich liczb?", opis: "liczysz liczby parzyste, podzielne przez 5, z podanych cyfr; uważasz na zero z przodu", godziny: 1 },
      { id: "kombinatoryka-regula-dodawania", tytul: "Reguła dodawania i przypadki", opis: "dzielisz zadanie na przypadki, dodajesz je albo odejmujesz od wszystkich", godziny: 1 },
      { id: "kombinatoryka-kolejki-pary", tytul: "Kolejki, pary i drużyny", opis: "ustawiasz osoby w kolejce, liczysz pary i mecze każdy z każdym", godziny: 1 },
    ],
  },
  { numer: 12, slug: "prawdopodobienstwo-statystyka", tytul: "Rachunek prawdopodobieństwa i statystyka", opis: "Prawdopodobieństwo klasyczne, średnia arytmetyczna i ważona, mediana, dominanta, dane z diagramu.", godziny: 8,
    planowane: [
      { id: "prawdopodobienstwo-klasyczne", tytul: "Prawdopodobieństwo: jedno losowanie", opis: "dzielisz pasujące wyniki przez wszystkie: kule, losy, kostka, liczby", godziny: 1 },
      { id: "prawdopodobienstwo-dwa-losowania", tytul: "Dwa rzuty i dwa losowania", opis: "robisz tabelkę dwóch rzutów kostką, losujesz ze zwracaniem i bez", godziny: 1.5 },
      { id: "prawdopodobienstwo-kratki-przypadki", tytul: "Trudniejsze losowania: kratki, pary i tabele", opis: "liczysz szansę kratkami, losujesz dwie rzeczy naraz, używasz sztuczki „1 minus”", godziny: 1.5 },
      { id: "prawdopodobienstwo-srednia", tytul: "Średnia: arytmetyczna i ważona", opis: "liczysz średnią, szukasz brakującej liczby, liczysz oceny z wagami", godziny: 1.5 },
      { id: "prawdopodobienstwo-mediana-dominanta", tytul: "Mediana i dominanta", opis: "ustawiasz liczby rosnąco i znajdujesz środek, wskazujesz najczęstszą liczbę", godziny: 1 },
      { id: "prawdopodobienstwo-diagramy", tytul: "Dane z tabeli i z diagramu", opis: "z diagramu słupkowego odczytujesz średnią, medianę, dominantę i procenty", godziny: 1.5 },
    ],
  },
  { numer: 13, slug: "optymalizacja", tytul: "Optymalizacja", opis: "Największa i najmniejsza wartość w zadaniach opisanych funkcją kwadratową.", godziny: 5.5,
    planowane: [
      { id: "optymalizacja-szczyt", tytul: "Szczyt i dołek paraboli: kiedy jest najlepiej?", opis: "znajdujesz najlepszą wartość ze wzoru: szczyt albo dołek paraboli", godziny: 1 },
      { id: "optymalizacja-ogrodzenia", tytul: "Ogrodzenia: największe pole z jednej siatki", opis: "układasz równanie z siatką i znajdujesz największe pole", godziny: 1.5 },
      { id: "optymalizacja-zysk", tytul: "Cena, przychód i zysk: ile brać, żeby zarobić najwięcej?", opis: "zapisujesz cenę i liczbę klientów po zmianach, liczysz największy przychód i zysk", godziny: 1.5 },
      { id: "optymalizacja-figury-bryly", tytul: "Figury i bryły: wzór, dziedzina i najlepszy wymiar", opis: "układasz wzór na pole albo objętość, podajesz dziedzinę i najlepszy wymiar", godziny: 1.5 },
    ],
  },
];

export type Etap = "A" | "B" | "C";

/** Etapy ścieżki maturalnej (plan v2): najpierw najłatwiejsze typy zadań. */
export const etapy: Record<Etap, { tytul: string; opis: string }> = {
  A: { tytul: "Etap A: łatwe punkty", opis: "Szablonowe zadania zamknięte. Po tym etapie masz już próg zdania." },
  B: { tytul: "Etap B: zadania średnie", opis: "Zadania wymagające rysunku lub kilku kroków. Dokładają punkty do celu 50%." },
  C: { tytul: "Etap C: pierwszy krok", opis: "Trudniejsze zadania otwarte, w których uczymy się zdobyć punkt za dobry początek." },
};

/** Krok ścieżki maturalnej: typy zadań uczone razem. Lekcje pochodzą z modułów pełnego kursu. */
export type KrokSciezki = {
  numer: number;
  tytul: string;
  opis: string;
  godziny: number;
  etap?: Etap;
  /** oczekiwane punkty na maturze z tego kroku */
  punkty?: number;
  /** slugi modułów pełnego kursu, z których pochodzi materiał */
  dzialy: string[];
  /** id lekcji, które należą do tego kroku */
  lekcje: string[];
};

export const sciezka: KrokSciezki[] = [
  { numer: 0, tytul: "Diagnoza i narzędzia", opis: "Test startowy, karta wzorów CKE, kalkulator i jak rozwiązywać zadania zamknięte.", godziny: 3, dzialy: [], lekcje: ["matura-diagnoza"] },
  { numer: 1, tytul: "Liczby", opis: "Potęgi i pierwiastki, logarytmy, wartość bezwzględna, przedziały, nierówność liniowa i procenty.", godziny: 10, etap: "A", punkty: 3, dzialy: ["liczby", "rownania-nierownosci"], lekcje: ["matura-zbiory-dzialania", "matura-potegi-pierwiastki", "matura-logarytmy", "matura-przedzialy", "matura-wartosc-bezwzgledna", "matura-procenty"] },
  { numer: 2, tytul: "Statystyka, kombinatoryka, prawdopodobieństwo", opis: "Średnia, mediana, dominanta, zliczanie możliwości i prawdopodobieństwo klasyczne.", godziny: 8, etap: "A", punkty: 4, dzialy: ["prawdopodobienstwo-statystyka", "kombinatoryka"], lekcje: ["matura-statystyka", "matura-kombinatoryka", "matura-prawdopodobienstwo"] },
  { numer: 3, tytul: "Odczyt z wykresu", opis: "Dziedzina, zbiór wartości, miejsca zerowe i monotoniczność odczytane z wykresu funkcji.", godziny: 7, etap: "A", punkty: 3, dzialy: ["funkcje"], lekcje: ["matura-odczyt-z-wykresu", "matura-funkcja-przedzialami"] },
  { numer: 4, tytul: "Ciągi: wzór ogólny i geometryczny", opis: "Wyraz ciągu ze wzoru ogólnego i ciąg geometryczny ze wzorów z karty.", godziny: 5, etap: "A", punkty: 2, dzialy: ["ciagi"], lekcje: ["matura-ciag-wzor-ogolny", "matura-ciag-geometryczny"] },
  { numer: 5, tytul: "Punkty i proste w układzie, kąty w okręgu", opis: "Środek i długość odcinka, okrąg, proste równoległe, kąt środkowy i wpisany.", godziny: 8, etap: "A", punkty: 3, dzialy: ["geometria-analityczna", "planimetria"], lekcje: ["matura-punkty-odcinki-okrag", "matura-proste", "matura-katy-w-okregu"] },
  { numer: 6, tytul: "Algebra krok po kroku", opis: "Wzory skróconego mnożenia, wyrażenia wymierne, równania wielomianowe, nierówność kwadratowa i układy równań.", godziny: 12, etap: "B", punkty: 3, dzialy: ["wyrazenia-algebraiczne", "rownania-nierownosci", "uklady-rownan"], lekcje: ["matura-wzory-skroconego-mnozenia", "matura-wyrazenia-wymierne", "matura-rozklad-na-czynniki", "matura-rownania", "matura-nierownosc-kwadratowa", "matura-uklady-rownan"] },
  { numer: 7, tytul: "Funkcja liniowa, kwadratowa i wykładnicza", opis: "Miejsce zerowe i wzór prostej, wierzchołek paraboli, oś symetrii, postacie wzoru, podwajanie i połowienie.", godziny: 10, etap: "B", punkty: 2, dzialy: ["funkcje"], lekcje: ["matura-funkcja-liniowa", "matura-funkcja-kwadratowa", "matura-funkcja-wykladnicza"] },
  { numer: 8, tytul: "Ciąg arytmetyczny", opis: "n-ty wyraz i suma ze wzorów z karty.", godziny: 3, etap: "B", punkty: 1, dzialy: ["ciagi"], lekcje: ["matura-ciag-arytmetyczny"] },
  { numer: 9, tytul: "Trygonometria i planimetria", opis: "sin, cos i tg w trójkącie prostokątnym, Pitagoras, pola figur i podobieństwo.", godziny: 12, etap: "B", punkty: 3, dzialy: ["trygonometria", "planimetria"], lekcje: ["matura-planimetria-trojkaty", "matura-trygonometria-trojkat", "matura-trygonometria-wzory", "matura-trygonometria-pole-cosinusy", "matura-planimetria-czworokaty", "matura-planimetria-podobienstwo"] },
  { numer: 10, tytul: "Bryły", opis: "Graniastosłupy, ostrosłupy, walec, stożek i kula: pola, objętości i kąty.", godziny: 8, etap: "B", punkty: 2, dzialy: ["stereometria"], lekcje: ["matura-graniastoslupy", "matura-ostroslupy", "matura-bryly-obrotowe"] },
  { numer: 11, tytul: "Optymalizacja i dowód: pierwszy krok", opis: "Jak zacząć zadanie optymalizacyjne i dowód, żeby zdobyć punkt za start.", godziny: 4, etap: "C", punkty: 1.5, dzialy: ["optymalizacja", "wyrazenia-algebraiczne", "liczby"], lekcje: ["matura-dowod-podzielnosci", "matura-optymalizacja"] },
  { numer: 12, tytul: "Arkusze i strategia", opis: "Jak rozwiązać cały arkusz i nie stracić punktów, a potem trzy pełne arkusze na czas z analizą błędów.", godziny: 14, dzialy: [], lekcje: ["matura-strategia", "matura-arkusz-1", "matura-arkusz-2", "matura-arkusz-3"] },
];

/** Ile elementów lekcji trafia do powtórek i liczy się do opanowania: pytania quizów, zadania i zadania sprawdzianu. */
export function liczbaElementowLekcji(l: Lekcja) {
  return l.sections.reduce((n, s) => n + (s.quiz?.length ?? 0), 0) + l.exercises.length + (l.bank?.length ?? 0);
}

/** Lekcje do znaczków opanowania: id i liczba elementów. */
export const doOpanowania = (ls: Lekcja[]) => ls.map((l) => ({ id: l.id, ile: liczbaElementowLekcji(l) }));

/** Lekcje do paska postępu całego materiału: pytania quizów, zadania i jeden zestaw sprawdzianu z każdej lekcji. */
const doPostepu = (ls: Lekcja[]) =>
  ls.map((l) => ({
    id: l.id,
    q: l.sections.reduce((n, s) => n + (s.quiz?.length ?? 0), 0),
    z: l.exercises.length,
    b: Math.min(l.bank?.length ?? 0, l.bankDraw ?? 5),
  }));
export const materialSciezki = () => doPostepu(lekcjeSciezki());
export const materialModulow = () => doPostepu(moduly.flatMap(lekcjeModulu));

/** Pełne lekcje działu (lekcje ścieżki maturalnej mają własne adresy pod /matura). */
export function lekcjeModulu(m: Modul) {
  return wszystkieLekcje.filter((l) => l.module.number === m.numer && !l.sciezka);
}

/** Lekcje ścieżki maturalnej w kolejności kroków. */
export function lekcjeSciezki() {
  const ids = sciezka.flatMap((k) => k.lekcje);
  return wszystkieLekcje.filter((l) => l.sciezka).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export function znajdzLekcjeSciezki(slug: string) {
  return wszystkieLekcje.find((l) => l.sciezka && slugLekcji(l) === slug);
}

/** Krok ścieżki, do którego należy lekcja. */
export function krokLekcji(id: string) {
  return sciezka.find((k) => k.lekcje.includes(id));
}

export function znajdzModul(slug: string) {
  return moduly.find((m) => m.slug === slug);
}

export function znajdzLekcje(modulSlug: string, lekcjaSlug: string) {
  const modul = znajdzModul(modulSlug);
  const lekcja = modul && lekcjeModulu(modul).find((l) => slugLekcji(l) === lekcjaSlug);
  return modul && lekcja ? { modul, lekcja } : undefined;
}

export function lekcjaPoId(id: string) {
  const lekcja = wszystkieLekcje.find((l) => l.id === id);
  const modul = lekcja && moduly.find((m) => m.numer === lekcja.module.number);
  if (!lekcja || !modul) return undefined;
  const href = lekcja.sciezka ? `/matura/${slugLekcji(lekcja)}` : `/moduly/${modul.slug}/${slugLekcji(lekcja)}`;
  return { lekcja, modul, href };
}
