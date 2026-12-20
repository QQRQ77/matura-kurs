// Fiszki teorii wyrenderowane na serwerze (KaTeX) do sesji powtórki teorii.
import Fiszka from "@/components/powtorki/Fiszka";
import Md from "@/components/Md";
import { DZIALY_KARTY, NIE_MA_NA_KARCIE } from "@/content/fiszki";
import type { ElementPowtorki } from "./elementyPowtorek";
import { wszystkieFiszki } from "./fiszki";

export function elementyTeorii(): ElementPowtorki[] {
  return wszystkieFiszki().map((f) => {
    let widok;
    switch (f.rodzaj) {
      case "wzor":
        widok = (
          <Fiszka id={f.id} etykieta={`Wzór · ${f.temat}`}
            przod={<>Jak wygląda wzór: <b><Md inline>{f.nazwa}</Md></b>?</>}
            tyl={
              <>
                <div className="overflow-x-auto py-1 text-lg"><Md inline>{`$\\displaystyle ${f.tex}$`}</Md></div>
                {f.note && <p className="mt-2 text-slate-700"><b>Słowami:</b> <Md inline>{f.note}</Md></p>}
              </>
            } />
        );
        break;
      case "pojecie":
        widok = <Fiszka id={f.id} etykieta={`Pojęcie · ${f.temat}`} przod={<Md inline>{f.przod}</Md>} tyl={<Md inline>{f.tyl}</Md>} />;
        break;
      case "pulapka":
        widok = (
          <Fiszka id={f.id} etykieta={`Prawda czy fałsz? · ${f.temat}`} przod={<Md inline>{f.przod}</Md>}
            opcje={["Prawda", "Fałsz"]} poprawna={f.prawda ? 0 : 1} tyl={<Md inline>{f.tyl}</Md>} />
        );
        break;
      case "karta":
        widok = (
          <Fiszka id={f.id} etykieta="Karta wzorów CKE" przod={<Md inline>{f.przod}</Md>}
            opcje={f.opcje.map((d) => (d === null ? NIE_MA_NA_KARCIE : `${d}. ${DZIALY_KARTY[d - 1]}`))}
            poprawna={f.opcje.indexOf(f.dzial)} tyl={<Md inline>{f.tyl}</Md>} />
        );
        break;
    }
    return { id: f.id, widok };
  });
}
