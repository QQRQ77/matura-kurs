import type { Metadata } from "next";
import Link from "next/link";
import SesjaPowtorki from "@/components/powtorki/SesjaPowtorki";
import { elementyTeorii } from "@/lib/elementyTeorii";
import { fiszkiSpis } from "@/lib/fiszki";

export const metadata: Metadata = { title: "Powtórka teorii" };

export default function PowtorkaTeoriiPage() {
  return (
    <div>
      <Link href="/powtorki" className="text-sm text-indigo-700 hover:underline">← Wszystkie powtórki</Link>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-teal-700">Powtórka teorii</p>
      <h1 className="text-3xl font-bold">Quiz z teorii: wzory, pojęcia i pułapki</h1>
      <p className="mb-6 mt-2 text-slate-600">
        Przy każdym pytaniu wybierz jedną z czterech odpowiedzi. Pytania, na które odpowiadasz dobrze, wracają coraz rzadziej,
        a te z błędną odpowiedzią częściej, aż je zapamiętasz.
      </p>
      <SesjaPowtorki lekcjaId="teoria" elementy={elementyTeorii()} lekcje={[]} teoria={fiszkiSpis()} />
    </div>
  );
}
