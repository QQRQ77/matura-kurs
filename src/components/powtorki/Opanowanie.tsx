"use client";

import Link from "next/link";
import { opanowanieElementow, opanowanieLekcji, poziom, POZIOMY, type Opanowanie as O } from "@/lib/opanowanie";
import { useStanPowtorek } from "@/lib/powtorki";

type Lekcje = { id: string; ile: number }[];

function useOpanowanie(lekcje?: Lekcje, ids?: string[]): O | null {
  const stan = useStanPowtorek();
  if (!stan) return null;
  return ids ? opanowanieElementow(stan, ids) : opanowanieLekcji(stan, lekcje ?? []);
}

const opisTytul = (o: O) => `Opanowanie ${o.procent}% · rozwiązane ${o.zrobione} z ${o.ile} zadań i pytań`;

/** Kolorowy znaczek opanowania: „ćwiczysz · 42%”. */
export function ZnaczekOpanowania({ lekcje, ids, krotki = false }: { lekcje?: Lekcje; ids?: string[]; krotki?: boolean }) {
  const o = useOpanowanie(lekcje, ids);
  if (!o || o.ile === 0) return null;
  const p = poziom(o);
  return (
    <span title={opisTytul(o)} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${p.pill}`}>
      <span aria-hidden className={`h-2 w-2 rounded-full ${p.kropka}`} />
      {p.nazwa}
      {o.zrobione > 0 && !krotki && <> · {o.procent}%</>}
    </span>
  );
}

/** Kropka w kolorze poziomu (np. przy części lekcji w spisie treści). */
export function KropkaOpanowania({ lekcje, ids }: { lekcje?: Lekcje; ids?: string[] }) {
  const o = useOpanowanie(lekcje, ids);
  if (!o || o.ile === 0) return <span aria-hidden className="inline-block h-2.5 w-2.5 shrink-0" />;
  const p = poziom(o);
  return <span role="img" aria-label={`${p.nazwa}, ${opisTytul(o)}`} title={`${p.nazwa}: ${opisTytul(o)}`} className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${p.kropka}`} />;
}

/** Pasek opanowania z opisem: kolor = poziom, długość = procent opanowania. */
export function PasekOpanowania({ lekcje, ids, className = "" }: { lekcje?: Lekcje; ids?: string[]; className?: string }) {
  const o = useOpanowanie(lekcje, ids);
  if (!o || o.ile === 0) return null;
  const p = poziom(o);
  return (
    <span className={`block ${className}`}>
      <span className="flex items-center gap-2 text-xs text-slate-500">
        <span className={`rounded-full px-2 py-0.5 font-semibold ${p.pill}`}>{p.nazwa}</span>
        {o.zrobione > 0 ? <span>opanowanie {o.procent}% · rozwiązane {o.zrobione} z {o.ile}</span> : <span>{o.ile} zadań i pytań</span>}
      </span>
      <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        <span className={`block h-full rounded-full ${p.pasek}`} style={{ width: `${Math.max(o.zrobione ? 3 : 0, o.procent)}%` }} />
      </span>
    </span>
  );
}

/** Legenda kolorów. */
export function LegendaOpanowania() {
  return (
    <details className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
      <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-slate-700">Kolory postępu:</span>
        {POZIOMY.map((p) => (
          <span key={p.nazwa} className="inline-flex items-center gap-1 text-slate-600">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${p.kropka}`} />{p.nazwa}
          </span>
        ))}
      </summary>
      <div className="mt-2 space-y-1 text-slate-600">
        <p>Opanowanie liczymy z wyników quizów, zadań i sprawdzianów zapisanych w <Link href="/powtorki" className="font-medium text-indigo-700 hover:underline">powtórkach</Link>. Zadanie rozwiązane dobrze daje
          część punktów od razu, a resztę dostajesz, gdy pamiętasz je w kolejnych powtórkach (po kilku dniach, tygodniach). Źle rozwiązane zadania obniżają wynik, dopóki ich nie powtórzysz.</p>
        <ul className="list-disc pl-5">
          {POZIOMY.map((p) => <li key={p.nazwa}><b>{p.nazwa}</b>: {p.opis}</li>)}
        </ul>
      </div>
    </details>
  );
}
