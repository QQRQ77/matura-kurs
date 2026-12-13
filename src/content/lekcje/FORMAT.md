# Format lekcji (JSON, schemaVersion 1)

Każda lekcja to jeden plik `kurs/lekcje/<id>.json`. Teksty są w Markdownie z LaTeX-em: `$...$` w linii, `$$...$$` w bloku (KaTeX). Funkcja tangens zapisana jako `\operatorname{tg}`.

- `id`, `title`, `module {number, title}`, `estimatedMinutes`
- `ckeRequirements[]` – wymagania z podstawy programowej (tekst)
- `examContext` – jak temat wypada na maturze
- `goals[]` – czego uczeń się nauczy
- `sections[]` – `{id, title, body?, table? {headers[], rows[][]}, list?[], figures?[]}`
  - `figures[]` – rysunki pod treścią sekcji: `{src, alt, caption?}`; `src` to ścieżka na stronie, np. `/rysunki/bryly/obrot.svg` (pliki SVG w `public/rysunki/<temat>/`), `alt` to opis rysunku dla czytników ekranu, `caption` to podpis (Markdown z LaTeX-em)
  - `figuresPlacement` – `"top"` wstawia rysunki nad tytułem sekcji (tytuł trafia wtedy tuż nad tabelę i tekst); domyślnie są na końcu sekcji
  - `widget` – nazwa interaktywnego elementu wstawianego pod sekcją; dostępne: `bryla-obrotowa` (animacja powstawania bryły obrotowej z wyborem figury i osi), `bryly-ciekawostki` (ta sama animacja dla brył spoza matury: torus, rura, stożek ścięty, paraboloida, elipsoida)
- `examples[]` – `{id, title, problem, steps[], answer}` (rozwiązania krok po kroku, najlepiej rozwijane)
  - krok (`steps[]`, a także `solution[]` w zadaniach otwartych) to obiekt `{explain, work}`: `explain` mówi zwykłymi słowami, co i dlaczego robimy w tym kroku, a `work` to sam rachunek. Dla zgodności wstecz dopuszczalny jest też sam tekst (string), ale każdy krok powinien mieć wyjaśnienie
- `exercises[]` – trzy typy:
  - `closed`: `options {A,B,C,D}`, `answer` (litera), `explanation`
  - `numeric`: `answer` (liczba, akceptuj przecinek i kropkę), `answerLatex`, `explanation`
  - `extended`: zadanie otwarte rozszerzonej odpowiedzi; `solution[]` (kroki), `answer`, `scoring[]` `{points, criterion}` jak w zasadach oceniania CKE. Uczeń sam ocenia się po odsłonięciu rozwiązania.
  - wspólne pola: `id`, `points`, `difficulty` (1 łatwe – 3 trudne), `problem`, opcjonalnie `note`
- `sketch` (w przykładzie i zadaniu, opcjonalnie) – rysunek pomocniczy pod przyciskiem „Pokaż rysunek”: `{alt, panels[], arrows?}`. Panel: `{type, r?, h?, labels?, caption?}`, gdzie `type` to `walec`, `stozek`, `kula`, `trojkat` (połowa przekroju stożka), `przekroj-stozka`, `przekroj-walca`, `prostokat-os` lub `trojkat-os` (figura z osią obrotu). `r` i `h` to liczby ustalające proporcje, a `labels` to podpisy `{r, h, l, d, alpha, beta}`, np. `"r = 3"` albo `"h = ?"`. `arrows: true` rysuje strzałki między panelami
- `quiz` (w sekcji, opcjonalnie) – krótki quiz pod sekcją, sprawdzający zrozumienie tej części teorii: lista `{id, question, options[], answer, explanation}`, gdzie `options` to 2–4 odpowiedzi, `answer` to numer poprawnej liczony od 0, a `explanation` mówi, dlaczego tak jest (i skąd biorą się typowe błędne odpowiedzi). Spis treści lekcji i numeracja „Część N z M” tworzą się same z listy sekcji
- `formulas` (na poziomie lekcji, opcjonalnie) – katalog wzorów lekcji: obiekt `{klucz: {name, tex, note?}}`, gdzie `tex` to sam wzór w LaTeX-u (bez dolarów), a `note` to krótkie wyjaśnienie słowami. Przykład i zadanie mają pole `formulas[]` z kluczami z tego katalogu; pokazuje się wtedy przycisk „Pokaż wzory” z tymi wzorami, żeby uczeń nie przewijał strony do tabeli. Nieznany klucz przerywa budowanie strony
- `guided` (w zadaniu `extended`, opcjonalnie, zalecane) – rozwiązanie prowadzone: uczeń rozwiązuje zadanie na kartce, wpisuje wyniki kolejnych kroków i dopiero na końcu widzi całe rozwiązanie. Lista etapów `{kind, question, explain, step?}`: `kind: "choice"` z `options[]` (`{text}` albo `{sketch}`, np. „wybierz prawidłowy rysunek”) i `answer` (indeks od 0) albo `kind: "numeric"` z `answer` (liczba; przecinek, kropka i ułamek a/b są akceptowane) oraz opcjonalnymi `prefix`/`suffix` w LaTeX-u (np. `"$h=$"`, `"$\\pi$"`). `step` to numer kroku z `solution` (od 0), który pokazuje się po „Nie wiem, pokaż ten krok”
- `bank` (na poziomie lekcji, opcjonalnie) – baza zadań do sprawdzianu modułu pod adresem `/moduly/<modul>/sprawdzian`: lista zadań typu `extended` z `guided` (każdy etap to krok rozwiązania), `note` z informacją o źródle („Wzorowane na: matura maj 2011, zad. 21. Dane i treść zmienione.”); zadania układamy sami według typu zadania CKE, ze zmienionymi liczbami i treścią, nie przepisujemy treści arkuszy i zwykle `formulas`. `bankDraw` to liczba losowanych zadań (domyślnie 5). W etapie `numeric` można podać `tolerance`, gdy wynik jest przybliżony
- `aiPrompts` (w sekcji, opcjonalnie) – pole „Chcesz wiedzieć więcej? Zapytaj AI” pod teorią sekcji: lista `{label, prompt}`. `label` to krótki opis (np. „Przećwicz ze mną Pitagorasa w stożku”), a `prompt` to pełna treść do skopiowania: rola korepetytora, poziom (matura podstawowa), temat sekcji i prośba o tłumaczenie krok po kroku albo zadania podawane po jednym z czekaniem na odpowiedź ucznia
