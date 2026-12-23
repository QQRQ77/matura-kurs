import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ListaWzorow, KrokWidok, etapWidok, maTryg, przyciskTryg } from "@/components/LekcjaWidok";
import Md from "@/components/Md";
import { idPowtorki } from "@/lib/idPowtorki";
import Sprawdzian, { type ZadanieBazy } from "@/components/Sprawdzian";
import Szkic from "@/components/Szkic";
import { lekcjeModulu, moduly, znajdzModul } from "@/lib/kurs";

/** Ile zadań z całej bazy trafia na stronę przy jednym wejściu. Cała baza działu
 *  (np. 270 zadań) dawała stronę ponad 20 MB, a Vercel nie przyjmuje
 *  wygenerowanych stron większych niż ok. 19 MB. Losujemy więc pulę po równo z każdej lekcji. */
const PULA = 60;

function potasuj<T>(t: T[]): T[] {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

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
  const baza = lekcje.reduce((n, l) => n + l.bank!.length, 0);

  return (
    <div>
      <Link href={`/moduly/${modul.slug}`} className="text-sm text-indigo-700 hover:underline">
        ← {modul.tytul}
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Sprawdzian z całego działu</p>
      <h1 className="text-3xl font-bold">Sprawdź się: {modul.tytul.toLowerCase()}</h1>
      <p className="mb-6 mt-2 text-slate-600">
        Zadania ze wszystkich lekcji działu, wzorowane na typach zadań z arkuszy maturalnych, rozwiązywane krok po kroku. Wybierz, ile zadań chcesz rozwiązać; każde losowanie daje inny zestaw.
      </p>
      <Suspense fallback={<p className="text-slate-500">Losuję zadania…</p>}>
        <Pula slug={modul.slug} ile={ile} baza={baza} />
      </Suspense>
    </div>
  );
}

async function Pula({ slug, ile, baza }: { slug: string; ile: number; baza: number }) {
  await connection();
  const lekcje = lekcjeModulu(znajdzModul(slug)!).filter((l) => l.bank?.length);
  const naLekcje = Math.ceil(PULA / lekcje.length);

  const zadania: ZadanieBazy[] = lekcje.flatMap((l) =>
    potasuj(l.bank!).slice(0, naLekcje).map((z) => {
      const meta = {
        idPowtorki: idPowtorki(l.id, "b", z.id),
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

  return <Sprawdzian zadania={potasuj(zadania)} ile={ile} baza={baza} wybor zrodla="arkuszy maturalnych 2003–2026 i informatorów CKE" />;
}
