"use client";

import Link from "next/link";
import { xpOstatniejOceny } from "@/lib/postepy";
import { dataKrotko, kiedy, NAZWA_OCENY, pozaPowtorkami, termin, type Wpis } from "@/lib/powtorki";

/** Informacja pod zadaniem po zapisaniu wyniku: ocena i termin następnej powtórki. */
export default function TerminPowtorki({ wpis, id, className = "" }: { wpis: Wpis | null; id?: string; className?: string }) {
  if (!wpis) return null;
  const xp = id ? xpOstatniejOceny(id, wpis.h) : 0;
  const ostatnia = wpis.h.at(-1);
  const t = termin(wpis);
  const ocenione = new Date(wpis.z);
  return (
    <p className={`flex flex-wrap items-center gap-x-1 text-xs text-slate-500 ${className}`}>
      {xp > 0 && (
        <Link href="/postepy" title="Punkty za to zadanie (liczą się raz dziennie)"
          className="mr-1 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800 hover:bg-amber-200">+{xp} XP</Link>
      )}
      <span aria-hidden>🔁</span>
      {id && pozaPowtorkami(id, wpis) ? (
        <span>Bez błędu, więc to pytanie nie wraca do <Link href="/powtorki" className="font-medium text-indigo-700 hover:underline">powtórek</Link>. Wróciłoby po pomyłce.</span>
      ) : (
      <span>
        Zapisane w <Link href="/powtorki" className="font-medium text-indigo-700 hover:underline">powtórkach</Link>
        {ostatnia && <> (ocena: {NAZWA_OCENY[ostatnia.r]})</>}. Następna powtórka: <b className="text-slate-700">{kiedy(t, ocenione)}</b>
        {t.getTime() - ocenione.getTime() > 86_400_000 / 2 && <> ({dataKrotko(t)})</>}.
      </span>
      )}
    </p>
  );
}
