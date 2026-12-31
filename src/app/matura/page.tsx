import type { Metadata } from "next";
import Link from "next/link";
import ZnaczekArkusza from "@/components/arkusz/ZnaczekArkusza";
import { BanerDiagnozy, ZnaczekKroku } from "@/components/diagnoza/WynikNaSciezce";
import { PanelMaterialu } from "@/components/postepy/PasekMaterialu";
import { KropkaOpanowania, LegendaOpanowania, PasekOpanowania } from "@/components/powtorki/Opanowanie";
import { doOpanowania, etapy, lekcjaPoId, materialSciezki, moduly, sciezka } from "@/lib/kurs";

export const metadata: Metadata = { title: "Ścieżka maturalna" };

export default function MaturaPage() {
  const godziny = sciezka.reduce((s, k) => s + k.godziny, 0);
  const punkty = sciezka.reduce((s, k) => s + (k.punkty ?? 0), 0);
  const diagnoza = lekcjaPoId("matura-diagnoza");
  return (
    <div>
      <h1 className="text-3xl font-bold">Ścieżka maturalna</h1>
      <p className="mt-2 text-slate-600">
        Najkrótsza droga do zdania matury podstawowej na około 50%. Uczysz się tylko tych typów zadań, które dają
        najwięcej punktów, od najłatwiejszych do trudniejszych. Razem około {godziny} godzin i około {String(punkty).replace(".", ",")} pkt
        z 50. Wszystko z podstawy programowej znajdziesz w części{" "}
        <Link href="/moduly" className="font-semibold text-indigo-700 hover:underline">Cały materiał</Link>.
      </p>

      <PanelMaterialu lekcje={materialSciezki()} tytul="Twój postęp na ścieżce maturalnej" />

      {diagnoza && <BanerDiagnozy kroki={sciezka.map((k) => ({ numer: k.numer, tytul: k.tytul }))} href={diagnoza.href} />}

      <LegendaOpanowania />

      <ol className="mt-6 grid gap-4">
        {sciezka.map((k, i) => {
          const lekcje = k.lekcje.map(lekcjaPoId).filter((x) => x !== undefined);
          return (
            <li key={k.numer}>
              {k.etap && k.etap !== sciezka[i - 1]?.etap && (
                <div className="mb-3 mt-4">
                  <p className="text-lg font-bold text-indigo-800">{etapy[k.etap].tytul}</p>
                  <p className="text-sm text-slate-600">{etapy[k.etap].opis}</p>
                </div>
              )}
              {!k.etap && sciezka[i - 1]?.etap && <div className="mt-4" />}
              <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                  {k.numer}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-bold">{k.tytul} <ZnaczekKroku numer={k.numer} /></p>
                  <p className="text-slate-600">{k.opis}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    ok. {k.godziny} h{k.punkty !== undefined && <> · cel: ok. {String(k.punkty).replace(".", ",")} pkt na maturze</>}
                  </p>
                  {lekcje.length > 0 && <PasekOpanowania lekcje={doOpanowania(lekcje.map((l) => l.lekcja))} className="mt-3" />}
                  {lekcje.length > 0 ? (
                    <ul className="mt-3 flex flex-col gap-2">
                      {lekcje.map((l) => (
                        <li key={l.lekcja.id} className="flex flex-wrap items-center gap-2">
                          <Link href={l.href} className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800">
                            <span className="rounded-full bg-white p-0.5 leading-none"><KropkaOpanowania lekcje={doOpanowania([l.lekcja])} /></span>
                            {l.lekcja.title} →
                          </Link>
                          {l.lekcja.arkusz && <ZnaczekArkusza id={l.lekcja.id} />}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm italic text-slate-500">Lekcje w przygotowaniu.</p>
                  )}
                  {k.dzialy.length > 0 && (
                    <p className="mt-2 text-xs text-slate-500">
                      Z działów:{" "}
                      {k.dzialy.map((slug, j) => {
                        const m = moduly.find((x) => x.slug === slug);
                        return m && (
                          <span key={slug}>
                            {j > 0 && ", "}
                            <Link href={`/moduly/${m.slug}`} className="hover:text-indigo-700 hover:underline">{m.tytul}</Link>
                          </span>
                        );
                      })}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
