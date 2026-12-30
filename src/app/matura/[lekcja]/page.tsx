import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArkuszWidok from "@/components/arkusz/ArkuszWidok";
import LekcjaWidok from "@/components/LekcjaWidok";
import { krokLekcji, lekcjeSciezki, slugLekcji, znajdzLekcjeSciezki } from "@/lib/kurs";

export function generateStaticParams() {
  return lekcjeSciezki().map((l) => ({ lekcja: slugLekcji(l) }));
}

export async function generateMetadata(props: PageProps<"/matura/[lekcja]">): Promise<Metadata> {
  const { lekcja } = await props.params;
  return { title: znajdzLekcjeSciezki(lekcja)?.title };
}

/** Lekcja ścieżki maturalnej: typy zadań, przepisy i ćwiczenia, z odnośnikami do teorii w pełnych lekcjach. */
export default async function LekcjaSciezkiPage(props: PageProps<"/matura/[lekcja]">) {
  const { lekcja: slug } = await props.params;
  const lekcja = znajdzLekcjeSciezki(slug);
  if (!lekcja) notFound();
  const krok = krokLekcji(lekcja.id);
  const lekcje = lekcjeSciezki();
  const nastepna = lekcje[lekcje.indexOf(lekcja) + 1];

  return (
    <article data-m={lekcja.id} data-czas="teoria">
      <Link href="/matura" className="text-sm text-indigo-700 hover:underline">
        ← Ścieżka maturalna{krok && `: krok ${krok.numer}. ${krok.tytul}`}
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">
        Ścieżka maturalna{krok?.etap && ` · etap ${krok.etap}`}
      </p>
      <h1 data-pole="title" className="text-3xl font-bold">{lekcja.title}</h1>
      <p className="mt-1 text-sm text-slate-500">{lekcja.arkusz ? `${lekcja.arkusz.minuty} minut · ${lekcja.arkusz.punkty} punktów · zadania własne w stylu CKE` : `ok. ${lekcja.estimatedMinutes} min`}</p>

      {lekcja.arkusz ? (
        <>
          {lekcja.examContext && <p data-pole="examContext" className="mt-3 text-slate-700">{lekcja.examContext}</p>}
          <ArkuszWidok lekcja={lekcja} />
        </>
      ) : <LekcjaWidok lekcja={lekcja} />}

      {lekcja.bank && lekcja.bank.length > 0 && (
        <div className="mt-12 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">Na koniec</p>
          <p className="mt-1 text-xl font-bold">Sprawdzian: losowe zadania wzorowane na maturze</p>
          <p className="mt-1 text-slate-700">
            {lekcja.bank.length} zadań w bazie, za każdym razem losujesz {lekcja.bankDraw ?? 5}. Najpierw podajesz wynik, a gdy jest zły, rozwiązujesz zadanie krok po kroku.
          </p>
          <Link href={`/matura/${slug}/sprawdzian`} className="mt-4 inline-block rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
            Przejdź do sprawdzianu →
          </Link>
        </div>
      )}

      <div className="mt-12 flex justify-end">
        <Link href={nastepna ? `/matura/${slugLekcji(nastepna)}` : "/matura"} className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white">
          {nastepna ? `Następna lekcja: ${nastepna.title} →` : "Wróć do ścieżki maturalnej"}
        </Link>
      </div>
    </article>
  );
}
