import type { DoZapamietania } from "@/lib/typy";
import Md from "./Md";

const ETYKIETY: Record<DoZapamietania["kind"], { tekst: string; styl: string }> = {
  "brak-na-karcie": { tekst: "Nie ma tego na karcie wzorów", styl: "bg-rose-700 text-white" },
  rozumienie: { tekst: "Wzór jest na karcie, ale musisz to rozumieć", styl: "bg-white text-rose-900 ring-1 ring-rose-300" },
};

/** Ramka „Ważne! Zapamiętaj” pod teorią sekcji: to, czego karta wzorów CKE nie podpowie na egzaminie. */
export default function Zapamietaj({ punkty }: { punkty: DoZapamietania[] }) {
  const grupy = (["brak-na-karcie", "rozumienie"] as const)
    .map((kind) => ({ kind, punkty: punkty.filter((p) => p.kind === kind) }))
    .filter((g) => g.punkty.length > 0);
  return (
    <aside aria-label="Ważne, zapamiętaj" className="my-6 rounded-xl border-2 border-rose-300 bg-rose-50 p-4 sm:p-5">
      <p className="text-lg font-bold text-rose-900" style={{ margin: 0 }}><span aria-hidden>📌</span> Ważne! Zapamiętaj</p>
      {grupy.map((g) => (
        <div key={g.kind} className="mt-4">
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${ETYKIETY[g.kind].styl}`}>{ETYKIETY[g.kind].tekst}</span>
          <ul className="mt-1 text-slate-900">
            {g.punkty.map((p) => (
              <li key={p.text} data-pole={`remember[${punkty.indexOf(p)}]`} className="leading-relaxed" style={{ marginTop: "0.5rem" }}><Md inline>{p.text}</Md></li>
            ))}
          </ul>
        </div>
      ))}
    </aside>
  );
}
