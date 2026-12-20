"use client";

import Link from "next/link";
import { dataKrotko, kiedy, NAZWA_OCENY, termin, type Wpis } from "@/lib/powtorki";

/** Informacja pod zadaniem po zapisaniu wyniku: ocena i termin następnej powtórki. */
export default function TerminPowtorki({ wpis, className = "" }: { wpis: Wpis | null; className?: string }) {
  if (!wpis) return null;
  const ostatnia = wpis.h.at(-1);
  const t = termin(wpis);
  const ocenione = new Date(wpis.z);
  return (
    <p className={`flex flex-wrap items-center gap-x-1 text-xs text-slate-500 ${className}`}>
      <span aria-hidden>🔁</span>
      <span>
        Zapisane w <Link href="/powtorki" className="font-medium text-indigo-700 hover:underline">powtórkach</Link>
        {ostatnia && <> (ocena: {NAZWA_OCENY[ostatnia.r]})</>}. Następna powtórka: <b className="text-slate-700">{kiedy(t, ocenione)}</b>
        {t.getTime() - ocenione.getTime() > 86_400_000 / 2 && <> ({dataKrotko(t)})</>}.
      </span>
    </p>
  );
}
