// Zadania z bazy sprawdzianu (pole bank lekcji) przygotowane do komponentu Sprawdzian.
import { KrokWidok, ListaWzorow, etapWidok, maTryg, przyciskTryg } from "@/components/LekcjaWidok";
import Md from "@/components/Md";
import { idPowtorki } from "@/lib/idPowtorki";
import type { ZadanieBazy } from "@/components/Sprawdzian";
import Szkic from "@/components/Szkic";
import type { Lekcja } from "./typy";

export function zadaniaBazy(lekcje: Lekcja[]): ZadanieBazy[] {
  return lekcje.flatMap((l) =>
    (l.bank ?? []).map((z) => ({
      id: `${l.id}/${z.id}`,
      meta: {
        idPowtorki: idPowtorki(l.id, "b", z.id),
        punkty: z.points,
        trudnosc: z.difficulty,
        uwaga: z.note && <Md inline>{z.note}</Md>,
        pomoc: maTryg(z) ? przyciskTryg : undefined,
        rysunek: z.sketch && <Szkic szkic={z.sketch} />,
        wzory: z.formulas?.length ? <ListaWzorow klucze={z.formulas} katalog={l.formulas} /> : undefined,
      },
      tresc: <Md>{z.problem}</Md>,
      etapy: (z.guided ?? []).map((e) => etapWidok(e, z.solution)),
      kroki: z.solution.map((k, i) => <KrokWidok key={i} krok={k} />),
      odpowiedz: <Md inline>{z.answer}</Md>,
    })),
  );
}
