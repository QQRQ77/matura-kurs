import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Sprawdzian from "@/components/Sprawdzian";
import { zadaniaBazy } from "@/lib/bank";
import { lekcjeSciezki, slugLekcji, znajdzLekcjeSciezki } from "@/lib/kurs";

/** Przy budowaniu powstaje tylko jedna przykładowa strona. Pozostałe tworzą się przy pierwszym wejściu ucznia
 *  i są zapamiętywane do następnego wdrożenia. Wszystkie naraz zajmowały setki MB i wydłużały publikację. */
export function generateStaticParams() {
  return lekcjeSciezki().filter((l) => l.bank?.length).slice(0, 1).map((l) => ({ lekcja: slugLekcji(l) }));
}

export async function generateMetadata(props: PageProps<"/matura/[lekcja]/sprawdzian">): Promise<Metadata> {
  const { lekcja } = await props.params;
  return { title: `Sprawdzian: ${znajdzLekcjeSciezki(lekcja)?.title ?? ""}` };
}

export default async function SprawdzianSciezkiPage(props: PageProps<"/matura/[lekcja]/sprawdzian">) {
  const { lekcja: slug } = await props.params;
  const lekcja = znajdzLekcjeSciezki(slug);
  if (!lekcja?.bank?.length) notFound();

  return (
    <div>
      <Link href={`/matura/${slug}`} className="text-sm text-indigo-700 hover:underline">← {lekcja.title}</Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Sprawdzian · ścieżka maturalna</p>
      <h1 className="text-3xl font-bold">Sprawdź się: {lekcja.title.toLowerCase()}</h1>
      <p className="mb-6 mt-2 text-slate-600">
        Własne zadania wzorowane na typach zadań z arkuszy maturalnych. Najpierw podajesz wynik, a gdy jest zły, rozwiązujesz zadanie krok po kroku. Każde losowanie daje inny zestaw.
      </p>
      <Sprawdzian zadania={zadaniaBazy([lekcja])} ile={lekcja.bankDraw ?? 5} zrodla="arkuszy maturalnych CKE 2016–2025" />
    </div>
  );
}
