-- Czas nauki: ile sekund dziennie uczeń czytał teorię, robił zadania i powtórki.
-- Jeden wiersz na dzień i przeglądarkę (urzadzenie = losowy identyfikator). Każda przeglądarka zmienia tylko swój wiersz,
-- a czas ucznia to suma wierszy, więc nauka na telefonie i komputerze się nie nadpisuje.
-- Uruchom raz w Supabase → SQL Editor (albo `supabase db push`).

create table if not exists public.czas_nauki (
  uzytkownik uuid not null default auth.uid() references auth.users (id) on delete cascade,
  dzien date not null,
  urzadzenie text not null check (char_length(urzadzenie) between 1 and 60),
  teoria integer not null default 0 check (teoria between 0 and 86400),
  zadania integer not null default 0 check (zadania between 0 and 86400),
  powtorki integer not null default 0 check (powtorki between 0 and 86400),
  zmieniono timestamptz not null default now(),
  primary key (uzytkownik, dzien, urzadzenie)
);

alter table public.czas_nauki enable row level security;

-- Każdy uczeń widzi i zmienia tylko swój czas.
drop policy if exists "czas_nauki: odczyt własnego" on public.czas_nauki;
create policy "czas_nauki: odczyt własnego" on public.czas_nauki
  for select to authenticated using ((select auth.uid()) = uzytkownik);

drop policy if exists "czas_nauki: dodawanie własnego" on public.czas_nauki;
create policy "czas_nauki: dodawanie własnego" on public.czas_nauki
  for insert to authenticated with check ((select auth.uid()) = uzytkownik);

drop policy if exists "czas_nauki: zmiana własnego" on public.czas_nauki;
create policy "czas_nauki: zmiana własnego" on public.czas_nauki
  for update to authenticated using ((select auth.uid()) = uzytkownik) with check ((select auth.uid()) = uzytkownik);

drop policy if exists "czas_nauki: usuwanie własnego" on public.czas_nauki;
create policy "czas_nauki: usuwanie własnego" on public.czas_nauki
  for delete to authenticated using ((select auth.uid()) = uzytkownik);

grant select, insert, update, delete on public.czas_nauki to authenticated;
