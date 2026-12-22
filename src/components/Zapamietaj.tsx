import type { DoZapamietania } from "@/lib/typy";
import Md from "./Md";

const ETYKIETY: Record<DoZapamietania["kind"], { tekst: string; styl: string }> = {
  "brak-na-karcie": { tekst: "Nie ma tego na karcie wzorów", styl: "bg-rose-700 text-white" },
  rozumienie: { tekst: "Wzór jest na karcie, ale musisz to rozumieć", styl: "bg-white text-rose-900 ring-1 ring-rose-300" },
};

/** Ramka „Ważne! Zapamiętaj” pod teorią sekcji: to, czego karta wzorów CKE nie podpowie na egzaminie. */
export default function Zapamietaj({ punkty }: { punkty: DoZapamietania[] }) {
  return (
    <aside aria-label="Ważne, zapamiętaj" className="my-6 rounded-xl border-2 border-rose-300 bg-rose-50 p-4 sm:p-5">
      <p className="text-lg font-bold text-rose-900" style={{ margin: 0 }}><span aria-hidden>📌</span> Ważne! Zapamiętaj</p>
      <ul className="mt-3 space-y-4" style={{ listStyle: "none", paddingLeft: 0 }}>
        {punkty.map((p, i) => (
          <li key={i}>
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${ETYKIETY[p.kind].styl}`}>{ETYKIETY[p.kind].tekst}</span>
            <div className="mt-1.5 leading-relaxed text-slate-900"><Md inline>{p.text}</Md></div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
