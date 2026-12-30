<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Markery miejsc: jak odczytać adres od Toma

Admin kopiuje ze strony adres miejsca, które chce zmienić, np.:

```
[S3.Q2.T3] rownania-nierownosci-delta#q:znak → options[1]
Tekst: „B $\\Delta > 0$”
https://matura-kurs.vercel.app/moduly/rownania-nierownosci/delta
```

- Przed `#` jest pole `id` lekcji (`grep '"id": "<id>"' src/content/lekcje/*.json`; nazwa pliku bywa inna).
- Po `#` rodzaj i `id` elementu: `s` = `sections[]`, `q` = pytanie w `sections[].quiz[]`, `p` = `examples[]`, `z` = `exercises[]`,
  `b` = `bank[]`, `f` = wzór z `formulas`, `t` = fiszka w `src/content/fiszki.ts`. Bez `#`: pole samej lekcji.
- Po `→` pole tego elementu. `solution[i].work`, `guided[i].question`, `options[i]` itd. są jak w JSON-ie (indeksy od 0);
  `widget:<nazwa>` = komponent z `src/components/widzety/index.tsx`; `final[i]` to część wyniku końcowego:
  liczba w `final` wskazuje `guided[]`, a bez pola `final` jest to ostatni etap `guided`.
- Odpowiedzi do wyboru są na stronie w losowej kolejności, więc litera w tekście markera (`„B …”`) jest przypadkowa.
  Liczy się pole: `options[1]` to zawsze druga odpowiedź w JSON-ie, a `options.B` odpowiedź z kluczem `B`.
- Brak pola albo `strona` = tekst z kodu (`src/app`, `src/components`), szukaj po treści i adresie URL.
- Kod w nawiasie (`T` = tekst, `R` = rysunek) to tylko numer z ekranu i zmienia się po edycji strony. Sam kod bez adresu:
  `S3` = trzecia sekcja, `Z5` = piąte zadanie, `S3.Q2` = drugie pytanie quizu tej sekcji, `L` = lekcja poza sekcjami (tytuł, cele, plan).

Nowe elementy lekcji w komponentach powinny dostać `data-m` (id elementu) i `data-pole` (pole w JSON-ie), patrz `src/lib/markery.ts`.
