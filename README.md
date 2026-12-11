# Matura z matematyki 2027 – kurs (poziom podstawowy)

Interaktywny kurs przygotowujący do matury podstawowej z matematyki (cel: ok. 50%).
Zbudowany w Next.js (App Router, TypeScript, Tailwind CSS), wzory renderowane przez KaTeX.

## Uruchomienie

```bash
npm install
npm run dev
```

Strona będzie pod adresem http://localhost:3000.

## Struktura

- `src/lib/kurs.ts` – moduły 0–10 i treść lekcji (na razie przykładowa). Tu dodajesz nowe lekcje.
- `src/app/page.tsx` – strona główna.
- `src/app/moduly/` – lista modułów, strona modułu i strona lekcji.
- `src/components/ZadanieABCD.tsx` – zadanie zamknięte z natychmiastową informacją zwrotną.
- `src/components/Math.tsx` – wzory LaTeX (`$...$` w tekście lub osobny blok).

## Jak dodać lekcję

W `src/lib/kurs.ts` dopisz obiekt do tablicy `lekcje` wybranego modułu. Lekcja składa się z bloków:
`naglowek`, `tekst`, `wzor`, `przyklad` i `zadanie` (ABCD). Wzory w tekście zapisuj jako `$a^2 + b^2$`.
