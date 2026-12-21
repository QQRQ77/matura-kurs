"use client";

import Link from "next/link";
import { useMinuta } from "@/components/powtorki/LicznikPowtorek";
import { policzPostepy } from "@/lib/postepy";
import { useStanPowtorek } from "@/lib/powtorki";
import { odmianaDni } from "./tekst";

/** Odnośnik w nagłówku: płomień z liczbą dni serii (kolorowy, gdy dziś już była nauka) i XP w podpowiedzi. */
export default function LicznikSerii() {
  const stan = useStanPowtorek();
  const minuta = useMinuta();
  if (!stan || minuta === 0) return null;
  const p = policzPostepy(stan, new Date(minuta * 60_000));
  const { dni, dzis } = p.seria;
  const opis = dni > 0
    ? `Seria: ${dni} ${odmianaDni(dni)} z rzędu${dzis ? "" : " – zrób dziś choć jedno zadanie, żeby jej nie stracić"}. Punkty: ${p.xp} XP`
    : `Seria: zrób dziś jedno zadanie, żeby ją zacząć. Punkty: ${p.xp} XP`;
  const styl = dzis
    ? "bg-orange-50 text-orange-700 ring-1 ring-orange-200 hover:bg-orange-100"
    : "bg-slate-50 text-slate-500 ring-1 ring-slate-200 hover:bg-slate-100";
  return (
    <Link href="/postepy" title={opis} aria-label={opis}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold transition ${styl}`}>
      <span aria-hidden className={dzis ? "" : "opacity-50 grayscale"}>🔥</span>
      <span>{dni}</span>
      <span className="hidden text-xs font-medium md:inline">· {p.xp} XP</span>
    </Link>
  );
}
