import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LekcjaWidok from "@/components/LekcjaWidok";
import { lekcjeModulu, moduly, slugLekcji, znajdzLekcje } from "@/lib/kurs";

export function generateStaticParams() {
  return moduly.flatMap((m) => lekcjeModulu(m).map((l) => ({ modul: m.slug, lekcja: slugLekcji(l) })));
}

export async function generateMetadata(props: PageProps<"/moduly/[modul]/[lekcja]">): Promise<Metadata> {
  const { modul, lekcja } = await props.params;
  return { title: znajdzLekcje(modul, lekcja)?.lekcja.title };
}

export default async function LekcjaPage(props: PageProps<"/moduly/[modul]/[lekcja]">) {
  const { modul: m, lekcja: l } = await props.params;
  const wynik = znajdzLekcje(m, l);
  if (!wynik) notFound();
  const { modul, lekcja } = wynik;

  const lekcje = lekcjeModulu(modul);
  const nastepna = lekcje[lekcje.indexOf(lekcja) + 1];

  return (
    <article data-m={lekcja.id} data-czas="teoria">
      <Link href={`/moduly/${modul.slug}`} className="text-sm text-indigo-700 hover:underline">
        ← Moduł {modul.numer}: {modul.tytul}
      </Link>
      <h1 data-pole="title" className="mt-4 text-3xl font-bold">{lekcja.title}</h1>
      <p className="mt-1 text-sm text-slate-500">ok. {lekcja.estimatedMinutes} min</p>

      <LekcjaWidok lekcja={lekcja} />

      {lekcja.bank && lekcja.bank.length > 0 && (
        <div className="mt-12 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">Koniec lekcji</p>
          <p className="mt-1 text-xl font-bold">Sprawdzian z tej lekcji: losowe zadania wzorowane na maturze</p>
          <p className="mt-1 text-slate-700">
            {lekcja.bank.length} zadań w bazie tej lekcji. Wybierasz, ile chcesz wylosować, i rozwiązujesz je jak zadania otwarte w tej lekcji: najpierw wynik, a gdy jest zły, krok po kroku.
          </p>
          <Link href={`/moduly/${modul.slug}/${l}/sprawdzian`} className="mt-4 inline-block rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
            Przejdź do sprawdzianu →
          </Link>
          <p className="mt-4 text-sm text-slate-700">
            Chcesz powtórzyć więcej?{" "}
            <Link href={`/moduly/${modul.slug}/sprawdzian`} className="font-medium text-indigo-700 hover:underline">
              Sprawdzian z całego działu
            </Link>
          </p>
        </div>
      )}

      <div className="mt-12 flex justify-end">
        <Link
          href={nastepna ? `/moduly/${modul.slug}/${slugLekcji(nastepna)}` : "/moduly"}
          className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white"
        >
          {nastepna ? `Następna lekcja: ${nastepna.title} →` : "Wróć do listy modułów"}
        </Link>
      </div>
    </article>
  );
}
