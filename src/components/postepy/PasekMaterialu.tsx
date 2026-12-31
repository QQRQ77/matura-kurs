"use client";

import { postepMaterialu, type MaterialLekcji } from "@/lib/opanowanie";
import { useStanPowtorek } from "@/lib/powtorki";

/** Procent zaokrąglony w dół (100% dopiero po wszystkim); poniżej 10% z jednym miejscem po przecinku, żeby było widać każdy krok. */
function procent(czesc: number, calosc: number) {
  const p = (100 * czesc) / calosc;
  if (p > 0 && p < 0.1) return "<0,1%";
  return `${String(p < 10 ? Math.floor(p * 10) / 10 : Math.floor(p)).replace(".", ",")}%`;
}

/**
 * Pasek postępu całego materiału: cały pasek = 100%, szara część = przerobione, zielona = opanowane
 * (zielona leży na szarej, bo opanowane jest zawsze częścią przerobionego).
 * Same elementy <span>, żeby pasek mógł być w środku odnośnika.
 */
export default function PasekMaterialu({ lekcje, nazwa, className = "" }: { lekcje: MaterialLekcji[]; nazwa: string; className?: string }) {
  const stan = useStanPowtorek();
  const p = stan && postepMaterialu(stan, lekcje);
  const ile = p?.ile || 1;
  const przerobione = p ? procent(p.przerobione, ile) : "…";
  const opanowane = p ? procent(p.opanowane, ile) : "…";
  const szerokosc = (n: number) => ({ width: `${(100 * n) / ile}%`, minWidth: n > 0 ? 4 : 0 });
  return (
    <span className={`block ${className}`}>
      <span role="img" aria-label={`${nazwa}: przerobione ${przerobione}, opanowane ${opanowane} materiału`}
        className="relative block h-5 overflow-hidden rounded-full border border-slate-300 bg-white">
        {p && <span className="absolute inset-y-0 left-0 bg-slate-400 transition-all" style={szerokosc(p.przerobione)} />}
        {p && <span className="absolute inset-y-0 left-0 bg-emerald-600 transition-all" style={szerokosc(p.opanowane)} />}
      </span>
      <span aria-hidden className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-slate-400" />przerobione <b>{przerobione}</b></span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-emerald-600" />opanowane <b>{opanowane}</b></span>
      </span>
    </span>
  );
}

/** Wyjaśnienie, co znaczą kolory paska. */
export function JakLiczymyMaterial() {
  return (
    <details className="mt-3 text-sm text-slate-600">
      <summary className="cursor-pointer font-medium text-indigo-700">Co pokazuje ten pasek?</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li><b>Cały pasek (100%)</b> to wszystkie pytania z quizów, wszystkie zadania z lekcji i po jednym sprawdzianie z każdej lekcji.</li>
        <li><b>Szara część</b> to zadania i pytania, które masz już za sobą, nawet jeśli wynik był zły.</li>
        <li><b>Zielona część</b> to zadania i pytania, które już umiesz: pytanie z quizu bez żadnej pomyłki albo zadanie,
          które pamiętasz tak dobrze, że następna powtórka jest dopiero za 3 tygodnie lub później.</li>
        <li>Gdy pomylisz się w powtórce, zielona część może się skrócić. Urośnie znowu, gdy to powtórzysz.</li>
      </ul>
    </details>
  );
}

/** Ramka z paskiem na górę strony. */
export function PanelMaterialu({ lekcje, tytul }: { lekcje: MaterialLekcji[]; tytul: string }) {
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 font-bold">{tytul}</h2>
      <PasekMaterialu lekcje={lekcje} nazwa={tytul} />
      <JakLiczymyMaterial />
    </section>
  );
}
