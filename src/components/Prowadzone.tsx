"use client";

import { useState, type ReactNode } from "react";

const LITERY = ["A", "B", "C", "D"];

export type EtapWidok = {
  pytanie: ReactNode;
  wyjasnienie: ReactNode;
  /** krok z pełnego rozwiązania, pokazywany po „Pokaż ten krok” */
  krok?: ReactNode;
} & (
  | { rodzaj: "wybor"; opcje: ReactNode[]; poprawna: number; obrazki: boolean }
  | { rodzaj: "liczba"; poprawna: number; przed?: ReactNode; po?: ReactNode; tolerancja?: number }
);

type Stan = { proby: number; wynik: "dobrze" | "pokazane" | null; wybrana?: number };

/** Odczytuje liczbę wpisaną przez ucznia: przecinek lub kropka, także ułamek a/b. */
export function liczba(tekst: string): number | null {
  const t = tekst.replace(/\s/g, "").replace(/,/g, ".").replace(/\u2212/g, "-");
  if (t === "") return null;
  const u = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  const x = u ? Number(u[1]) / Number(u[2]) : Number(t);
  return Number.isFinite(x) ? x : null;
}

function Etap({ e, nr, stan, onStan }: { e: EtapWidok; nr: number; stan: Stan; onStan: (s: Stan) => void }) {
  const [wpis, setWpis] = useState("");
  const [blad, setBlad] = useState<string | null>(null);
  const zamkniety = stan.wynik !== null;

  const sprawdzLiczbe = () => {
    if (e.rodzaj !== "liczba") return;
    const x = liczba(wpis);
    if (x === null) return setBlad("Wpisz liczbę, np. 12 albo 2,5.");
    if (Math.abs(x - e.poprawna) <= (e.tolerancja ?? 1e-6)) {
      setBlad(null);
      onStan({ ...stan, proby: stan.proby + 1, wynik: "dobrze" });
    } else {
      setBlad("Jeszcze nie. Sprawdź rachunek na kartce i spróbuj ponownie.");
      onStan({ ...stan, proby: stan.proby + 1 });
    }
  };
  const wybierz = (j: number) => {
    if (e.rodzaj !== "wybor") return;
    if (j === e.poprawna) {
      setBlad(null);
      onStan({ proby: stan.proby + 1, wynik: "dobrze", wybrana: j });
    } else {
      setBlad(`Odpowiedź ${LITERY[j]} nie pasuje. Przeczytaj treść jeszcze raz i spróbuj ponownie.`);
      onStan({ ...stan, proby: stan.proby + 1, wybrana: j });
    }
  };

  return (
    <li className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="font-medium">
        <span className="mr-1 text-indigo-700">Krok {nr}.</span> {e.pytanie}
      </p>

      {e.rodzaj === "wybor" ? (
        <div className={`mt-3 grid gap-2 ${e.obrazki ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {e.opcje.map((o, j) => {
            let styl = "border-slate-300 bg-white hover:border-indigo-400";
            if (zamkniety && j === e.poprawna) styl = "border-emerald-500 bg-emerald-50";
            else if (j === stan.wybrana && j !== e.poprawna) styl = "border-rose-400 bg-rose-50";
            else if (zamkniety) styl = "border-slate-200 bg-white opacity-60";
            return (
              <button key={j} type="button" disabled={zamkniety} onClick={() => wybierz(j)}
                className={`flex gap-2 rounded-lg border-2 p-2 text-left transition ${e.obrazki ? "flex-col items-center" : "items-center"} ${styl}`}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{LITERY[j]}</span>
                <span className="w-full">{o}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={(ev) => { ev.preventDefault(); sprawdzLiczbe(); }}>
          {e.przed}
          <input value={zamkniety && stan.wynik === "pokazane" ? String(e.poprawna).replace(".", ",") : wpis}
            onChange={(ev) => setWpis(ev.target.value)} disabled={zamkniety} inputMode="decimal" aria-label={`Wynik kroku ${nr}`}
            className={`w-28 rounded-lg border-2 px-3 py-1.5 focus:border-indigo-500 focus:outline-none ${zamkniety ? "border-emerald-500 bg-emerald-50" : "border-slate-300 bg-white"}`} />
          {e.po}
          {!zamkniety && (
            <button type="submit" className="rounded-lg bg-indigo-700 px-4 py-1.5 font-semibold text-white">Sprawdź</button>
          )}
        </form>
      )}

      {!zamkniety && blad && (
        <div role="status" className="mt-3 flex flex-wrap items-center gap-3 rounded-md bg-rose-50 p-3 text-sm text-rose-900">
          <span>{blad}</span>
          {stan.proby >= 1 && (
            <button type="button" onClick={() => onStan({ ...stan, wynik: "pokazane" })}
              className="ml-auto rounded-md border border-rose-300 bg-white px-2 py-1 text-xs font-semibold text-rose-800">
              Nie wiem, pokaż ten krok
            </button>
          )}
        </div>
      )}

      {zamkniety && (
        <div role="status" className={`mt-3 rounded-md p-3 text-sm ${stan.wynik === "dobrze" ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          <b>{stan.wynik === "dobrze" ? (stan.proby === 1 ? "Dobrze! " : "Dobrze, za kolejnym razem. ") : "Tak należało to zrobić: "}</b>
          {stan.wynik === "pokazane" && e.krok ? <div className="mt-1">{e.krok}</div> : e.wyjasnienie}
        </div>
      )}
    </li>
  );
}

/** Rozwiązanie prowadzone: kolejne kroki odblokowują się po poprawnej odpowiedzi albo po „Pokaż ten krok”. */
export default function Prowadzone({ etapy, naKoniec, onKoniec, bezWstepu = false }: { etapy: EtapWidok[]; naKoniec: (samodzielnie: number) => ReactNode; onKoniec?: (samodzielnie: number) => void; bezWstepu?: boolean }) {
  const [stany, setStany] = useState<Stan[]>(() => etapy.map(() => ({ proby: 0, wynik: null })));
  const ile = stany.findIndex((s) => s.wynik === null);
  const widoczne = ile === -1 ? etapy.length : ile + 1;
  const samodzielnie = stany.filter((s) => s.wynik === "dobrze" && s.proby === 1).length;
  const [start, setStart] = useState(false);

  if (!start)
    return (
      <div className="rounded-lg bg-indigo-50 p-4 text-indigo-900">
        <p className="text-sm">
          ✍️ Najpierw rozwiąż zadanie na kartce. Gdy skończysz, sprawdź wyniki kolejnych kroków.
        </p>
        <button type="button" onClick={() => setStart(true)}
          className="mt-3 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">
          Sprawdź wyniki
        </button>
      </div>
    );

  return (
    <div>
      {!bezWstepu && <p className="mb-3 text-sm text-slate-600">
        Wpisuj wyniki kolejnych kroków z kartki. Każdy krok sprawdzimy od razu, a całe rozwiązanie zobaczysz na końcu.
      </p>}
      <ol className="space-y-3" style={{ listStyle: "none", paddingLeft: 0 }}>
        {etapy.slice(0, widoczne).map((e, i) => (
          <Etap key={i} e={e} nr={i + 1} stan={stany[i]} onStan={(s) => {
            const nowe = stany.map((x, k) => (k === i ? s : x));
            setStany(nowe);
            if (s.wynik !== null && nowe.every((x) => x.wynik !== null))
              onKoniec?.(nowe.filter((x) => x.wynik === "dobrze" && x.proby === 1).length);
          }} />
        ))}
      </ol>
      {ile === -1 && (
        <div className="mt-4">
          <p className="mb-3 font-semibold">
            Samodzielnie i za pierwszym razem: {samodzielnie} z {etapy.length} kroków.
          </p>
          {naKoniec(samodzielnie)}
        </div>
      )}
    </div>
  );
}
