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

## Konta uczniów (Supabase)

Rejestracja, logowanie, wylogowanie i reset hasła działają przez [Supabase Auth](https://supabase.com/docs/guides/auth).
Bez zmiennych środowiskowych strona działa jak dawniej, tylko bez przycisku „Zaloguj się”.

1. Załóż projekt na supabase.com (region np. Frankfurt).
2. Skopiuj `.env.example` do `.env.local` i wpisz adres projektu i klucz publiczny (Project Settings → API).
   Te same dwie zmienne dodaj w Vercel → Settings → Environment Variables i zrób redeploy.
3. Supabase → Authentication → URL Configuration: Site URL `https://matura-kurs.vercel.app`,
   Redirect URLs: `https://matura-kurs.vercel.app/**` i `http://localhost:3000/**`.
4. Supabase → SQL Editor: uruchom `supabase/migrations/0001_profile.sql` (tabela `profile` z imieniem ucznia).
5. (Zalecane) Authentication → Emails: w szablonach „Confirm signup” i „Reset password” podmień link na
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` (reset: `type=recovery`),
   wtedy link z maila działa też otwarty na innym urządzeniu niż to, na którym założono konto.

Kod: `src/lib/supabase/` (klienci i odświeżanie sesji), `src/proxy.ts`, `src/app/auth/` (akcje i potwierdzanie linku),
strony `/logowanie`, `/rejestracja`, `/haslo`, `/haslo/nowe`, `/konto`.

## Markery miejsc (tryb admina)

Zalogowane konto, którego id (Supabase → Authentication → Users → UID) jest w zmiennej `ADMIN_ID` (Vercel i `.env.local`),
widzi przy każdym tekście (różowe) i grafice (pomarańczowe) marker z kodem, np. `S3.T2`. Kliknięcie kopiuje adres miejsca
do wklejenia Claude'owi. Przycisk „Markery” w prawym dolnym rogu włącza je i wyłącza. Inni użytkownicy tego nie widzą.
Jak odczytać adres: `AGENTS.md`. Kod: `src/components/admin/`, `src/lib/markery.ts`.

## Powtórki rozłożone w czasie

Każde rozwiązane pytanie quizu po sekcji, zadanie „Sprawdź się” z lekcji i zadanie ze sprawdzianu (bazy `bank`) dostaje ocenę
i kartę algorytmu [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) (następca SM-2 z SuperMemo, używany w Anki).
Strona `/powtorki` pokazuje, co jest do powtórki dziś, a `/powtorki/<id lekcji>` prowadzi przez te zadania po kolei.

- Ocena: zamknięte, liczbowe i quiz – pierwsza odpowiedź (dobra = Good, zła = Again); otwarte i sprawdzian – ułamek kroków
  zrobionych samodzielnie lub punktów z samooceny (100% = Good, ≥ 50% = Hard, mniej = Again).
- Zapis: zawsze w `localStorage` (`matura-powtorki`), a u zalogowanych także w tabeli `powtorki` w Supabase
  (łączone przy każdym wczytaniu strony, wygrywa nowsza wersja karty).
- Żeby powtórek nie było setek dziennie: pytanie quizu, na które uczeń nigdy nie odpowiedział źle, nie wraca (`pozaPowtorkami`);
  zadanie (`z`, `b`) dobrze za pierwszym razem dostaje ocenę FSRS „Easy” (pierwsza powtórka po ok. tygodniu zamiast po 2 dniach);
  zadań do powtórki jest najwyżej `LIMIT_POWTOREK_DZIENNIE` = 60 dziennie (najpierw pomyłki z ostatnich minut, potem
  najbardziej zaległe; reszta przechodzi na kolejne dni). Fiszki teorii mają osobny limit nowych.
- Quizy z teorii (`/powtorki/teoria`), pytania ABCD oceniane automatycznie: „Który wzór to…?” z katalogów `formulas` lekcji
  (ten sam wzór w kilku lekcjach = jedno pytanie, błędne odpowiedzi = inne wzory z tych samych lekcji) oraz ręczne
  pytania o pojęcia, pułapki i dział karty wzorów CKE w `src/content/fiszki.ts` (`dobra` + trzy `zle`).
  Pytania lekcji dochodzą, gdy uczeń rozwiąże w niej cokolwiek; nowych najwyżej 15 dziennie.
- **Konfiguracja:** Supabase → SQL Editor: uruchom `supabase/migrations/0002_powtorki.sql`. Bez tej tabeli powtórki
  działają tylko w przeglądarce.

Kod: `src/lib/powtorki.ts` (FSRS, zapis, synchronizacja), `src/lib/idPowtorki.ts`, `src/lib/elementyPowtorek.tsx`,
`src/components/powtorki/`, strony `src/app/powtorki/`.

## Czas nauki

Licznik w nagłówku i sekcja „Czas nauki” na `/postepy`: ile uczeń naprawdę czytał teorię, robił zadania i powtórki.

- Co się liczy, mówi atrybut `data-czas` na części strony: `teoria`, `zadania`, `arkusz` (zadania z dłuższą przerwą), `powtorki`.
  Nowy widok z nauką musi go dostać, inaczej czas na nim nie biegnie.
- Każdy ruch ucznia dolicza czas od poprzedniego ruchu do części, która była na ekranie. Przerwa dłuższa niż `LIMIT_PRZERWY`
  (teoria 3 min, zadania i powtórki 10, arkusz 15) daje tylko minutę. Karta w tle się nie liczy.
- Zapis: `localStorage` (`matura-czas`), a u zalogowanych tabela `czas_nauki`, osobny wiersz na dzień i przeglądarkę (suma = czas ucznia).
- **Konfiguracja:** Supabase → SQL Editor: uruchom `supabase/migrations/0003_czas_nauki.sql`. Bez tej tabeli czas zapisuje się
  tylko w przeglądarce.

Kod: `src/lib/czas.ts`, `src/components/postepy/LicznikCzasu.tsx`, `src/components/postepy/PanelCzasu.tsx`.
