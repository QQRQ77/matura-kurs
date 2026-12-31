import Link from "next/link";
import PasekMaterialu from "@/components/postepy/PasekMaterialu";
import { materialModulow, materialSciezki, moduly, sciezka } from "@/lib/kurs";

export default function Home() {
  const godzinyMatura = sciezka.reduce((s, k) => s + k.godziny, 0);
  const godzinyWszystko = moduly.reduce((s, m) => s + m.godziny, 0);
  return (
    <div>
      <section className="rounded-2xl bg-indigo-700 px-6 py-12 text-white sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-200">Matura 5 maja 2027</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Matematyka na poziomie podstawowym</h1>
        <p className="mt-4 max-w-2xl text-indigo-100">
          Każda lekcja to krótka teoria z rysunkami i animacjami, wzory, przykłady krok po kroku i zadania ze
          sprawdzaniem od razu. Wybierz, jak chcesz się uczyć.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/matura" className="group rounded-xl border-2 border-indigo-600 bg-white p-6 transition hover:shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Chcę zdać maturę</p>
          <h2 className="mt-1 text-2xl font-bold">Ścieżka maturalna</h2>
          <p className="mt-2 text-slate-600">
            Tylko typy zadań, które dają najwięcej punktów, od najłatwiejszych. Cel: około 50% na maturze.
          </p>
          <p className="mt-3 text-sm text-slate-500">{sciezka.length} kroków · ok. {godzinyMatura} h</p>
          <PasekMaterialu lekcje={materialSciezki()} nazwa="Ścieżka maturalna" className="mt-4" />
          <span className="mt-4 inline-block rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white group-hover:bg-indigo-800">
            Zacznij ścieżkę →
          </span>
        </Link>
        <Link href="/moduly" className="group rounded-xl border-2 border-slate-200 bg-white p-6 transition hover:border-slate-400 hover:shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Chcę umieć wszystko</p>
          <h2 className="mt-1 text-2xl font-bold">Cały materiał</h2>
          <p className="mt-2 text-slate-600">
            Wszystkie działy podstawy programowej dla liceum i technikum, po kolei. Dla ambitnych.
          </p>
          <p className="mt-3 text-sm text-slate-500">{moduly.length} działów · ok. {godzinyWszystko} h</p>
          <PasekMaterialu lekcje={materialModulow()} nazwa="Cały materiał" className="mt-4" />
          <span className="mt-4 inline-block rounded-lg border-2 border-slate-700 px-4 py-2 font-semibold text-slate-800">
            Zobacz działy →
          </span>
        </Link>
      </section>

      <p className="mt-6 text-sm text-slate-600">
        Każda droga ma swoje lekcje i swój pasek postępu. Lekcja ze ścieżki maturalnej nie liczy się do paska całego materiału i odwrotnie.
      </p>
    </div>
  );
}
