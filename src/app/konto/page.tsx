import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { wyloguj } from "@/app/auth/actions";
import { Karta } from "@/components/konto/Pola";
import { aktualnyUzytkownik } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Moje konto – Matura z matmy" };

async function DaneKonta({ searchParams }: { searchParams: PageProps<"/konto">["searchParams"] }) {
  const u = await aktualnyUzytkownik();
  if (!u) redirect("/logowanie?next=/konto");
  const { haslo } = await searchParams;
  return (
    <Karta tytul={u.imie ? `Cześć, ${u.imie}!` : "Moje konto"}>
      {haslo === "zmienione" && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Hasło zostało zmienione.
        </p>
      )}
      <dl className="space-y-1 text-sm">
        <dt className="text-slate-500">E-mail</dt>
        <dd className="font-medium">{u.email}</dd>
      </dl>
      <p className="mt-4 text-slate-600">
        Wyniki quizów, zadań i sprawdzianów zapisują się na Twoim koncie w{" "}
        <Link href="/powtorki" className="font-medium text-indigo-700 hover:underline">powtórkach</Link>: zobaczysz tam, co powtórzyć dziś.
        Zdobyte punkty, serię dni i czas nauki znajdziesz na stronie{" "}
        <Link href="/postepy" className="font-medium text-indigo-700 hover:underline">Punkty, seria i czas nauki</Link>.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Link href="/matura" className="rounded-lg bg-indigo-700 px-4 py-2 text-center font-semibold text-white hover:bg-indigo-800">
          Wróć do nauki
        </Link>
        <Link href="/haslo/nowe" className="rounded-lg border text-center border-slate-300 px-4 py-2 font-medium hover:bg-slate-50">
          Zmień hasło
        </Link>
        <form action={wyloguj}>
          <button type="submit" className="w-full rounded-lg border border-slate-300 px-4 py-2 font-medium hover:bg-slate-50">
            Wyloguj się
          </button>
        </form>
      </div>
    </Karta>
  );
}

export default function Konto(props: PageProps<"/konto">) {
  return (
    <Suspense fallback={<p className="text-center text-slate-500">Wczytuję konto…</p>}>
      <DaneKonta searchParams={props.searchParams} />
    </Suspense>
  );
}
