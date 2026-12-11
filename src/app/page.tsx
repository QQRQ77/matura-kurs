import Link from "next/link";
import { moduly } from "@/lib/kurs";

export default function Home() {
  const godziny = moduly.reduce((s, m) => s + m.godziny, 0);
  return (
    <div>
      <section className="rounded-2xl bg-indigo-700 px-6 py-12 text-white sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-200">Matura 5 maja 2027</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Zdaj matematykę podstawową na 50%</h1>
        <p className="mt-4 max-w-2xl text-indigo-100">
          {moduly.length} modułów, około {godziny} godzin nauki. Każda lekcja to krótka teoria, wzory, przykłady
          i zadania zamknięte ze sprawdzaniem od razu.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/moduly/diagnoza" className="rounded-lg bg-white px-5 py-3 font-semibold text-indigo-700">
            Zacznij od diagnozy
          </Link>
          <Link href="/moduly" className="rounded-lg border border-white/50 px-5 py-3 font-semibold">
            Zobacz wszystkie moduły
          </Link>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          ["Ucz się", "Teoria w małych porcjach, z wzorami z karty CKE."],
          ["Ćwicz", "Zadania ABCD z natychmiastową informacją zwrotną."],
          ["Sprawdź", "Pełne arkusze maturalne na koniec kursu."],
        ].map(([t, o]) => (
          <div key={t} className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">{t}</h2>
            <p className="mt-1 text-slate-600">{o}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
