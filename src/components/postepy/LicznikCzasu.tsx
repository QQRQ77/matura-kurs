"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useMinuta } from "@/components/powtorki/LicznikPowtorek";
import { czasTekst, czasWedlugDni, mierzCzas, sumaCzasu, useStanCzasu } from "@/lib/czas";
import { dzien } from "@/lib/postepy";

/** Odnośnik w nagłówku z dzisiejszym czasem nauki. Tu też działa sam pomiar, bo nagłówek jest na każdej stronie. */
export default function LicznikCzasu() {
  const stan = useStanCzasu();
  const minuta = useMinuta();
  useEffect(() => mierzCzas(), []);
  if (!stan || minuta === 0) return null;
  const c = czasWedlugDni(stan).get(dzien(new Date(minuta * 60_000)));
  const tekst = czasTekst(c ? sumaCzasu(c) : 0);
  const opis = `Czas nauki dziś: ${tekst}`;
  return (
    <Link href="/postepy#czas" title={opis} aria-label={opis}
      className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-sm font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-100">
      <span aria-hidden>⏱</span>
      <span>{tekst}</span>
    </Link>
  );
}
