import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlokLekcji from "@/components/BlokLekcji";
import { moduly, znajdzLekcje } from "@/lib/kurs";

export function generateStaticParams() {
  return moduly.flatMap((m) => m.lekcje.map((l) => ({ modul: m.slug, lekcja: l.slug })));
}

export async function generateMetadata(props: PageProps<"/moduly/[modul]/[lekcja]">): Promise<Metadata> {
  const { modul, lekcja } = await props.params;
  return { title: znajdzLekcje(modul, lekcja)?.lekcja.tytul };
}

export default async function LekcjaPage(props: PageProps<"/moduly/[modul]/[lekcja]">) {
  const { modul: m, lekcja: l } = await props.params;
  const wynik = znajdzLekcje(m, l);
  if (!wynik) notFound();
  const { modul, lekcja } = wynik;

  const idx = modul.lekcje.indexOf(lekcja);
  const nastepna = modul.lekcje[idx + 1];

  return (
    <article>
      <Link href={`/moduly/${modul.slug}`} className="text-sm text-indigo-700 hover:underline">
        ← Moduł {modul.numer}: {modul.tytul}
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{lekcja.tytul}</h1>
      <p className="mt-1 text-sm text-slate-500">ok. {lekcja.czasMin} min</p>

      {lekcja.bloki.map((b, i) => (
        <BlokLekcji key={i} blok={b} />
      ))}

      <div className="mt-12 flex justify-end">
        {nastepna ? (
          <Link
            href={`/moduly/${modul.slug}/${nastepna.slug}`}
            className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white"
          >
            Następna lekcja: {nastepna.tytul} →
          </Link>
        ) : (
          <Link href="/moduly" className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white">
            Wróć do listy modułów
          </Link>
        )}
      </div>
    </article>
  );
}
