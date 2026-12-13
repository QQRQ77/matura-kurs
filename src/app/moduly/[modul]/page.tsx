import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lekcjeModulu, moduly, slugLekcji, znajdzModul } from "@/lib/kurs";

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
  const lekcje = lekcjeModulu(modul);

  return (
    <div>
      <Link href="/moduly" className="text-sm text-indigo-700 hover:underline">
        ← Cały materiał
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Dział {modul.numer} podstawy programowej</p>
      <h1 className="text-3xl font-bold">{modul.tytul}</h1>
      <p className="mt-2 text-slate-600">{modul.opis}</p>
      {lekcje.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-slate-600">
          Lekcje do tego modułu są w przygotowaniu.
        </p>
      ) : (
        <ol className="mt-8 grid gap-3">
          {lekcje.map((l, i) => (
            <li key={l.id}>
              <Link
                href={`/moduly/${modul.slug}/${slugLekcji(l)}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-400"
              >
                <span>
                  <span className="mr-2 text-slate-500">{i + 1}.</span>
                  <span className="font-semibold">{l.title}</span>
                </span>
                <span className="text-sm text-slate-500">
                  {l.estimatedMinutes} min · zadania: {l.exercises.length}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {lekcje.some((l) => l.bank?.length) && (
        <Link href={`/moduly/${modul.slug}/sprawdzian`}
          className="mt-6 flex items-center justify-between rounded-xl border-2 border-indigo-300 bg-indigo-50 p-4 hover:border-indigo-500">
          <span>
            <span className="block font-semibold">🎯 Sprawdzian modułu</span>
            <span className="text-sm text-slate-600">Losowe zadania z bazy {lekcje.reduce((s, l) => s + (l.bank?.length ?? 0), 0)} zadań wzorowanych na arkuszach maturalnych</span>
          </span>
          <span className="font-semibold text-indigo-700">→</span>
        </Link>
      )}
    </div>
  );
}
