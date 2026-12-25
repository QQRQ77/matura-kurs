import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { aktualnyUzytkownik } from "@/lib/supabase/server";
import Markery from "./Markery";

/** Markery miejsc na stronie – tylko dla konta, którego id z Supabase jest w zmiennej ADMIN_ID. */
export async function TrybMarkerow() {
  if (!supabaseSkonfigurowany) return null;
  const u = await aktualnyUzytkownik();
  const admin = process.env.ADMIN_ID?.trim().toLowerCase();
  if (!u || !admin || u.id.toLowerCase() !== admin) return null;
  return <Markery />;
}
