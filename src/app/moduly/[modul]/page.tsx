import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LegendaOpanowania, PasekOpanowania, ZnaczekOpanowania } from "@/components/powtorki/Opanowanie";
import { doOpanowania, lekcjeModulu, moduly, slugLekcji, znajdzModul } from "@/lib/kurs";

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
  // Plan działu po kolei: gotowe lekcje jako odnośniki, pozostałe jako „w przygotowaniu”.
  // Gotowe lekcje spoza planu idą na koniec, żeby żadna nie zniknęła ze spisu.
  const plan = modul.planowane ?? [];
  const pozycje = [
    ...plan.map((p) => ({ p, l: lekcje.find((l) => l.id === p.id) })),
    ...lekcje.filter((l) => !plan.some((p) => p.id === l.id)).map((l) => ({ p: undefined, l })),
  ];
  const gotowe = pozycje.filter((x) => x.l).length;

  return (
    <div>
      <Link href="/moduly" className="text-sm text-indigo-700 hover:underline">
        ← Cały materiał
      </Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Dział {modul.numer} podstawy programowej</p>
      <h1 className="text-3xl font-bold">{modul.tytul}</h1>
      <p className="mt-2 text-slate-600">{modul.opis}</p>
      {lekcje.length > 0 && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-2 text-sm font-semibold text-slate-700">Twoje opanowanie działu</p>
          <PasekOpanowania lekcje={doOpanowania(lekcje)} />
        </div>
      )}
      {lekcje.length > 0 && <LegendaOpanowania />}
      {pozycje.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-slate-600">
          Lekcje do tego modułu są w przygotowaniu.
        </p>
      ) : (
        <>
          {plan.length > 0 && (
            <p className="mt-8 text-sm text-slate-600">
              Plan działu: {pozycje.length} lekcji, gotowe {gotowe}. Pozostałe pojawią się w tej kolejności.
            </p>
          )}
          <ol className={`${plan.length > 0 ? "mt-3" : "mt-8"} grid gap-3`}>
            {pozycje.map(({ p, l }, i) =>
              l ? (
                <li key={l.id}>
                  <Link
                    href={`/moduly/${modul.slug}/${slugLekcji(l)}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-400"
                  >
                    <span>
                      <span className="mr-2 text-slate-500">{i + 1}.</span>
                      <span className="font-semibold">{l.title}</span>
                      {p && <span className="mt-1 block text-sm text-slate-600">Po lekcji: {p.opis}.</span>}
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1 text-sm text-slate-500">
                      <ZnaczekOpanowania lekcje={doOpanowania([l])} />
                      <span>{l.estimatedMinutes} min · zadania: {l.exercises.length}</span>
                    </span>
                  </Link>
                </li>
              ) : (
                <li key={p!.id} className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-slate-500">
                  <span>
                    <span className="mr-2">{i + 1}.</span>
                    <span className="font-semibold text-slate-700">{p!.tytul}</span>
                    <span className="mt-1 block text-sm">Po lekcji: {p!.opis}.</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">w przygotowaniu</span>
                </li>
              ),
            )}
          </ol>
        </>
      )}
      {lekcje.some((l) => l.bank?.length) && (
        <Link href={`/moduly/${modul.slug}/sprawdzian`}
          className="mt-6 flex items-center justify-between rounded-xl border-2 border-indigo-300 bg-indigo-50 p-4 hover:border-indigo-500">
          <span>
            <span className="block font-semibold">🎯 Sprawdzian z całego działu</span>
            <span className="text-sm text-slate-600">Losowe zadania ze wszystkich lekcji działu: baza {lekcje.reduce((s, l) => s + (l.bank?.length ?? 0), 0)} zadań wzorowanych na arkuszach maturalnych</span>
          </span>
          <span className="font-semibold text-indigo-700">→</span>
        </Link>
      )}
    </div>
  );
}
