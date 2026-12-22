# Reguły tworzenia lekcji kursu

Wzorzec: lekcja „Bryły obrotowe” (`src/content/lekcje/bryly-obrotowe.json`, /moduly/stereometria/bryly-obrotowe).
Pełna wersja z komentarzami: https://claude.ai/artifact/WvUtrZwz5r2ffXEk6wWhYS. Schemat pól: FORMAT.md.

## 1. Zasady ogólne
- Język polski, prosty, w 2. osobie. Poziom: matura podstawowa (formuła 2023), tylko to, co daje punkty.
- Od prostego do trudnego: intuicja i rysunek → wzór → przykład → zadanie typu CKE.
- Każdy wzór ma słowne wyjaśnienie (np. objętość walca = pole podstawy × wysokość).
- Każdy krok rozwiązania ma zdanie „co robimy i dlaczego”, potem rachunek.
- Oznaczenia jak na karcie wzorów CKE. Kolory rysunków: r czerwony, h niebieski, l zielony, kąty fioletowe.
- Prawa autorskie: nie kopiujemy treści zadań CKE ani wydawnictw. Własne zadania wzorowane na typie CKE,
  zmienione dane i treść, `note`: „Wzorowane na: matura maj 2023, zad. 30. Dane i treść zmienione.” Rysunki własne (SVG).

## 2. Budowa lekcji (kolejność na stronie)
1. Nagłówek: tytuł, dział, czas, `goals`, `examContext`, `ckeRequirements`.
2. Plan lekcji (automatyczny).
3. 4–6 części teorii („Część N z M”), jedna myśl na część, 5–10 min czytania.
4. Część „Najczęstsze błędy” (4–6 pułapek, zły i dobry zapis).
5. 6–8 przykładów rozwiązanych.
6. 15–20 zadań: zamknięte i liczbowe, na końcu 2–3 otwarte z rozwiązaniem prowadzonym.
7. Koniec modułu: przycisk do sprawdzianu.

## 3. Część teorii
Kolejność: rysunek (`figures`), tekst, tabela wzorów „Co liczymy | Wzór | Jak to rozumieć” (z informacją, co jest na karcie CKE),
widget (`widget`) gdy ruch tłumaczy lepiej, `aiPrompts` (2–3: wyjaśnij inaczej, przykłady, ćwiczenia po jednym; wspólny wstęp tutora),
`quiz` (3–5 pytań ABCD na zrozumienie; błędne odpowiedzi = typowe pomyłki, każda z wyjaśnieniem).
**Ramka „Ważne! Zapamiętaj” (`remember`, życzenie Toma 22.12)** w każdej części teorii i w każdym typie zadania ścieżki maturalnej, jeśli jest co zapamiętać:
- `brak-na-karcie`: tego nie ma na karcie wzorów CKE (np. kolejność działań, procenty, przekątna kwadratu, $\log_a 1=0$). Sprawdź w karcie, nie z pamięci.
- `rozumienie`: wzór jest na karcie, ale trzeba wiedzieć, co znaczy litera albo kiedy wzór działa (np. $H$ to wysokość bryły, nie ściany).
- 1–2 krótkie punkty na część. Gdy wyróżnione jest wszystko, nic nie jest wyróżnione. Bez ramki w ciekawostkach i „Najczęstszych błędach”.

Jedna część na lekcję z ciekawostkami z życia (oznaczona jako dodatek).

## 4. Przykłady i zadania
- Każdy przykład i zadanie: kroki `{explain, work}`, `sketch` („Pokaż rysunek”), `formulas` (klucze z katalogu lekcji, „Pokaż wzory”).
  Przycisk „Wartości sin, cos, tg” pojawia się sam przy trygonometrii.
- Typy: `closed` (ABCD), `numeric` (przecinek, ułamek a/b; π lub jednostka w `suffix`), `extended` (prowadzone + samoocena CKE).
- Każde zadanie otwarte ma `guided[]`: najpierw kartka, kroki za przyciskiem „Sprawdź wyniki”, sprawdzane po kolei
  (`choice` rysunek/równanie, potem `numeric` z `tolerance` przy przybliżeniach), „Nie wiem, pokaż ten krok” po błędzie,
  pełne rozwiązanie i samoocena dopiero na końcu. Nigdy „pokaż rozwiązanie” od razu.

## 5. Sprawdzian modułu
`bank[]` ok. 30 własnych zadań extended z `guided`, krokami, `sketch`, `formulas` i `note`; `bankDraw: 5`.
Typy zadań z arkuszy CKE 2002–2026, przewaga łatwych i średnich, „ładne” wyniki, test automatyczny poprawnych odpowiedzi.
Strona /moduly/<dział>/sprawdzian, wynik z progami 70% i 40%.

## 6. Miejsce w kursie i plik
- JSON w `src/content/lekcje/`, `schemaVersion: 1`, rejestracja w `src/content/lekcje/index.ts`.
- `module.number` = numer działu podstawy (1–13), `id` z prefiksem sluga działu (np. `stereometria-bryly-obrotowe`).
- Id lekcji dopisane do `lekcje` w kroku 0–12 ścieżki (`sciezka` w `src/lib/kurs.ts`).
- Rysunki w `public/rysunki/<temat>/`. Kopia JSON i FORMAT.md w folderze projektu `kurs/lekcje/`.

## 7. Lista kontrolna przed publikacją
- [ ] Każda część: rysunek/widget, wzory ze słownym wyjaśnieniem, 2–3 prompty AI, quiz 3–5 pytań.
- [ ] Ramka „Zapamiętaj” (`remember`) tam, gdzie trzeba coś umieć na pamięć lub dobrze rozumieć wzór; sprawdzone z kartą CKE.
- [ ] Jest „Najczęstsze błędy” i część z ciekawostkami.
- [ ] Każdy przykład i zadanie ma `{explain, work}`, `sketch`, `formulas`.
- [ ] Każde zadanie otwarte ma `guided[]` i kryteria CKE.
- [ ] Bank ok. 30 własnych zadań z `note`; nic nie przepisane z arkusza.
- [ ] Wyniki przeliczone; test poprawnych odpowiedzi przechodzi dla każdego `guided`.
- [ ] `npm run build` i lint bez błędów, brak błędów KaTeX i konsoli.
- [ ] Zrzuty na telefonie i komputerze obejrzane.
- [ ] Rejestracja w index.ts i kurs.ts, kopia w folderze projektu.
- [ ] Po pushu sprawdzona wersja na matura-kurs.vercel.app.

## 8. Lekcje ścieżki maturalnej (decyzja Toma 13.12)
- Osobne od pełnych lekcji działów: uczą tylko rozwiązywania typowych zadań maturalnych, zoptymalizowane pod punkty.
- `sciezka: true`, id `matura-<temat>`, adres /matura/<temat>, własny sprawdzian /matura/<temat>/sprawdzian.
- Sekcja = jeden typ zadania: „Jak rozpoznać”, „Przepis” (ponumerowane kroki), rysunek, prompty AI, quiz. Bez ciekawostek i teorii od podstaw.
- Odnośniki do teorii: `fullLessons[]` w lekcji i `fullLesson {id, anchor, label}` w każdej sekcji.
- Przykłady, zadania (z `guided` w otwartych) i bank 30 zadań jak w pełnych lekcjach. Wzorzec: `matura-potegi-pierwiastki.json`.
