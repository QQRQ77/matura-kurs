# Reguły tworzenia lekcji kursu

Wzorzec: lekcja „Bryły obrotowe” (`src/content/lekcje/bryly-obrotowe.json`, /moduly/stereometria/bryly-obrotowe).
Pełna wersja z komentarzami: https://claude.ai/artifact/WvUtrZwz5r2ffXEk6wWhYS. Schemat pól: FORMAT.md.

## 1. Zasady ogólne
- Język polski, **prosty jak dla dziecka**, w 2. osobie, i rysunek wszędzie, gdzie się da: patrz punkt 1a. Poziom: matura podstawowa (formuła 2023), tylko to, co daje punkty.
- Od prostego do trudnego: intuicja i rysunek → wzór → przykład → zadanie typu CKE.
- Każdy wzór ma słowne wyjaśnienie (np. objętość walca = pole podstawy × wysokość).
- Każdy krok rozwiązania ma zdanie „co robimy i dlaczego”, potem rachunek.
- Oznaczenia jak na karcie wzorów CKE. Kolory rysunków: r czerwony, h niebieski, l zielony, kąty fioletowe.
- Prawa autorskie: nie kopiujemy treści zadań CKE ani wydawnictw. Własne zadania wzorowane na typie CKE,
  zmienione dane i treść, `note`: „Wzorowane na: matura maj 2023, zad. 30. Dane i treść zmienione.” Rysunki własne (SVG).

## 1a. Prosty język i rysunki (reguła Toma 22.12, dla każdej nowej i poprawianej lekcji)
Wzorzec stylu: „Proste, płaszczyzny i kąty w przestrzeni” (`proste-katy.json`), w ścieżce `matura-graniastoslupy.json`.

**Język**
- Pisz tak, jakbyś tłumaczył dziecku. Krótkie zdania (zwykle do 12 słów), jedna myśl w zdaniu, zwracaj się do ucznia na „Ty”.
- Najpierw obraz z życia (pudełko, pizza, cień patyka, namiot), dopiero potem nazwa: „Cień nazywa się **rzutem**”.
- Trudne słowo z matury zostaje, bo uczeń zobaczy je w arkuszu, ale przy pierwszym użyciu jest wyjaśnione zwykłymi słowami.
- Bez zbędnych terminów: „wyciągamy przed nawias” zamiast „wyłączamy wspólny czynnik”, „zbieramy podobne kawałki” zamiast „redukujemy wyrazy podobne”.
- Najpierw przykład na liczbach, potem wzór z literami. Przy wzorze jedno zdanie: co z czym zrobić.
- To samo dotyczy tabel, ramek „Zapamiętaj”, wyjaśnień w quizie, kroków rozwiązań, banku i `goals`/`examContext`.
- Prompty AI kończą się prośbą: „Tłumacz mi bardzo prosto, jak dziecku: krótkie zdania, przykłady z życia, bez trudnych słów.”
- Prosto nie znaczy niedokładnie: założenia i wyjątki zostają, tylko powiedziane zwykłymi słowami.

**Rysunki w tekście**
- Oprócz rysunku na górze części: w każdej części **co najmniej jeden rysunek w tekście**, zwykle 2–4, tuż pod zdaniem, które tłumaczy.
- Rachunek z kilku kroków pokazuj jako rysunek „krok pod krokiem” ze strzałkami, a nie jako długi akapit wzorów.
- „Najczęstsze błędy” i pułapki: 2 pary rysunków, czerwony „źle” i zielony „dobrze”, każdy z krótkim powodem.
- Jeden rysunek = jedna myśl, mało słów, duże napisy (czytelne na telefonie), kolory z punktu 1. Każdy ma `alt` i krótki podpis.
- Rysunki robi się gotową biblioteką: folder projektu `kurs/lekcje/generatory/prosty/` (`rys.py` osie, kroki, źle/dobrze, paski, pola; `bry.py` bryły; `p.py` wstawia je do lekcji; `slownik.py` upraszcza powtarzalne zdania w zadaniach). Zapis w JSON: FORMAT.md, „Rysunki w tekście”.

## 2. Budowa lekcji (kolejność na stronie)
1. Nagłówek: tytuł, dział, czas, `goals`, `examContext`, `ckeRequirements`.
2. Plan lekcji (automatyczny).
3. 4–6 części teorii („Część N z M”), jedna myśl na część, 5–10 min czytania.
4. Część „Najczęstsze błędy” (4–6 pułapek, zły i dobry zapis).
5. 6–8 przykładów rozwiązanych.
6. 15–20 zadań: zamknięte i liczbowe, na końcu 2–3 otwarte z rozwiązaniem prowadzonym.
7. Koniec lekcji: przycisk do sprawdzianu z tej lekcji (i link do sprawdzianu działu).

## 3. Część teorii
Kolejność: rysunek (`figures`), tekst, tabela wzorów „Co liczymy | Wzór | Jak to rozumieć” (z informacją, co jest na karcie CKE),
widget (`widget`) gdy ruch tłumaczy lepiej, `aiPrompts` (2–3: wyjaśnij inaczej, przykłady, ćwiczenia po jednym; wspólny wstęp tutora),
`quiz` (3–5 pytań ABCD na zrozumienie; błędne odpowiedzi = typowe pomyłki, każda z wyjaśnieniem).
**Rysunek w pytaniu quizu** (`sketch`, życzenie Toma 24.12): jeśli do rozwiązania trzeba coś zobaczyć (bryła, figura, kąt, przedział na osi), pytanie ma rysunek
widoczny od razu. Rysunek pokazuje dane i „?”, ale nie zdradza odpowiedzi. Pytanie wraca w powtórkach bez lekcji obok, więc musi być zrozumiałe samo.
**Ramka „Ważne! Zapamiętaj” (`remember`, życzenie Toma 22.12)** w każdej części teorii i w każdym typie zadania ścieżki maturalnej, jeśli jest co zapamiętać:
- `brak-na-karcie`: tego nie ma na karcie wzorów CKE (np. kolejność działań, procenty, przekątna kwadratu, $\log_a 1=0$). Sprawdź w karcie, nie z pamięci.
- `rozumienie`: wzór jest na karcie, ale trzeba wiedzieć, co znaczy litera albo kiedy wzór działa (np. $H$ to wysokość bryły, nie ściany).
- 1–2 krótkie punkty na część. Gdy wyróżnione jest wszystko, nic nie jest wyróżnione. Bez ramki w ciekawostkach i „Najczęstszych błędach”.

Jedna część na lekcję z ciekawostkami z życia (oznaczona jako dodatek).

## 4. Przykłady i zadania
- Każdy przykład i zadanie: kroki `{explain, work}`, `sketch` („Pokaż rysunek”), `formulas` (klucze z katalogu lekcji, „Pokaż wzory”).
  Przycisk „Wartości sin, cos, tg” pojawia się sam przy trygonometrii.
- Typy: `closed` (ABCD), `numeric` (przecinek, ułamek a/b; π lub jednostka w `suffix`), `extended` (prowadzone + samoocena CKE).
- Kolejność odpowiedzi na stronie jest losowa. W wyjaśnieniu nie pisz litery ani miejsca odpowiedzi („odpowiedź D”, „pierwszy zapis”), tylko jej treść.
- Najpierw wynik, potem kroki (Tom, 24.12): uczeń liczy na kartce i podaje sam wynik końcowy (`final`, zob. FORMAT.md).
  Dobry wynik: całe rozwiązanie z punktacją przy krokach (`scoring[].step`). Zły: przycisk „Rozwiąż krok po kroku”.
- Każde zadanie otwarte ma `guided[]`: kroki sprawdzane po kolei
  (`choice` rysunek/równanie, potem `numeric` z `tolerance` przy przybliżeniach), „Nie wiem, pokaż ten krok” po błędzie,
  pełne rozwiązanie i samoocena dopiero na końcu. Nigdy „pokaż rozwiązanie” od razu (wyjątek: dowody, `final: []`).

## 5. Sprawdzian modułu
`bank[]` ok. 30 własnych zadań extended z `guided`, krokami, `sketch`, `formulas` i `note`; `bankDraw: 5`.
Typy zadań z arkuszy CKE 2002–2026, przewaga łatwych i średnich, „ładne” wyniki, test automatyczny poprawnych odpowiedzi.
Strona /moduly/<dział>/<lekcja>/sprawdzian losuje tylko z banku tej lekcji, a /moduly/<dział>/sprawdzian ze wszystkich lekcji działu; wynik z progami 70% i 40%.

## 6. Miejsce w kursie i plik
- JSON w `src/content/lekcje/`, `schemaVersion: 1`, rejestracja w `src/content/lekcje/index.ts`.
- `module.number` = numer działu podstawy (1–13), `id` z prefiksem sluga działu (np. `stereometria-bryly-obrotowe`).
- Id lekcji dopisane do `lekcje` w kroku 0–12 ścieżki (`sciezka` w `src/lib/kurs.ts`).
- Rysunki w `public/rysunki/<temat>/`. Kopia JSON i FORMAT.md w folderze projektu `kurs/lekcje/`.

## 7. Lista kontrolna przed publikacją
- [ ] Każda część: rysunek/widget, wzory ze słownym wyjaśnieniem, 2–3 prompty AI, quiz 3–5 pytań (z rysunkiem, gdy trzeba coś zobaczyć).
- [ ] Prosty język (punkt 1a): krótkie zdania, obraz z życia przed nazwą, trudne słowa wyjaśnione, także w zadaniach i quizie.
- [ ] Co najmniej jeden rysunek w tekście każdej części (poza rysunkiem na górze) i pary źle/dobrze w pułapkach.
- [ ] Ramka „Zapamiętaj” (`remember`) tam, gdzie trzeba coś umieć na pamięć lub dobrze rozumieć wzór; sprawdzone z kartą CKE.
- [ ] Jest „Najczęstsze błędy” i część z ciekawostkami.
- [ ] Każdy przykład i zadanie ma `{explain, work}`, `sketch`, `formulas`.
- [ ] Każde zadanie otwarte ma `guided[]`, kryteria CKE ze `step` i `final`, gdy ma kilka wyników; pytanie o wynik niczego nie podpowiada.
- [ ] Bank ok. 30 własnych zadań z `note`; nic nie przepisane z arkusza.
- [ ] Wyniki przeliczone; test poprawnych odpowiedzi przechodzi dla każdego `guided`.
- [ ] `npm run build` i lint bez błędów, brak błędów KaTeX i konsoli.
- [ ] Zrzuty na telefonie i komputerze obejrzane.
- [ ] Rejestracja w index.ts i kurs.ts, kopia w folderze projektu.
- [ ] Po pushu sprawdzona wersja na matura-kurs.vercel.app.

## 8. Lekcje ścieżki maturalnej (decyzja Toma 13.12)
- Osobne od pełnych lekcji działów: uczą tylko rozwiązywania typowych zadań maturalnych, zoptymalizowane pod punkty.
- `sciezka: true`, id `matura-<temat>`, adres /matura/<temat>, własny sprawdzian /matura/<temat>/sprawdzian.
- Sekcja = jeden typ zadania: „Jak rozpoznać”, „Przepis” (ponumerowane kroki), rysunki w tekście (punkt 1a), prompty AI, quiz. Bez ciekawostek i teorii od podstaw.
- Odnośniki do teorii: `fullLessons[]` w lekcji i `fullLesson {id, anchor, label}` w każdej sekcji.
- Przykłady, zadania (z `guided` w otwartych) i bank 30 zadań jak w pełnych lekcjach. Wzorzec: `matura-potegi-pierwiastki.json`.
