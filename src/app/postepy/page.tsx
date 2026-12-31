import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PanelCzasu from "@/components/postepy/PanelCzasu";
import PanelPostepow from "@/components/postepy/PanelPostepow";
import PasekMaterialu, { JakLiczymyMaterial } from "@/components/postepy/PasekMaterialu";
import { materialModulow, materialSciezki } from "@/lib/kurs";
import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { aktualnyUzytkownik } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Punkty, seria i czas nauki" };

async function InfoKonta() {
  if (!supabaseSkonfigurowany) return null;
  const u = await aktualnyUzytkownik();
  if (u) return <p className="mt-2 text-sm text-emerald-700">✓ Punkty i seria zapisują się na Twoim koncie razem z powtórkami.</p>;
  return (
    <p className="mt-2 text-sm text-slate-600">
      Punkty i seria zapisują się w tej przeglądarce. <Link href="/logowanie?next=/postepy" className="font-medium text-indigo-700 hover:underline">Zaloguj się</Link>, żeby
      mieć je na każdym urządzeniu.
    </p>
  );
}

export default function PostepyPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Punkty, seria i czas nauki</h1>
      <p className="mt-2 text-slate-600">
        Za każde rozwiązane zadanie i każdą powtórkę zbierasz punkty (XP). Ucz się codziennie choć chwilę, a Twoja seria dni będzie rosła.
      </p>
      <Suspense>
        <InfoKonta />
      </Suspense>
      <section aria-labelledby="postep-materialu" className="mt-6 rounded-xl bg-white p-5 ring-1 ring-slate-200">
        <h2 id="postep-materialu" className="font-bold">Ile materiału już za Tobą</h2>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          {[
            { nazwa: "Ścieżka maturalna", href: "/matura", lekcje: materialSciezki() },
            { nazwa: "Cały materiał", href: "/moduly", lekcje: materialModulow() },
          ].map((d) => (
            <div key={d.href}>
              <Link href={d.href} className="font-semibold text-indigo-700 hover:underline">{d.nazwa}</Link>
              <PasekMaterialu lekcje={d.lekcje} nazwa={d.nazwa} className="mt-2" />
            </div>
          ))}
        </div>
        <JakLiczymyMaterial />
      </section>
      <div className="mt-6">
        <PanelPostepow />
      </div>
      <section id="czas" aria-labelledby="czas-nauki" className="mt-8 scroll-mt-4">
        <h2 id="czas-nauki" className="text-xl font-bold">Czas nauki</h2>
        <PanelCzasu konta={supabaseSkonfigurowany} />
      </section>
    </div>
  );
}
