import type { Metadata } from "next";
import Link from "next/link";
import { etapy, lekcjeModulu, moduly } from "@/lib/kurs";

export const metadata: Metadata = { title: "Moduły kursu" };

export default function ModulyPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Moduły kursu</h1>
      <p className="mt-2 text-slate-600">Przechodź je po kolei: kurs zaczyna się od najłatwiejszych typów zadań maturalnych. Moduł 0 pomoże ustalić, od czego zacząć.</p>
      <ol className="mt-8 grid gap-4">
        {moduly.map((m, i) => (
          <li key={m.slug}>
            {m.etap && m.etap !== moduly[i - 1]?.etap && (
              <div className="mb-3 mt-4">
                <p className="text-lg font-bold text-indigo-800">{etapy[m.etap].tytul}</p>
                <p className="text-sm text-slate-600">{etapy[m.etap].opis}</p>
              </div>
            )}
            <Link
              href={`/moduly/${m.slug}`}
              className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-400 hover:shadow"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                {m.numer}
              </span>
              <span>
                <span className="block font-bold">{m.tytul}</span>
                <span className="block text-slate-600">{m.opis}</span>
                <span className="mt-1 block text-sm text-slate-500">
                  ok. {m.godziny} h · lekcje: {lekcjeModulu(m).length}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
