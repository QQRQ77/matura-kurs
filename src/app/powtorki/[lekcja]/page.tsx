import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SesjaPowtorki from "@/components/powtorki/SesjaPowtorki";
import { elementyPowtorek, lekcjePowtorek, znajdzLekcjePowtorek } from "@/lib/elementyPowtorek";

/** Przy budowaniu powstaje tylko jedna przykładowa strona. Pozostałe tworzą się przy pierwszym wejściu ucznia
 *  i są zapamiętywane do następnego wdrożenia. Wszystkie naraz zajmowały setki MB i wydłużały publikację. */
export function generateStaticParams() {
  return lekcjePowtorek().slice(0, 1).map((l) => ({ lekcja: l.id }));
}

export async function generateMetadata(props: PageProps<"/powtorki/[lekcja]">): Promise<Metadata> {
  const { lekcja } = await props.params;
  return { title: `Powtórka: ${znajdzLekcjePowtorek(lekcja)?.title ?? ""}` };
}

export default async function PowtorkaLekcjiPage(props: PageProps<"/powtorki/[lekcja]">) {
  const { lekcja: id } = await props.params;
  const lekcja = znajdzLekcjePowtorek(id);
  if (!lekcja) notFound();
  const lekcje = lekcjePowtorek().map((l) => ({ id: l.id, tytul: l.tytul }));

  return (
    <div>
      <Link href="/powtorki" className="text-sm text-indigo-700 hover:underline">← Wszystkie powtórki</Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Powtórka</p>
      <h1 className="mb-6 text-3xl font-bold">{lekcja.title}</h1>
      <SesjaPowtorki lekcjaId={lekcja.id} elementy={elementyPowtorek(lekcja)} lekcje={lekcje} />
    </div>
  );
}
