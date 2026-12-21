"use client";

import { useState, type ReactNode } from "react";
import Prowadzone, { liczba, type EtapWidok } from "./Prowadzone";
import { PrzyciskRysunku, PrzyciskWzorow, RamkaRysunku, RamkaWzorow } from "./PokazRysunek";
import TerminPowtorki from "./powtorki/TerminPowtorki";
import { useOcena, type Wpis } from "@/lib/powtorki";

const LITERY = ["A", "B", "C", "D"] as const;

function Ramka({ meta, tresc, children, wpis = null }: { meta: Meta; tresc: ReactNode; children: ReactNode; wpis?: Wpis | null }) {
  const [rysunek, setRysunek] = useState(false);
  const [wzory, setWzory] = useState(false);
  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
        <Naglowek {...meta} />
        {(meta.pomoc || meta.rysunek || meta.wzory) && (
          <span className="ml-auto flex flex-wrap gap-2">
            {meta.rysunek && <PrzyciskRysunku widoczny={rysunek} onClick={() => setRysunek((v) => !v)} />}
            {meta.wzory && <PrzyciskWzorow widoczny={wzory} onClick={() => setWzory((v) => !v)} />}
            {meta.pomoc}
          </span>
        )}
      </div>
      <div className="mb-4 font-medium">{tresc}</div>
      {wzory && meta.wzory && <RamkaWzorow>{meta.wzory}</RamkaWzorow>}
      {rysunek && meta.rysunek && <RamkaRysunku>{meta.rysunek}</RamkaRysunku>}
      {children}
      <TerminPowtorki wpis={wpis} id={meta.idPowtorki} className="mt-3" />
    </div>
  );
}

function Informacja({ dobrze, tytul, children, onReset }: { dobrze: boolean; tytul: string; children: ReactNode; onReset: () => void }) {
  return (
    <div role="status" className={`mt-4 rounded-lg p-4 ${dobrze ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
      <p className="font-semibold">{tytul}</p>
      <div className="mt-1">{children}</div>
      <button type="button" onClick={onReset} className="mt-3 text-sm font-medium underline">
        Spróbuj ponownie
      </button>
    </div>
  );
}

export type Meta = {
  numer: number;
  punkty: number;
  trudnosc: number;
  uwaga?: ReactNode;
  /** dodatkowa pomoc w nagłówku, np. przycisk z tabelą wartości sin, cos, tg */
  pomoc?: ReactNode;
  /** rysunek pomocniczy pokazywany przyciskiem „Pokaż rysunek” */
  rysunek?: ReactNode;
  /** wzory potrzebne w zadaniu, pokazywane przyciskiem „Pokaż wzory” */
  wzory?: ReactNode;
  /** id w systemie powtórek – wynik rozwiązania zapisuje się i wyznacza termin następnej powtórki */
  idPowtorki?: string;
  /** napis zamiast „Zadanie N” (np. w powtórkach: „Zadanie 4 z lekcji”) */
  etykieta?: string;
};

function Naglowek({ numer, punkty, trudnosc, uwaga, etykieta }: Meta) {
  return (
    <>
      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{etykieta ?? `Zadanie ${numer}`}</span>
      <span>{punkty} pkt</span>
      <span title="Trudność">{"●".repeat(trudnosc)}{"○".repeat(Math.max(0, 3 - trudnosc))}</span>
      {uwaga && <span className="font-normal italic">{uwaga}</span>}
    </>
  );
}

/** Zadanie zamknięte ABCD z natychmiastową informacją zwrotną. */
export function Zamkniete(props: Meta & { tresc: ReactNode; opcje: Record<string, ReactNode>; poprawna: string; wyjasnienie: ReactNode }) {
  const [wybrana, setWybrana] = useState<string | null>(null);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  const sprawdzone = wybrana !== null;
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      <div className="grid gap-2 sm:grid-cols-2">
        {LITERY.map((l) => {
          let styl = "border-slate-300 hover:border-indigo-400 hover:bg-indigo-50";
          if (sprawdzone && l === props.poprawna) styl = "border-emerald-500 bg-emerald-50";
          else if (sprawdzone && l === wybrana) styl = "border-rose-500 bg-rose-50";
          else if (sprawdzone) styl = "border-slate-200 opacity-60";
          return (
            <button key={l} type="button" disabled={sprawdzone} onClick={() => { setWybrana(l); ocen(l === props.poprawna ? 1 : 0); }}
              className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition ${styl}`}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold">{l}</span>
              <span className="min-w-0 flex-1">{props.opcje[l]}</span>
            </button>
          );
        })}
      </div>
      {sprawdzone && (
        <Informacja dobrze={wybrana === props.poprawna} onReset={() => setWybrana(null)}
          tytul={wybrana === props.poprawna ? "Dobrze!" : `Niestety nie. Poprawna odpowiedź to ${props.poprawna}.`}>
          {props.wyjasnienie}
        </Informacja>
      )}
    </Ramka>
  );
}

/** Zadanie z odpowiedzią liczbową (akceptuje przecinek i kropkę). */
export function Liczbowe(props: Meta & { tresc: ReactNode; odpowiedz: number; odpowiedzTex: ReactNode; wyjasnienie: ReactNode }) {
  const [wpis, setWpis] = useState("");
  const [wynik, setWynik] = useState<boolean | null>(null);
  const ocena = useOcena(props.idPowtorki);
  const sprawdz = () => {
    const x = liczba(wpis);
    const dobrze = x !== null && Math.abs(x - props.odpowiedz) < 1e-6;
    setWynik(dobrze);
    ocena.ocen(dobrze ? 1 : 0);
  };
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={ocena.wpis}>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); sprawdz(); }}>
        <input value={wpis} onChange={(e) => setWpis(e.target.value)} disabled={wynik !== null} inputMode="decimal"
          placeholder="Twoja odpowiedź" aria-label="Twoja odpowiedź"
          className="w-48 rounded-lg border-2 border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none" />
        <button type="submit" disabled={wynik !== null} className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
          Sprawdź
        </button>
      </form>
      {wynik !== null && (
        <Informacja dobrze={wynik} tytul={wynik ? "Dobrze!" : "Niestety nie."} onReset={() => { setWpis(""); setWynik(null); }}>
          {!wynik && <div className="mb-1">Poprawna odpowiedź: {props.odpowiedzTex}</div>}
          {props.wyjasnienie}
        </Informacja>
      )}
    </Ramka>
  );
}

/** Zadanie otwarte: uczeń rozwiązuje na kartce, odsłania rozwiązanie i sam przyznaje punkty wg kryteriów CKE. */
export function Otwarte(props: Meta & { tresc: ReactNode; kroki: ReactNode[]; odpowiedz: ReactNode; kryteria: { punkty: number; opis: ReactNode }[]; etapy?: EtapWidok[] }) {
  const [odsloniete, setOdsloniete] = useState(false);
  const [ocena, setOcena] = useState<number | null>(null);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  const przycisk = (napis: string) => (
    <button type="button" onClick={() => setOdsloniete(true)} className="rounded-lg border-2 border-indigo-700 px-4 py-2 font-semibold text-indigo-700">
      {napis}
    </button>
  );
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      {props.etapy && (
        <div className="mb-4">
          <Prowadzone etapy={props.etapy} onKoniec={(s) => ocen(s / props.etapy!.length)} naKoniec={() => !odsloniete && przycisk("Sprawdź całe rozwiązanie i oceń się")} />
        </div>
      )}
      {!odsloniete ? (
        !props.etapy && przycisk("Rozwiązałem na kartce, pokaż rozwiązanie")
      ) : (
        <div className="space-y-4">
          <ol className="list-decimal space-y-3 pl-6">{props.kroki.map((k, i) => <li key={i}>{k}</li>)}</ol>
          <div className="font-semibold">Odpowiedź: {props.odpowiedz}</div>
          <fieldset className="rounded-lg bg-slate-50 p-4">
            <legend className="px-1 text-sm font-semibold">Oceń się jak egzaminator CKE</legend>
            {[{ punkty: 0, opis: <>Brak postępu lub błędna metoda.</> }, ...props.kryteria].map((k) => (
              <label key={k.punkty} className="flex cursor-pointer gap-3 py-1">
                <input type="radio" name={`ocena-${props.numer}`} checked={ocena === k.punkty} onChange={() => { setOcena(k.punkty); ocen(props.punkty ? k.punkty / props.punkty : 0, true); }} />
                <span><b>{k.punkty} pkt</b> – {k.opis}</span>
              </label>
            ))}
            {ocena !== null && <p className="mt-2 text-sm font-semibold text-indigo-800">Twój wynik: {ocena} / {props.punkty} pkt</p>}
          </fieldset>
        </div>
      )}
    </Ramka>
  );
}

/** Zadanie w sprawdzianie modułu: tylko kroki prowadzone, a po nich pełne rozwiązanie do wglądu. */
export function ZadanieSprawdzianu(props: Meta & { tresc: ReactNode; etapy: EtapWidok[]; kroki: ReactNode[]; odpowiedz: ReactNode; onKoniec?: (samodzielnie: number) => void }) {
  const [odsloniete, setOdsloniete] = useState(false);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      <Prowadzone etapy={props.etapy} bezWstepu onKoniec={(s) => { ocen(props.etapy.length ? s / props.etapy.length : 0); props.onKoniec?.(s); }}
        naKoniec={() => !odsloniete && (
          <button type="button" onClick={() => setOdsloniete(true)} className="rounded-lg border-2 border-indigo-700 px-4 py-2 font-semibold text-indigo-700">
            Pokaż całe rozwiązanie
          </button>
        )} />
      {odsloniete && (
        <div className="mt-4 space-y-3">
          <ol className="list-decimal space-y-3 pl-6">{props.kroki.map((k, i) => <li key={i}>{k}</li>)}</ol>
          <div className="font-semibold">Odpowiedź: {props.odpowiedz}</div>
        </div>
      )}
    </Ramka>
  );
}
