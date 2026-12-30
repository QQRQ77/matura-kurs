// Pytania teorii (quiz ABCD) wyrenderowane na serwerze (KaTeX) do sesji powtórki teorii.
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
            przod={<>Który wzór to: <b><Md inline>{f.nazwa}</Md></b>?</>}
            opcje={f.opcje.map((t, j) => <span key={j} className="block overflow-x-auto py-0.5"><Md inline>{`$\\displaystyle ${t}$`}</Md></span>)}
            poprawna={f.poprawna}
            tyl={f.note ? <><b>Słowami:</b> <Md inline>{f.note}</Md></> : <>To wzór: <Md inline>{`$${f.tex}$`}</Md></>} />
        );
        break;
      case "pytanie": {
        const opcje = [f.dobra, ...f.zle]; // kolejność na ekranie losuje Fiszka
        widok = (
          <Fiszka id={f.id} etykieta={f.temat} przod={<Md inline>{f.przod}</Md>}
            opcje={opcje.map((o, j) => <Md inline key={j}>{o}</Md>)} poprawna={opcje.indexOf(f.dobra)} tyl={<Md inline>{f.tyl}</Md>} />
        );
        break;
      }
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
