"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  useSekunda, useStanArkusza, useWynikiArkuszy, zapiszStanArkusza, zapiszWynikArkusza, zmienStanArkusza,
  type OdpowiedzArkusza, type StanArkusza,
} from "@/lib/arkusze";
import { LITERY, kolejnoscOdpowiedzi } from "@/lib/losowanie";
import { useStanPowtorek, zapiszOceny } from "@/lib/powtorki";
import { WyborABCD, liczba, pasuje } from "../Prowadzone";
import type { PytanieWyniku } from "../WynikKoncowy";
import { WyborDwoch, WyborPF } from "../zadania";
import WynikArkusza from "./WynikArkusza";

export type ZadanieArkusza = {
  id: string;
  idPowtorki: string;
  numer: string;
  punkty: number;
  /** wspólny wstęp kilku zadań, tylko przy pierwszym z nich */
  wstep?: ReactNode;
  tresc: ReactNode;
  /** lekcja ścieżki, która uczy tego typu zadania */
  nauka: { tytul: string; href: string; krok: number; tytulKroku: string };
} & (
  | { rodzaj: "abcd"; opcje: Record<string, ReactNode>; poprawne: string[]; wyjasnienie: ReactNode }
  | { rodzaj: "dwie"; opcje: Record<string, ReactNode>; poprawne: string[]; wyjasnienie: ReactNode }
  | { rodzaj: "pf"; zdania: { tresc: ReactNode; prawda: boolean }[]; wyjasnienie: ReactNode }
  | { rodzaj: "otwarte"; wynik: PytanieWyniku[]; kroki: { tresc: ReactNode; punkty: number }[]; odpowiedz: ReactNode; kryteria: { punkty: number; opis: ReactNode }[] }
);
export type ZadanieOtwarteArkusza = Extract<ZadanieArkusza, { rodzaj: "otwarte" }>;

const MAM_DOWOD = "tak";

/** Kolejność odpowiedzi w tym podejściu: inna w każdym podejściu, ale ta sama po odświeżeniu strony i w wyniku. */
export const kolejnoscWArkuszu = (n: number, stan: StanArkusza, idZadania: string, czesc = 0) => kolejnoscOdpowiedzi(n, `${stan.start}|${idZadania}|${czesc}`);

/** Czy uczeń dał pełną odpowiedź na zadanie. */
function odpowiedziane(z: ZadanieArkusza, o: OdpowiedzArkusza | undefined) {
  if (!o) return false;
  if (z.rodzaj === "abcd") return o.length === 1;
  if (z.rodzaj === "dwie") return o.length === 2;
  if (z.rodzaj === "pf") return z.zdania.every((_, i) => Boolean(o[i]));
  if (z.wynik.length === 0) return o[0] === MAM_DOWOD;
  return z.wynik.every((_, i) => Boolean(o[i]?.trim()));
}

/** Punkty za zadanie zamknięte, według zasad CKE. */
function punktyZamkniete(z: Exclude<ZadanieArkusza, ZadanieOtwarteArkusza>, o: OdpowiedzArkusza = []) {
  if (z.rodzaj === "pf") return z.zdania.every((s, i) => o[i] === (s.prawda ? "P" : "F")) ? z.punkty : 0;
  const trafione = o.filter((l) => z.poprawne.includes(l)).length;
  return z.rodzaj === "dwie" ? trafione : trafione * z.punkty;
}

/** Czy wpisany wynik końcowy zadania otwartego jest poprawny (null = dowód albo brak wyniku). */
export function wynikPoprawny(z: ZadanieOtwarteArkusza, o: OdpowiedzArkusza = []) {
  if (z.wynik.length === 0 || o.every((t) => !t?.trim())) return null;
  return z.wynik.every((p, i) => {
    const t = o[i] ?? "";
    if (p.rodzaj === "wybor") return t !== "" && Number(t) === p.poprawna;
    const x = liczba(t);
    return x !== null && pasuje(x, p);
  });
}

export function punktyZadania(z: ZadanieArkusza, s: StanArkusza) {
  return z.rodzaj === "otwarte" ? (s.samoocena[z.id] ?? 0) : punktyZamkniete(z, s.odp[z.id]);
}

const zegar = (sek: number) => {
  const s = Math.max(0, sek);
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Pełny arkusz: start, rozwiązywanie na czas bez podpowiedzi, samoocena zadań otwartych i wynik z analizą błędów. */
export default function ArkuszKlient({ id, zadania, minuty, tablica }: { id: string; zadania: ZadanieArkusza[]; minuty: number; tablica: ReactNode }) {
  const { gotowy, stan } = useStanArkusza(id);
  const powtorki = useStanPowtorek();
  const gora = useRef<HTMLDivElement>(null);
  if (!gotowy) return <div className="mt-6 rounded-xl border-2 border-indigo-200 bg-white p-6 text-slate-500">Wczytuję arkusz…</div>;

  const naGore = () => requestAnimationFrame(() => gora.current?.scrollIntoView({ block: "start" }));
  const zmien = (f: (s: StanArkusza) => StanArkusza) => zmienStanArkusza(id, f);
  const token = stan ? `arkusz-${stan.start}` : "";

  const zakoncz = () => {
    if (!stan) return;
    const koniec = stan.koniec ?? Date.now();
    zapiszWynikArkusza({ arkusz: id, start: stan.start, koniec, punkty: zadania.reduce((s, z) => s + punktyZadania(z, stan), 0), max: zadania.reduce((s, z) => s + z.punkty, 0) });
    // Po poprawieniu samooceny zmieniamy tylko oceny z tego podejścia, a nie z późniejszych powtórek.
    const poprawka = zadania.some((z) => powtorki?.karty[z.idPowtorki]?.h.some((h) => new Date(h.d).getTime() > koniec));
    zapiszOceny(
      zadania.filter((z) => !poprawka || powtorki?.karty[z.idPowtorki]?.t === token).map((z) => [z.idPowtorki, punktyZadania(z, stan) / z.punkty]),
      token, true,
    );
    zmien((s) => ({ ...s, faza: "wynik" }));
    naGore();
  };

  return (
    <div ref={gora} data-czas="arkusz" className="tresc scroll-mt-4">
      {!stan && <Start id={id} minuty={minuty} zadania={zadania} />}
      {stan?.faza === "trwa" && (
        <Rozwiazywanie zadania={zadania} stan={stan} zmien={zmien} tablica={tablica}
          oddaj={(koniec) => { zmien((s) => (s.faza === "trwa" ? { ...s, faza: "ocena", koniec } : s)); naGore(); }} />
      )}
      {stan?.faza === "ocena" && <Samoocena zadania={zadania} stan={stan} zmien={zmien} onKoniec={zakoncz} />}
      {stan?.faza === "wynik" && (
        <WynikArkusza id={id} zadania={zadania} stan={stan} zmien={zmien}
          onPopraw={() => { zmien((s) => ({ ...s, faza: "ocena" })); naGore(); }}
          onNowy={() => { zapiszStanArkusza(id, null); naGore(); }} />
      )}
    </div>
  );
}

const LIMITY = (minuty: number) => [
  { limit: minuty, nazwa: `Na czas: ${minuty} minut`, opis: "Tak jak na maturze. Zegar odlicza cały czas." },
  { limit: minuty + 30, nazwa: `Na czas: ${minuty + 30} minut`, opis: "Dla osób, które mają na maturze wydłużony czas." },
  { limit: null, nazwa: "Bez zegara", opis: "Na spokojną naukę. Czas tylko mierzymy." },
];

function Start({ id, minuty, zadania }: { id: string; minuty: number; zadania: ZadanieArkusza[] }) {
  const [limit, setLimit] = useState<number | null>(minuty);
  const wyniki = useWynikiArkuszy().filter((w) => w.arkusz === id);
  const otwarte = zadania.filter((z) => z.rodzaj === "otwarte");
  const suma = zadania.reduce((s, z) => s + z.punkty, 0);
  const pktOtwarte = otwarte.reduce((s, z) => s + z.punkty, 0);
  return (
    <div className="mt-6 rounded-xl border-2 border-indigo-200 bg-white p-5 sm:p-6">
      <p className="text-lg font-bold">Zanim zaczniesz</p>
      <ul className="list-disc space-y-1 pl-6 text-slate-700">
        <li>{suma} punktów: {suma - pktOtwarte} za zadania zamknięte i {pktOtwarte} za otwarte. Zdajesz od 15 punktów.</li>
        <li>Przygotuj kartki, długopis, linijkę, prosty kalkulator i kartę wzorów CKE. Odłóż telefon.</li>
        <li>Rozwiązuj na kartce. Tu zaznaczasz odpowiedzi, a w zadaniach otwartych wpisujesz wynik końcowy.</li>
        <li>W trakcie nie ma podpowiedzi. Rozwiązania zobaczysz po oddaniu arkusza.</li>
        <li>Zadania rób w dowolnej kolejności. Trudne oznacz „Wrócę później”.</li>
        <li>Odpowiedzi zapisują się same w tej przeglądarce. Możesz odświeżyć stronę, ale zegar idzie dalej.</li>
      </ul>
      <fieldset className="mt-4">
        <legend className="font-semibold">Jak chcesz rozwiązywać?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {LIMITY(minuty).map((o) => (
            <button key={o.nazwa} type="button" aria-pressed={limit === o.limit} onClick={() => setLimit(o.limit)}
              className={`rounded-lg border-2 p-3 text-left ${limit === o.limit ? "border-indigo-700 bg-indigo-50" : "border-slate-300 hover:border-indigo-400"}`}>
              <span className="block font-semibold">{o.nazwa}</span>
              <span className="mt-1 block text-sm text-slate-600">{o.opis}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <button type="button" className="mt-5 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800"
        onClick={() => zapiszStanArkusza(id, { wersja: 1, faza: "trwa", start: Date.now(), limit, odp: {}, flagi: [], samoocena: {}, przyczyny: {} })}>
        Zaczynam arkusz →
      </button>
      {wyniki.length > 0 && (
        <p className="text-sm text-slate-600">
          Twoje poprzednie wyniki: {wyniki.map((w) => `${w.punkty}/${w.max} (${new Date(w.start).toLocaleDateString("pl-PL")})`).join(", ")}
        </p>
      )}
    </div>
  );
}

function Rozwiazywanie({ zadania, stan, zmien, tablica, oddaj }: { zadania: ZadanieArkusza[]; stan: StanArkusza; zmien: (f: (s: StanArkusza) => StanArkusza) => void; tablica: ReactNode; oddaj: (koniec: number) => void }) {
  const [pytaj, setPytaj] = useState(false);
  const zrobione = zadania.filter((z) => odpowiedziane(z, stan.odp[z.id])).length;
  const bez = zadania.length - zrobione;
  const odpowiedz = (z: string, o: OdpowiedzArkusza) => zmien((s) => ({ ...s, odp: { ...s.odp, [z]: o } }));
  const flaga = (z: string) => zmien((s) => ({ ...s, flagi: s.flagi.includes(z) ? s.flagi.filter((x) => x !== z) : [...s.flagi, z] }));

  return (
    <>
      <div className="sticky top-0 z-20 -mx-4 mt-4 border-b border-slate-200 bg-white/95 px-4 py-2 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Zegar stan={stan} onKoniec={oddaj} />
          <span className="text-sm text-slate-600">Odpowiedzi: <b>{zrobione}</b> z {zadania.length}</span>
          <a href="#oddaj" className="ml-auto rounded-lg border-2 border-indigo-700 px-3 py-1 text-sm font-semibold text-indigo-800">Oddaj arkusz</a>
        </div>
        <details className="mt-1">
          <summary className="cursor-pointer text-sm font-medium text-indigo-800">Lista zadań{stan.flagi.length > 0 && ` · do powrotu: ${stan.flagi.length}`}</summary>
          <nav aria-label="Zadania w arkuszu" className="mt-2 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pb-2">
            {zadania.map((z) => {
              const jest = odpowiedziane(z, stan.odp[z.id]), powrot = stan.flagi.includes(z.id);
              return (
                <a key={z.id} href={`#zad-${z.id}`} aria-label={`Zadanie ${z.numer}${jest ? ", odpowiedź jest" : ", bez odpowiedzi"}${powrot ? ", do powrotu" : ""}`}
                  className={`min-w-10 rounded-md border-2 px-1.5 py-1 text-center text-sm font-semibold ${powrot ? "border-amber-500 bg-amber-100 text-amber-900" : jest ? "border-indigo-700 bg-indigo-700 text-white" : "border-slate-300 bg-white text-slate-700"}`}>
                  {z.numer}
                </a>
              );
            })}
          </nav>
        </details>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">Tablica z karty wzorów: {tablica}</div>

      {zadania.map((z) => (
        <div key={z.id}>
          {z.wstep && <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5"><p className="text-sm font-semibold text-indigo-900">Zadanie {z.numer.split(".")[0]}. Informacja do kilku pytań</p>{z.wstep}</div>}
          <section id={`zad-${z.id}`} data-m={z.idPowtorki} aria-label={`Zadanie ${z.numer}`} className="my-6 scroll-mt-28 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold">Zadanie {z.numer}. <span className="font-normal text-slate-500">(0–{z.punkty} pkt)</span></span>
              <button type="button" aria-pressed={stan.flagi.includes(z.id)} onClick={() => flaga(z.id)}
                className={`ml-auto rounded-md border px-2 py-0.5 text-xs font-semibold ${stan.flagi.includes(z.id) ? "border-amber-500 bg-amber-100 text-amber-900" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}>
                {stan.flagi.includes(z.id) ? "⭕ Wrócę później" : "Wrócę później"}
              </button>
            </div>
            <div data-pole="problem" className="mb-4 font-medium">{z.tresc}</div>
            <Odpowiedz z={z} stan={stan} o={stan.odp[z.id] ?? []} onZmiana={(o) => odpowiedz(z.id, o)} />
          </section>
        </div>
      ))}

      <div id="oddaj" className="mt-8 scroll-mt-28 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-5">
        <p className="text-lg font-bold">Koniec arkusza</p>
        {bez > 0 && <p>Bez odpowiedzi: <b>{bez}</b> z {zadania.length}. W zadaniach zamkniętych zawsze coś zaznacz, bo za złą odpowiedź nie ma kary.</p>}
        {!pytaj ? (
          <button type="button" onClick={() => setPytaj(true)} className="mt-2 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">Oddaj arkusz</button>
        ) : (
          <div role="status">
            <p className="font-semibold">Na pewno? Po oddaniu nie zmienisz odpowiedzi.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => oddaj(Date.now())} className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">Tak, oddaję</button>
              <button type="button" onClick={() => setPytaj(false)} className="rounded-lg border-2 border-indigo-700 bg-white px-5 py-3 font-semibold text-indigo-800">Jeszcze rozwiązuję</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** Zegar: odlicza do końca (i sam oddaje arkusz) albo mierzy czas. Można go ukryć, gdy stresuje. */
function Zegar({ stan, onKoniec }: { stan: StanArkusza; onKoniec: (koniec: number) => void }) {
  const [ukryty, setUkryty] = useState(false);
  const teraz = useSekunda();
  const uplynelo = teraz - Math.floor(stan.start / 1000);
  const zostalo = stan.limit === null ? null : stan.limit * 60 - uplynelo;
  const koniec = zostalo !== null && zostalo <= 0;
  const oddaj = useRef(onKoniec);
  useEffect(() => { oddaj.current = onKoniec; });
  useEffect(() => {
    if (koniec && stan.limit !== null) oddaj.current(stan.start + stan.limit * 60_000);
  }, [koniec, stan.start, stan.limit]);
  const malo = zostalo !== null && zostalo <= 15 * 60;
  return (
    <span className="flex items-center gap-2">
      <span className={`font-mono text-lg font-bold tabular-nums ${malo ? "text-rose-700" : "text-slate-900"}`} aria-label={zostalo === null ? "Czas od startu" : "Pozostały czas"}>
        {ukryty ? "⏱ ukryty" : `⏱ ${zegar(zostalo ?? uplynelo)}`}
      </span>
      <button type="button" onClick={() => setUkryty((v) => !v)} className="text-xs text-slate-600 underline">{ukryty ? "pokaż" : "ukryj"}</button>
    </span>
  );
}

function Odpowiedz({ z, stan, o, onZmiana }: { z: ZadanieArkusza; stan: StanArkusza; o: OdpowiedzArkusza; onZmiana: (o: OdpowiedzArkusza) => void }) {
  if (z.rodzaj === "abcd") {
    const opcje = Object.entries(z.opcje);
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {kolejnoscWArkuszu(opcje.length, stan, z.id).map((k, nr) => {
          const [l, t] = opcje[k];
          const wybrane = o[0] === l;
          return (
            <button key={l} data-pole={`options.${l}`} type="button" aria-pressed={wybrane} onClick={() => onZmiana(wybrane ? [] : [l])}
              className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left ${wybrane ? "border-indigo-700 bg-indigo-50" : "border-slate-300 hover:border-indigo-400"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-bold ${wybrane ? "bg-indigo-700 text-white" : "bg-slate-100"}`}>{LITERY[nr]}</span>
              <span className="min-w-0 flex-1">{t}</span>
            </button>
          );
        })}
      </div>
    );
  }
  if (z.rodzaj === "dwie") return <WyborDwoch opcje={z.opcje} kolejnosc={kolejnoscWArkuszu(Object.keys(z.opcje).length, stan, z.id)} wybor={o} onWybor={onZmiana} />;
  if (z.rodzaj === "pf")
    return (
      <WyborPF zdania={z.zdania} wybor={z.zdania.map((_, i) => (o[i] ? o[i] === "P" : undefined))}
        onWybor={(i, v) => onZmiana(z.zdania.map((_, k) => (k === i ? (v ? "P" : "F") : (o[k] ?? ""))))} />
    );
  if (z.wynik.length === 0)
    return (
      <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-slate-50 p-3">
        <input type="checkbox" checked={o[0] === MAM_DOWOD} onChange={(e) => onZmiana(e.target.checked ? [MAM_DOWOD] : [])} className="h-5 w-5" />
        <span>Mam dowód zapisany na kartce.</span>
      </label>
    );
  const ustaw = (i: number, t: string) => onZmiana(z.wynik.map((_, k) => (k === i ? t : (o[k] ?? ""))));
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-sm text-slate-600" style={{ margin: 0 }}>✍️ Całe rozwiązanie zapisz na kartce. Tu wpisz tylko wynik.</p>
      {z.wynik.map((p, i) => (
        <div key={i} data-pole={`final[${i}]`} className="mt-3">
          <div id={`${z.id}-${i}`} className="font-medium">{p.pytanie ?? "Wynik końcowy:"}</div>
          {p.rodzaj === "wybor" ? (
            <WyborABCD e={p} kolejnosc={kolejnoscWArkuszu(p.opcje.length, stan, z.id, i)} zablokowane={false} wybrana={o[i] ? Number(o[i]) : undefined} onWybor={(j) => ustaw(i, String(j))}
              styl={(j) => (String(j) === o[i] ? "border-indigo-700 bg-indigo-50" : "border-slate-300 bg-white hover:border-indigo-400")} />
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {p.przed}
              <input value={o[i] ?? ""} onChange={(e) => ustaw(i, e.target.value)} autoComplete="off" aria-labelledby={`${z.id}-${i}`}
                className="w-32 rounded-lg border-2 border-slate-300 bg-white px-3 py-1.5 focus:border-indigo-500 focus:outline-none" />
              {p.po}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Rozwiązanie zadania otwartego: kroki z punktami i odpowiedź. */
export function RozwiazanieOtwartego({ z }: { z: ZadanieOtwarteArkusza }) {
  return (
    <>
      <ol className="space-y-3">
        {z.kroki.map((k, i) => (
          <li key={i} data-pole={`solution[${i}]`}>
            {k.tresc}
            {k.punkty > 0 && <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">+{k.punkty} pkt za ten krok</span>}
          </li>
        ))}
      </ol>
      <p data-pole="answer" className="font-semibold">Odpowiedź: {z.odpowiedz}</p>
    </>
  );
}

function Samoocena({ zadania, stan, zmien, onKoniec }: { zadania: ZadanieArkusza[]; stan: StanArkusza; zmien: (f: (s: StanArkusza) => StanArkusza) => void; onKoniec: () => void }) {
  const otwarte = zadania.filter((z) => z.rodzaj === "otwarte");
  const zostalo = otwarte.filter((z) => stan.samoocena[z.id] === undefined).length;
  return (
    <>
      <div className="mt-6 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
        <p className="text-lg font-bold">Arkusz oddany! Teraz jesteś egzaminatorem.</p>
        <p>Zadania zamknięte sprawdziliśmy sami. Zostało {otwarte.length} zadań otwartych. Weź swoje kartki i czerwony długopis. Porównaj każde rozwiązanie z naszym i zaznacz, ile masz punktów.</p>
        <p>Oceniaj uczciwie: punkt jest tylko za to, co naprawdę jest na kartce. Inna poprawna metoda też daje pełne punkty.</p>
      </div>
      {otwarte.map((z) => {
        const ok = wynikPoprawny(z, stan.odp[z.id]);
        return (
          <section key={z.id} id={`ocena-${z.id}`} data-m={z.idPowtorki} className="my-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="font-bold" style={{ marginTop: 0 }}>Zadanie {z.numer}. <span className="font-normal text-slate-500">(0–{z.punkty} pkt)</span></p>
            {z.wstep && <div>{z.wstep}</div>}
            <div className="font-medium">{z.tresc}</div>
            <p role="status" className={`rounded-lg px-3 py-2 text-sm font-semibold ${ok ? "bg-emerald-50 text-emerald-900" : ok === false ? "bg-rose-50 text-rose-900" : "bg-slate-100 text-slate-700"}`}>
              {ok ? "Twój wynik końcowy jest poprawny. Sprawdź, czy na kartce są wszystkie kroki."
                : ok === false ? "Wynik końcowy jest inny niż nasz. Sprawdź, za które kroki masz punkty."
                : z.wynik.length ? "Nie ma wpisanego wyniku. Sprawdź, czy na kartce jest dobry początek." : "Porównaj swój dowód z tym rozwiązaniem."}
            </p>
            <RozwiazanieOtwartego z={z} />
            <fieldset className="mt-4 rounded-lg bg-slate-50 p-4">
              <legend className="px-1 text-sm font-semibold">Ile masz punktów?</legend>
              {[{ punkty: 0, opis: <>Brak postępu, błędna metoda albo pusta kartka.</> }, ...z.kryteria].map((k) => (
                <label key={k.punkty} className="flex cursor-pointer gap-3 py-1">
                  <input type="radio" name={`ocena-${z.id}`} checked={stan.samoocena[z.id] === k.punkty} onChange={() => zmien((s) => ({ ...s, samoocena: { ...s.samoocena, [z.id]: k.punkty } }))} />
                  <span><b>{k.punkty} pkt</b> – {k.opis}</span>
                </label>
              ))}
            </fieldset>
          </section>
        );
      })}
      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50 p-5">
        <p style={{ marginTop: 0 }}>{zostalo > 0 ? <>Do oceny zostało zadań: <b>{zostalo}</b>.</> : "Wszystko ocenione. Zobacz swój wynik!"}</p>
        <button type="button" disabled={zostalo > 0} onClick={onKoniec} className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50">Pokaż wynik →</button>
      </div>
    </>
  );
}
