"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, supabaseSkonfigurowany } from "./config";

let klient: SupabaseClient | null = null;

/** Klient Supabase w przeglądarce (ta sama sesja co na serwerze, z ciasteczek). Null, gdy Supabase nie jest ustawiony. */
export function supabasePrzegladarka(): SupabaseClient | null {
  if (!supabaseSkonfigurowany) return null;
  klient ??= createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
  return klient;
}
