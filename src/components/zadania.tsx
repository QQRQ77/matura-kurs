"use client";

import { useId, useState, type ReactNode } from "react";
import Prowadzone, { klawiatura, liczba, pasuje, type EtapWidok } from "./Prowadzone";
import WynikKoncowy, { type PytanieWyniku } from "./WynikKoncowy";
import { PrzyciskRysunku, PrzyciskWzorow, RamkaRysunku, RamkaWzorow } from "./PokazRysunek";
import TerminPowtorki from "./powtorki/TerminPowtorki";
import { LITERY } from "@/lib/losowanie";
import { useLosowaKolejnosc } from "@/lib/useLosowaKolejnosc";
import { useOcena, type Wpis } from "@/lib/powtorki";

function Ramka({ meta, tresc, children, wpis = null }: { meta: Meta; tresc: ReactNode; children: ReactNode; wpis?: Wpis | null }) {
  const [rysunek, setRysunek] = useState(false);
  const [wzory, setWzory] = useState(false);
  return (
    <div data-m={meta.idPowtorki} data-czas="zadania" className="my-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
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
      <div data-pole="problem" className="mb-4 font-medium">{tresc}</div>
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
      <div data-pole="explanation" className="mt-1">{children}</div>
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
      {uwaga && <span data-pole="note" className="font-normal italic">{uwaga}</span>}
    </>
  );
}

/** Zadanie zamknięte ABCD z natychmiastową informacją zwrotną. */
export function Zamkniete(props: Meta & { tresc: ReactNode; opcje: Record<string, ReactNode>; poprawna: string; wyjasnienie: ReactNode }) {
  const [wybrana, setWybrana] = useState<string | null>(null);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  const klucze = Object.keys(props.opcje);
  const { kolejnosc, przetasuj } = useLosowaKolejnosc(klucze.length);
  const sprawdzone = wybrana !== null;
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      <div className="grid gap-2 sm:grid-cols-2">
        {kolejnosc.map((k, nr) => {
          const l = klucze[k];
          let styl = "border-slate-300 hover:border-indigo-400 hover:bg-indigo-50";
          if (sprawdzone && l === props.poprawna) styl = "border-emerald-500 bg-emerald-50";
          else if (sprawdzone && l === wybrana) styl = "border-rose-500 bg-rose-50";
          else if (sprawdzone) styl = "border-slate-200 opacity-60";
          return (
            <button key={l} data-pole={`options.${l}`} type="button" disabled={sprawdzone} onClick={() => { setWybrana(l); ocen(l === props.poprawna ? 1 : 0); }}
              className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition ${styl}`}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold">{LITERY[nr]}</span>
              <span className="min-w-0 flex-1">{props.opcje[l]}</span>
            </button>
          );
        })}
      </div>
      {sprawdzone && (
        <Informacja dobrze={wybrana === props.poprawna} onReset={() => { setWybrana(null); przetasuj(); }}
          tytul={wybrana === props.poprawna ? "Dobrze!" : `Niestety nie. Poprawna odpowiedź to ${LITERY[kolejnosc.indexOf(klucze.indexOf(props.poprawna))]}.`}>
          {props.wyjasnienie}
        </Informacja>
      )}
    </Ramka>
  );
}

/** Przyciski P i F przy zdaniach. `oceny` (po sprawdzeniu) koloruje wybór i blokuje zmiany. */
export function WyborPF({ zdania, wybor, onWybor, sprawdzone = false }: { zdania: { tresc: ReactNode; prawda?: boolean }[]; wybor: (boolean | undefined)[]; onWybor?: (i: number, v: boolean) => void; sprawdzone?: boolean }) {
  return (
    <div className="space-y-2">
      {zdania.map((z, i) => (
        <div key={i} role="group" aria-label={`Zdanie ${i + 1}`} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <span data-pole={`statements[${i}].text`} className="min-w-0 flex-1">{z.tresc}</span>
          {[true, false].map((v) => {
            const wybrane = wybor[i] === v;
            const styl = sprawdzone && v === z.prawda ? "border-emerald-500 bg-emerald-50"
              : sprawdzone && wybrane ? "border-rose-500 bg-rose-50"
              : wybrane ? "border-indigo-700 bg-indigo-700 text-white" : "border-slate-300 bg-white hover:border-indigo-400";
            return (
              <button key={String(v)} type="button" disabled={sprawdzone} aria-pressed={wybrane} aria-label={v ? "Prawda" : "Fałsz"} onClick={() => onWybor?.(i, v)}
                className={`h-10 w-10 shrink-0 rounded-lg border-2 font-bold ${styl}`}>{v ? "P" : "F"}</button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Wybór dwóch odpowiedzi z A–F (albo sam podgląd). `kolejnosc` = numery odpowiedzi w kolejności na ekranie. Trzeci wybór zdejmuje najstarszy. */
export function WyborDwoch({ opcje, kolejnosc, wybor, onWybor, poprawne }: { opcje: Record<string, ReactNode>; kolejnosc: number[]; wybor: string[]; onWybor?: (w: string[]) => void; poprawne?: string[] }) {
  const klucze = Object.keys(opcje);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {kolejnosc.map((k, nr) => {
        const l = klucze[k];
        const wybrane = wybor.includes(l);
        const styl = poprawne?.includes(l) ? "border-emerald-500 bg-emerald-50"
          : poprawne && wybrane ? "border-rose-500 bg-rose-50"
          : poprawne ? "border-slate-200 opacity-60"
          : wybrane ? "border-indigo-700 bg-indigo-50" : "border-slate-300 bg-white hover:border-indigo-400";
        return (
          <button key={l} data-pole={`options.${l}`} type="button" disabled={Boolean(poprawne)} aria-pressed={wybrane}
            onClick={() => onWybor?.(wybrane ? wybor.filter((x) => x !== l) : [...wybor, l].slice(-2))}
            className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition ${styl}`}>
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-bold ${wybrane && !poprawne ? "bg-indigo-700 text-white" : "bg-slate-100"}`}>{LITERY[nr]}</span>
            <span className="min-w-0 flex-1">{opcje[l]}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Zadanie „prawda czy fałsz”. Punkt jest za wszystkie zdania razem. */
export function PrawdaFalsz(props: Meta & { tresc: ReactNode; zdania: { tresc: ReactNode; prawda: boolean }[]; wyjasnienie: ReactNode }) {
  const [wybor, setWybor] = useState<(boolean | undefined)[]>(() => props.zdania.map(() => undefined));
  const [sprawdzone, setSprawdzone] = useState(false);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  const dobrze = props.zdania.every((z, i) => wybor[i] === z.prawda);
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      <WyborPF zdania={props.zdania} wybor={wybor} sprawdzone={sprawdzone} onWybor={(i, v) => setWybor((w) => w.map((x, k) => (k === i ? v : x)))} />
      {!sprawdzone && (
        <button type="button" disabled={wybor.includes(undefined)} onClick={() => { setSprawdzone(true); ocen(dobrze ? 1 : 0); }}
          className="mt-3 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Sprawdź</button>
      )}
      {sprawdzone && (
        <Informacja dobrze={dobrze} tytul={dobrze ? "Dobrze!" : "Niestety nie. Punkt jest za wszystkie zdania razem."}
          onReset={() => { setSprawdzone(false); setWybor(props.zdania.map(() => undefined)); }}>{props.wyjasnienie}</Informacja>
      )}
    </Ramka>
  );
}

/** Zadanie „wybierz dwie odpowiedzi z sześciu”. */
export function DwieOdpowiedzi(props: Meta & { tresc: ReactNode; opcje: Record<string, ReactNode>; poprawne: string[]; wyjasnienie: ReactNode }) {
  const [wybor, setWybor] = useState<string[]>([]);
  const [sprawdzone, setSprawdzone] = useState(false);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  const klucze = Object.keys(props.opcje);
  const { kolejnosc, przetasuj } = useLosowaKolejnosc(klucze.length);
  const literyPoprawnych = props.poprawne.map((l) => LITERY[kolejnosc.indexOf(klucze.indexOf(l))]).sort();
  const trafione = wybor.filter((l) => props.poprawne.includes(l)).length;
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      <WyborDwoch opcje={props.opcje} kolejnosc={kolejnosc} wybor={wybor} onWybor={setWybor} poprawne={sprawdzone ? props.poprawne : undefined} />
      {!sprawdzone && (
        <button type="button" disabled={wybor.length < 2} onClick={() => { setSprawdzone(true); ocen(trafione / 2); }}
          className="mt-3 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Sprawdź</button>
      )}
      {sprawdzone && (
        <Informacja dobrze={trafione === 2} tytul={trafione === 2 ? "Dobrze!" : `Poprawne odpowiedzi to ${literyPoprawnych.join(" i ")}. Trafione: ${trafione} z 2.`}
          onReset={() => { setSprawdzone(false); setWybor([]); przetasuj(); }}>{props.wyjasnienie}</Informacja>
      )}
    </Ramka>
  );
}

/** Zadanie z odpowiedzią liczbową (akceptuje przecinek i kropkę). */
export function Liczbowe(props: Meta & { tresc: ReactNode; odpowiedz: number; tolerancja?: number; odpowiedzTex: ReactNode; wyjasnienie: ReactNode }) {
  const [wpis, setWpis] = useState("");
  const [wynik, setWynik] = useState<boolean | null>(null);
  const ocena = useOcena(props.idPowtorki);
  const sprawdz = () => {
    const x = liczba(wpis);
    const dobrze = x !== null && pasuje(x, { poprawna: props.odpowiedz, tolerancja: props.tolerancja });
    setWynik(dobrze);
    ocena.ocen(dobrze ? 1 : 0);
  };
  return (
    <Ramka meta={props} tresc={props.tresc} wpis={ocena.wpis}>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); sprawdz(); }}>
        <input value={wpis} onChange={(e) => setWpis(e.target.value)} disabled={wynik !== null} inputMode={klawiatura(props.odpowiedz)}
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

/** Treść zadania otwartego gotowa do pokazania (patrz trescOtwartego w LekcjaWidok). */
export type TrescOtwartego = {
  tresc: ReactNode;
  /** części wyniku końcowego; pusta lista = dowód, w którym nie ma wyniku do wpisania */
  wynik: PytanieWyniku[];
  etapy: EtapWidok[];
  /** kroki pełnego rozwiązania z punktami przyznawanymi za dany krok */
  kroki: { tresc: ReactNode; punkty: number }[];
  odpowiedz: ReactNode;
  kryteria: { punkty: number; opis: ReactNode }[];
};

/**
 * Zadanie otwarte (lekcja, sprawdzian, powtórki). Najpierw uczeń podaje sam wynik końcowy, żeby kroki nic nie podpowiadały.
 * Dobry wynik: całe rozwiązanie z punktacją. Zły: przycisk „Rozwiąż krok po kroku”, a rozwiązanie dopiero po krokach.
 */
export function Otwarte({ onPunkty, ...props }: Meta & TrescOtwartego & { onPunkty?: (punkty: number) => void }) {
  const nazwa = useId();
  const [droga, setDroga] = useState<"wynik" | "dobrze" | "dowod" | "kroki">("wynik");
  const [gotowe, setGotowe] = useState(false);
  const [punkty, setPunkty] = useState<number | null>(null);
  const { ocen, wpis } = useOcena(props.idPowtorki);
  const { etapy, wynik, kroki } = props;

  const zapiszPunkty = (p: number) => { setPunkty(p); onPunkty?.(p); };
  const dobryWynik = (zaPierwszymRazem: boolean) => {
    setDroga("dobrze");
    setGotowe(true);
    zapiszPunkty(zaPierwszymRazem ? props.punkty : Math.max(1, props.punkty - 1));
    ocen(zaPierwszymRazem ? 1 : 0.5);
  };
  // Po krokach z podpowiedziami nie ma już pełnej puli punktów ani oceny „dobrze” w powtórkach.
  const poKrokach = (samodzielnie: number) => {
    const czesc = samodzielnie / etapy.length;
    setGotowe(true);
    zapiszPunkty(Math.min(props.punkty - 1, Math.round(props.punkty * czesc)));
    ocen(Math.min(0.9, czesc));
  };

  return (
    <Ramka meta={props} tresc={props.tresc} wpis={wpis}>
      {droga === "wynik" && (wynik.length > 0 ? (
        <WynikKoncowy pytania={wynik} onDobrze={dobryWynik} onKroki={() => setDroga("kroki")} />
      ) : (
        <div className="rounded-lg bg-indigo-50 p-4">
          <p className="text-sm text-indigo-900">✍️ Zapisz cały dowód na kartce. Potem porównaj go z rozwiązaniem. Jeśli utkniesz, rozwiąż zadanie krok po kroku.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setDroga("dowod"); setGotowe(true); }} className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">
              Mam dowód, pokaż rozwiązanie
            </button>
            {etapy.length > 0 && (
              <button type="button" onClick={() => setDroga("kroki")} className="rounded-lg border-2 border-indigo-700 bg-white px-4 py-2 font-semibold text-indigo-700">
                Rozwiąż krok po kroku
              </button>
            )}
          </div>
        </div>
      ))}
      {droga === "kroki" && <Prowadzone etapy={etapy} onKoniec={poKrokach} />}
      {gotowe && (
        <div className={`space-y-4 ${droga === "kroki" ? "mt-4" : ""}`}>
          {droga === "dobrze" && (
            <div role="status" className="rounded-lg bg-emerald-50 p-4 text-emerald-900">
              <p className="font-semibold">Dobrze! Wynik końcowy jest poprawny.</p>
              <p className="mt-1 text-sm">Porównaj rozwiązanie ze swoją kartką. Na maturze punkty są za zapisane kroki, nie tylko za wynik.</p>
            </div>
          )}
          <ol className="list-decimal space-y-3 pl-6">
            {kroki.map((k, i) => (
              <li key={i} data-pole={`solution[${i}]`}>
                {k.tresc}
                {k.punkty > 0 && (
                  <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">+{k.punkty} pkt za ten krok</span>
                )}
              </li>
            ))}
          </ol>
          <div data-pole="answer" className="font-semibold">Odpowiedź: {props.odpowiedz}</div>
          <fieldset className="rounded-lg bg-slate-50 p-4">
            <legend className="px-1 text-sm font-semibold">Oceń się jak egzaminator CKE</legend>
            {[{ punkty: 0, opis: <>Brak postępu lub błędna metoda.</> }, ...props.kryteria].map((k, i) => (
              <label key={k.punkty} data-pole={i ? `scoring[${i - 1}]` : undefined} className="flex cursor-pointer gap-3 py-1">
                <input type="radio" name={nazwa} checked={punkty === k.punkty} onChange={() => { zapiszPunkty(k.punkty); ocen(props.punkty ? k.punkty / props.punkty : 0, true); }} />
                <span><b>{k.punkty} pkt</b> – {k.opis}</span>
              </label>
            ))}
            <p className="mt-2 text-sm font-semibold text-indigo-800">
              {punkty === null ? "Zaznacz, ile punktów ma Twoje rozwiązanie." : `Twój wynik: ${punkty} / ${props.punkty} pkt. Jeśli na kartce masz więcej albo mniej, zmień zaznaczenie.`}
            </p>
          </fieldset>
        </div>
      )}
    </Ramka>
  );
}
