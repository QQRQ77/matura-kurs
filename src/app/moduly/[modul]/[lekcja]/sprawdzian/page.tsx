import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Sprawdzian from "@/components/Sprawdzian";
import { zadaniaBazy } from "@/lib/bank";
import { lekcjeModulu, moduly, slugLekcji, znajdzLekcje } from "@/lib/kurs";

/** Przy budowaniu powstaje tylko jedna przykładowa strona. Pozostałe tworzą się przy pierwszym wejściu ucznia
 *  i są zapamiętywane do następnego wdrożenia. Wszystkie naraz zajmowały setki MB i wydłużały publikację. */
export function generateStaticParams() {
  return moduly.flatMap((m) =>
    lekcjeModulu(m).filter((l) => l.bank?.length).map((l) => ({ modul: m.slug, lekcja: slugLekcji(l) })),
  ).slice(0, 1);
}

export async function generateMetadata(props: PageProps<"/moduly/[modul]/[lekcja]/sprawdzian">): Promise<Metadata> {
  const { modul, lekcja } = await props.params;
  return { title: `Sprawdzian: ${znajdzLekcje(modul, lekcja)?.lekcja.title ?? ""}` };
}

/** Sprawdzian lekcji: tylko zadania z bazy tej lekcji. Zadania z całego działu losuje /moduly/<modul>/sprawdzian. */
export default async function SprawdzianLekcjiPage(props: PageProps<"/moduly/[modul]/[lekcja]/sprawdzian">) {
  const { modul: m, lekcja: l } = await props.params;
  const wynik = znajdzLekcje(m, l);
  if (!wynik?.lekcja.bank?.length) notFound();
  const { modul, lekcja } = wynik;

  return (
    <div>
      <Link href={`/moduly/${modul.slug}/${l}`} className="text-sm text-indigo-700 hover:underline">
        ← {lekcja.title}
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Sprawdzian lekcji</p>
      <h1 className="text-3xl font-bold">Sprawdź się: {lekcja.title.toLowerCase()}</h1>
      <p className="mb-6 mt-2 text-slate-600">
        Tylko zadania z tej lekcji, wzorowane na typach zadań z arkuszy maturalnych. Najpierw podajesz wynik, a gdy jest zły, rozwiązujesz zadanie krok po kroku. Wybierz, ile zadań chcesz rozwiązać; każde losowanie daje inny zestaw.
      </p>
      <Sprawdzian zadania={zadaniaBazy([lekcja])} ile={lekcja.bankDraw ?? 5} wybor zrodla="arkuszy maturalnych 2003–2026 i informatorów CKE" />
    </div>
  );
}
