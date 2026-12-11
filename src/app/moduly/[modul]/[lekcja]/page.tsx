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
    <article>
      <Link href={`/moduly/${modul.slug}`} className="text-sm text-indigo-700 hover:underline">
        ← Moduł {modul.numer}: {modul.tytul}
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{lekcja.title}</h1>
      <p className="mt-1 text-sm text-slate-500">ok. {lekcja.estimatedMinutes} min</p>

      <LekcjaWidok lekcja={lekcja} />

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
