import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListaWzorow, KrokWidok, etapWidok, maTryg, przyciskTryg } from "@/components/LekcjaWidok";
import Md from "@/components/Md";
import Sprawdzian, { type ZadanieBazy } from "@/components/Sprawdzian";
import Szkic from "@/components/Szkic";
import { lekcjeModulu, moduly, znajdzModul } from "@/lib/kurs";

export function generateStaticParams() {
  return moduly.filter((m) => lekcjeModulu(m).some((l) => l.bank?.length)).map((m) => ({ modul: m.slug }));
}

export async function generateMetadata(props: PageProps<"/moduly/[modul]/sprawdzian">): Promise<Metadata> {
  const { modul } = await props.params;
  return { title: `Sprawdzian: ${znajdzModul(modul)?.tytul ?? ""}` };
}

export default async function SprawdzianPage(props: PageProps<"/moduly/[modul]/sprawdzian">) {
  const { modul: slug } = await props.params;
  const modul = znajdzModul(slug);
  if (!modul) notFound();
  const lekcje = lekcjeModulu(modul).filter((l) => l.bank?.length);
  if (lekcje.length === 0) notFound();
  const ile = Math.max(...lekcje.map((l) => l.bankDraw ?? 5));

  const zadania: ZadanieBazy[] = lekcje.flatMap((l) =>
    l.bank!.map((z) => {
      const meta = {
        punkty: z.points,
        trudnosc: z.difficulty,
        uwaga: z.note && <Md inline>{z.note}</Md>,
        pomoc: maTryg(z) ? przyciskTryg : undefined,
        rysunek: z.sketch && <Szkic szkic={z.sketch} />,
        wzory: z.formulas?.length ? <ListaWzorow klucze={z.formulas} katalog={l.formulas} /> : undefined,
      };
      return {
        id: `${l.id}/${z.id}`,
        meta,
        tresc: <Md>{z.problem}</Md>,
        etapy: (z.guided ?? []).map((e) => etapWidok(e, z.solution)),
        kroki: z.solution.map((k, i) => <KrokWidok key={i} krok={k} />),
        odpowiedz: <Md inline>{z.answer}</Md>,
      };
    }),
  );

  return (
    <div>
      <Link href={`/moduly/${modul.slug}`} className="text-sm text-indigo-700 hover:underline">
        ← {modul.tytul}
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Sprawdzian modułu</p>
      <h1 className="text-3xl font-bold">Sprawdź się: {modul.tytul.toLowerCase()}</h1>
      <p className="mb-6 mt-2 text-slate-600">
        Własne zadania wzorowane na typach zadań z arkuszy maturalnych, rozwiązywane krok po kroku. Wybierz, ile zadań chcesz rozwiązać; każde losowanie daje inny zestaw.
      </p>
      <Sprawdzian zadania={zadania} ile={ile} wybor zrodla="arkuszy maturalnych 2003–2026 i informatorów CKE" />
    </div>
  );
}
