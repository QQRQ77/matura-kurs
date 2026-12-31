import type { Metadata } from "next";
import Link from "next/link";
import { PanelMaterialu } from "@/components/postepy/PasekMaterialu";
import { LegendaOpanowania, PasekOpanowania } from "@/components/powtorki/Opanowanie";
import { doOpanowania, lekcjeModulu, materialModulow, moduly } from "@/lib/kurs";

export const metadata: Metadata = { title: "Cały materiał" };

export default function ModulyPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Cały materiał z podstawy programowej</h1>
      <p className="mt-2 text-slate-600">Wszystkie działy matematyki w zakresie podstawowym (liceum i technikum), ułożone jak w podstawie programowej. Ta droga jest dla ambitnych. Jeśli chcesz przede wszystkim zdać maturę, wybierz <Link href="/matura" className="font-semibold text-indigo-700 hover:underline">ścieżkę maturalną</Link>.</p>
      <PanelMaterialu lekcje={materialModulow()} tytul="Twój postęp w całym materiale" />
      <LegendaOpanowania />
      <ol className="mt-6 grid gap-4">
        {moduly.map((m) => (
          <li key={m.slug}>
            <Link
              href={`/moduly/${m.slug}`}
              className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-400 hover:shadow"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                {m.numer}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{m.tytul}</span>
                <span className="block text-slate-600">{m.opis}</span>
                <span className="mt-1 block text-sm text-slate-500">
                  ok. {m.godziny} h · lekcje: {lekcjeModulu(m).length}
                </span>
                {lekcjeModulu(m).length > 0 && <PasekOpanowania lekcje={doOpanowania(lekcjeModulu(m))} className="mt-3" />}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
