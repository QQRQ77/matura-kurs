// Pytania teorii (quiz ABCD): wzory z katalogów `formulas` lekcji (bez powtórzeń między lekcjami) i pytania napisane ręcznie.
import { fiszkiReczne, type FiszkaReczna } from "@/content/fiszki";
import { lekcje } from "@/content/lekcje";
import { idPowtorki } from "./idPowtorki";

type FiszkaWzoru = { id: string; lekcje: string[]; temat: string; rodzaj: "wzor"; nazwa: string; tex: string; note?: string;
  /** odpowiedzi ABCD (wzory w LaTeX-u) i indeks dobrej */
  opcje: string[]; poprawna: number };
export type Fiszka = FiszkaWzoru | FiszkaReczna;

/** Temat lekcji do podpisu fiszki: tytuł pełnej lekcji, a gdy jej nie ma – lekcji ścieżki. */
const tematLekcji = (id: string) => lekcje.find((l) => l.id === id)?.title.replace(/ na maturze$/, "") ?? "";

const klucz = (tex: string) => tex.replace(/\s+/g, "");

/** Wszystkie fiszki kursu. Wzór występujący w kilku lekcjach to jedna fiszka (id z pierwszej lekcji w rejestrze). */
export function wszystkieFiszki(): Fiszka[] {
  const wzory = new Map<string, FiszkaWzoru>();
  for (const l of lekcje) {
    if (l.arkusz) continue; // wzory z arkuszy powtarzają się z lekcji, a ich dział jest przypadkowy
    for (const [k, w] of Object.entries(l.formulas ?? {})) {
      const kl = klucz(w.tex);
      const jest = wzory.get(kl);
      if (jest) {
        if (!jest.lekcje.includes(l.id)) jest.lekcje.push(l.id);
        continue;
      }
      wzory.set(kl, { id: idPowtorki(l.id, "f", k), lekcje: [l.id], temat: tematLekcji(l.id), rodzaj: "wzor", nazwa: w.name, tex: w.tex, note: w.note, opcje: [], poprawna: 0 });
    }
  }
  // Błędne odpowiedzi: inne wzory z tych samych lekcji (gdy za mało – z całego kursu), wybierane na stałe po id.
  const lista = [...wzory.values()];
  for (const f of lista) {
    const bliskie = lista.filter((g) => g !== f && g.lekcje.some((l) => f.lekcje.includes(l)));
    const pula = bliskie.length >= 3 ? bliskie : [...bliskie, ...lista.filter((g) => g !== f && !bliskie.includes(g))];
    const zle = potasuj(pula, f.id).slice(0, 3).map((g) => g.tex);
    const opcje = potasuj([f.tex, ...zle], f.id + "#o");
    f.opcje = opcje;
    f.poprawna = opcje.indexOf(f.tex);
  }
  const reczne: Fiszka[] = fiszkiReczne.map((f) => ({ ...f, id: idPowtorki(f.lekcje[0], "t", f.id) }));
  return przeplec([...wzory.values(), ...reczne]);
}

/** Kolejność nowych fiszek: lekcja po lekcji, a w lekcji na przemian wzory i fiszki pojęć/pułapek (żeby nie było 15 wzorów z rzędu). */
function przeplec(fiszki: Fiszka[]): Fiszka[] {
  const kolejnosc = lekcje.map((l) => l.id);
  const grupy = new Map<string, { wzory: Fiszka[]; inne: Fiszka[] }>();
  for (const f of fiszki) {
    const g = grupy.get(f.lekcje[0]) ?? { wzory: [], inne: [] };
    (f.rodzaj === "wzor" ? g.wzory : g.inne).push(f);
    grupy.set(f.lekcje[0], g);
  }
  return [...grupy.entries()]
    .sort((a, b) => kolejnosc.indexOf(a[0]) - kolejnosc.indexOf(b[0]))
    .flatMap(([, { wzory, inne }]) => {
      const wynik: Fiszka[] = [];
      for (let i = 0; i < Math.max(wzory.length, inne.length); i++) {
        if (wzory[i]) wynik.push(wzory[i]);
        if (inne[i]) wynik.push(inne[i]);
      }
      return wynik;
    });
}

/** Liczba z tekstu (FNV-1a) – do losowania na stałe. */
function skrot(t: string) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Tasowanie zawsze takie samo dla tego samego klucza (kolejność odpowiedzi nie zmienia się między wizytami). */
export function potasuj<T>(t: T[], klucz: string): T[] {
  const a = [...t];
  let x = skrot(klucz) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Lista dla przeglądarki: tylko id i lekcje (żeby policzyć, które fiszki są już dostępne). */
export const fiszkiSpis = () => wszystkieFiszki().map((f) => ({ id: f.id, lekcje: f.lekcje }));
export type FiszkaSpis = ReturnType<typeof fiszkiSpis>[number];
