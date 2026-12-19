-- Profil ucznia: jeden wiersz na konto, zakładany automatycznie przy rejestracji.
-- Uruchom raz w Supabase → SQL Editor (albo `supabase db push`).

create table if not exists public.profile (
  id uuid primary key references auth.users (id) on delete cascade,
  imie text check (char_length(imie) <= 40),
  utworzono timestamptz not null default now()
);

alter table public.profile enable row level security;

-- Każdy widzi i zmienia tylko swój profil.
drop policy if exists "profil: odczyt własnego" on public.profile;
create policy "profil: odczyt własnego" on public.profile
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profil: zmiana własnego" on public.profile;
create policy "profil: zmiana własnego" on public.profile
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Po rejestracji kopiujemy imię z formularza (user_metadata.imie) do profilu.
create or replace function public.nowy_profil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profile (id, imie)
  values (new.id, left(new.raw_user_meta_data ->> 'imie', 40));
  return new;
end;
$$;

drop trigger if exists po_rejestracji on auth.users;
create trigger po_rejestracji
  after insert on auth.users
  for each row execute function public.nowy_profil();
