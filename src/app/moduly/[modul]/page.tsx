import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { moduly, znajdzModul } from "@/lib/kurs";

export function generateStaticParams() {
  return moduly.map((m) => ({ modul: m.slug }));
}

export async function generateMetadata(props: PageProps<"/moduly/[modul]">): Promise<Metadata> {
  const { modul } = await props.params;
  return { title: znajdzModul(modul)?.tytul };
}

export default async function ModulPage(props: PageProps<"/moduly/[modul]">) {
  const { modul: slug } = await props.params;
  const modul = znajdzModul(slug);
  if (!modul) notFound();

  return (
    <div>
      <Link href="/moduly" className="text-sm text-indigo-700 hover:underline">
        ← Wszystkie moduły
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Moduł {modul.numer}</p>
      <h1 className="text-3xl font-bold">{modul.tytul}</h1>
      <p className="mt-2 text-slate-600">{modul.opis}</p>
      <ol className="mt-8 grid gap-3">
        {modul.lekcje.map((l, i) => (
          <li key={l.slug}>
            <Link
              href={`/moduly/${modul.slug}/${l.slug}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-400"
            >
              <span>
                <span className="mr-2 text-slate-500">{i + 1}.</span>
                <span className="font-semibold">{l.tytul}</span>
              </span>
              <span className="text-sm text-slate-500">{l.czasMin} min</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
