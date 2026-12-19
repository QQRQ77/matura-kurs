import { NextResponse, type NextRequest } from "next/server";
import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { odswiezSesje } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (!supabaseSkonfigurowany) return NextResponse.next();
  return odswiezSesje(request);
}

export const config = {
  matcher: [
    // Pomijamy pliki statyczne, obrazki i rysunki lekcji.
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|rysunki/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
