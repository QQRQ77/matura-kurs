# Format lekcji (JSON, schemaVersion 1)

Każda lekcja to jeden plik `kurs/lekcje/<id>.json`. Teksty są w Markdownie z LaTeX-em: `$...$` w linii, `$$...$$` w bloku (KaTeX). Funkcja tangens zapisana jako `\operatorname{tg}`.

- `id`, `title`, `module {number, title}`, `estimatedMinutes`
- `ckeRequirements[]` – wymagania z podstawy programowej (tekst)
- `examContext` – jak temat wypada na maturze
- `goals[]` – czego uczeń się nauczy
- `sections[]` – `{id, title, body?, table? {headers[], rows[][]}, list?[]}`
- `examples[]` – `{id, title, problem, steps[], answer}` (rozwiązania krok po kroku, najlepiej rozwijane)
- `exercises[]` – trzy typy:
  - `closed`: `options {A,B,C,D}`, `answer` (litera), `explanation`
  - `numeric`: `answer` (liczba, akceptuj przecinek i kropkę), `answerLatex`, `explanation`
  - `extended`: zadanie otwarte rozszerzonej odpowiedzi; `solution[]` (kroki), `answer`, `scoring[]` `{points, criterion}` jak w zasadach oceniania CKE. Uczeń sam ocenia się po odsłonięciu rozwiązania.
  - wspólne pola: `id`, `points`, `difficulty` (1 łatwe – 3 trudne), `problem`, opcjonalnie `note`
