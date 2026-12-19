// Adres projektu Supabase i klucz publiczny (publishable / anon).
// Ustawiane w .env.local oraz w Vercel → Settings → Environment Variables.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Bez zmiennych środowiskowych strona działa jak dotąd, tylko bez kont. */
export const supabaseSkonfigurowany = SUPABASE_URL !== "" && SUPABASE_KEY !== "";
