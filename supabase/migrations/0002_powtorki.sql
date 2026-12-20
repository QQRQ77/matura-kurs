-- Powtórki rozłożone w czasie: jedna karta (algorytm FSRS) na każde rozwiązane zadanie ucznia.
-- element = id zadania, np. "matura-procenty#z:z3" (zadanie z lekcji), "...#q:q2" (quiz), "...#b:b7" (sprawdzian).
-- karta = stan FSRS (termin, stabilność, trudność…), historia = ostatnie oceny [{d: data, r: ocena 1–3, w: wynik 0–1}].
-- Uruchom raz w Supabase → SQL Editor (albo `supabase db push`).

create table if not exists public.powtorki (
  uzytkownik uuid not null default auth.uid() references auth.users (id) on delete cascade,
  element text not null check (char_length(element) <= 200),
  karta jsonb not null,
  historia jsonb not null default '[]'::jsonb,
  zmieniono timestamptz not null default now(),
  primary key (uzytkownik, element)
);

create index if not exists powtorki_termin on public.powtorki (uzytkownik, ((karta ->> 'due')));

alter table public.powtorki enable row level security;

-- Każdy uczeń widzi i zmienia tylko swoje powtórki.
drop policy if exists "powtorki: odczyt własnych" on public.powtorki;
create policy "powtorki: odczyt własnych" on public.powtorki
  for select to authenticated using ((select auth.uid()) = uzytkownik);

drop policy if exists "powtorki: dodawanie własnych" on public.powtorki;
create policy "powtorki: dodawanie własnych" on public.powtorki
  for insert to authenticated with check ((select auth.uid()) = uzytkownik);

drop policy if exists "powtorki: zmiana własnych" on public.powtorki;
create policy "powtorki: zmiana własnych" on public.powtorki
  for update to authenticated using ((select auth.uid()) = uzytkownik) with check ((select auth.uid()) = uzytkownik);

drop policy if exists "powtorki: usuwanie własnych" on public.powtorki;
create policy "powtorki: usuwanie własnych" on public.powtorki
  for delete to authenticated using ((select auth.uid()) = uzytkownik);

grant select, insert, update, delete on public.powtorki to authenticated;
