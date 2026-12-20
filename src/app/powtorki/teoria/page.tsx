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
      <h1 className="text-3xl font-bold">Fiszki: wzory, pojęcia i pułapki</h1>
      <p className="mb-6 mt-2 text-slate-600">
        Przy każdej fiszce najpierw spróbuj sobie przypomnieć odpowiedź, dopiero potem ją odsłoń i uczciwie oceń.
        Fiszki, które pamiętasz, wracają coraz rzadziej, a te, których nie pamiętasz, częściej.
      </p>
      <SesjaPowtorki lekcjaId="teoria" elementy={elementyTeorii()} lekcje={[]} teoria={fiszkiSpis()} />
    </div>
  );
}
