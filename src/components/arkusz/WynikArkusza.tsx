"use client";

import Link from "next/link";
import { useState } from "react";
import { useWynikiArkuszy, type Przyczyna, type StanArkusza } from "@/lib/arkusze";
import { WyborDwoch, WyborPF } from "../zadania";
import { RozwiazanieOtwartego, kolejnoscWArkuszu, punktyZadania, type ZadanieArkusza } from "./ArkuszKlient";

const PROG = 15, CEL = 25;

const PRZYCZYNY: { id: Przyczyna; nazwa: string; rada: string }[] = [
  { id: "wiedza", nazwa: "Jeszcze nie umiem", rada: "Wróć do lekcji z tego typu zadań. Przejdź przykłady i zrób sprawdzian na jej końcu." },
  { id: "rachunek", nazwa: "Pomyłka w liczeniu", rada: "Umiesz to! Na końcu egzaminu zostaw 15 minut i policz jeszcze raz na kalkulatorze." },
  { id: "tresc", nazwa: "Źle przeczytana treść", rada: "Podkreślaj w treści, o co pytają. Przed zaznaczeniem przeczytaj pytanie drugi raz." },
  { id: "czas", nazwa: "Zabrakło czasu", rada: "Zacznij od zadań, które umiesz. Nad jednym zadaniem siedź najwyżej 5 minut i idź dalej." },
];

const pkt = (n: number) => `${n} ${n === 1 ? "punkt" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "punkty" : "punktów"}`;

/** Wynik arkusza: punkty na tle progu i celu, wynik w krokach ścieżki, analiza błędów i plan, co powtórzyć. */
export default function WynikArkusza({ id, zadania, stan, zmien, onPopraw, onNowy }: { id: string; zadania: ZadanieArkusza[]; stan: StanArkusza; zmien: (f: (s: StanArkusza) => StanArkusza) => void; onPopraw: () => void; onNowy: () => void }) {
  const [pytaj, setPytaj] = useState(false);
  const poprzednie = useWynikiArkuszy().filter((w) => !(w.arkusz === id && w.start === stan.start) && w.start < stan.start);
  const lista = zadania.map((z) => ({ z, p: punktyZadania(z, stan) }));
  const suma = lista.reduce((s, x) => s + x.p, 0);
  const max = zadania.reduce((s, z) => s + z.punkty, 0);
  const zamkniete = lista.filter((x) => x.z.rodzaj !== "otwarte");
  const razem = (l: typeof lista) => `${l.reduce((s, x) => s + x.p, 0)} z ${l.reduce((s, x) => s + x.z.punkty, 0)}`;
  const minuty = Math.round(((stan.koniec ?? stan.start) - stan.start) / 60_000);
  const ostatni = poprzednie[poprzednie.length - 1];

  const kroki = new Map<number, { tytul: string; p: number; max: number }>();
  const lekcje = new Map<string, { tytul: string; krok: number; stracone: number }>();
  for (const { z, p } of lista) {
    const k = kroki.get(z.nauka.krok) ?? { tytul: z.nauka.tytulKroku, p: 0, max: 0 };
    kroki.set(z.nauka.krok, { ...k, p: k.p + p, max: k.max + z.punkty });
    // pomyłka w rachunku albo w czytaniu nie znaczy, że trzeba wracać do lekcji
    const przyczyna = stan.przyczyny[z.id];
    if (p < z.punkty && przyczyna !== "rachunek" && przyczyna !== "tresc") {
      const l = lekcje.get(z.nauka.href) ?? { tytul: z.nauka.tytul, krok: z.nauka.krok, stracone: 0 };
      lekcje.set(z.nauka.href, { ...l, stracone: l.stracone + z.punkty - p });
    }
  }
  const bledne = lista.filter((x) => x.p < x.z.punkty);
  const opisane = bledne.filter((x) => stan.przyczyny[x.z.id]);
  const straty = PRZYCZYNY.map((q) => ({ ...q, ile: opisane.filter((x) => stan.przyczyny[x.z.id] === q.id).reduce((s, x) => s + x.z.punkty - x.p, 0) }));
  const najwiecej = Math.max(0, ...straty.map((s) => s.ile));
  // Najpierw wcześniejsze kroki, bo tam punkty są najłatwiejsze.
  const doNauki = [...lekcje.entries()].sort((a, b) => a[1].krok - b[1].krok || b[1].stracone - a[1].stracone).slice(0, 4);

  return (
    <>
      <div className={`mt-6 rounded-xl p-5 sm:p-6 ${suma >= CEL ? "bg-emerald-50 text-emerald-950" : suma >= PROG ? "bg-amber-50 text-amber-950" : "bg-rose-50 text-rose-950"}`}>
        <p className="text-3xl font-bold" style={{ marginTop: 0 }}>{suma} / {max} pkt <span className="text-xl font-semibold">({Math.round((100 * suma) / max)}%)</span></p>
        <Pasek suma={suma} max={max} />
        <p className="font-semibold">
          {suma >= CEL ? "Świetnie! To wynik na poziomie celu tego kursu." : suma >= PROG ? `Matura zdana! Do celu 25 punktów brakuje: ${CEL - suma}.` : `Do zdania brakuje: ${pkt(PROG - suma)}. Niżej zobaczysz, gdzie najłatwiej je zdobyć.`}
        </p>
        <p className="text-sm">
          Zadania zamknięte: <b>{razem(zamkniete)}</b> · otwarte: <b>{razem(lista.filter((x) => x.z.rodzaj === "otwarte"))}</b> · czas: <b>{minuty} min</b>
          {ostatni && <> · poprzedni arkusz: <b>{ostatni.punkty} z {ostatni.max}</b></>}
        </p>
        <button type="button" onClick={onPopraw} className="text-sm font-medium underline">Popraw samoocenę zadań otwartych</button>
      </div>

      {bledne.length > 0 && (
        <section aria-label="Analiza błędów">
          <h2 className="mb-2 mt-10 text-2xl font-bold">Analiza błędów</h2>
          <p className="text-slate-700">Przy każdym zadaniu zaznacz, dlaczego nie ma wszystkich punktów. To najważniejsza część arkusza! Opisane: {opisane.length} z {bledne.length}.</p>
          {bledne.map(({ z, p }) => (
            <div key={z.id} data-m={z.idPowtorki} className="my-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <b>Zadanie {z.numer}</b>
                <span className="text-sm text-rose-800">{p} z {z.punkty} pkt</span>
                <Link href={z.nauka.href} className="text-sm text-indigo-700 hover:underline">{z.nauka.tytul} →</Link>
              </div>
              <div role="group" aria-label={`Dlaczego brakuje punktów w zadaniu ${z.numer}`} className="mt-2 flex flex-wrap gap-2">
                {PRZYCZYNY.map((q) => {
                  const w = stan.przyczyny[z.id] === q.id;
                  return (
                    <button key={q.id} type="button" aria-pressed={w} onClick={() => zmien((s) => ({ ...s, przyczyny: { ...s.przyczyny, [z.id]: q.id } }))}
                      className={`rounded-full border-2 px-3 py-1 text-sm font-semibold ${w ? "border-indigo-700 bg-indigo-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400"}`}>{q.nazwa}</button>
                  );
                })}
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold text-indigo-800">Pokaż zadanie i rozwiązanie</summary>
                <Rozwiazanie z={z} stan={stan} zadania={zadania} />
              </details>
            </div>
          ))}

          {opisane.length > 0 && (
            <div className="mt-6 rounded-xl border-2 border-indigo-200 bg-white p-5">
              <p className="text-lg font-bold" style={{ marginTop: 0 }}>Gdzie uciekły punkty?</p>
              {straty.filter((s) => s.ile > 0).map((s) => (
                <div key={s.id} className="mt-3">
                  <div className="flex justify-between text-sm font-semibold"><span>{s.nazwa}</span><span>{pkt(s.ile)}</span></div>
                  <div className="mt-1 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-indigo-600" style={{ width: `${(100 * s.ile) / najwiecej}%` }} /></div>
                  <p className="text-sm text-slate-700" style={{ margin: "0.25rem 0 0" }}>{s.rada}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {doNauki.length > 0 && (
        <section aria-label="Co powtórzyć" className="mt-8 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-5">
          <p className="text-lg font-bold" style={{ marginTop: 0 }}>Od czego zacząć przed następnym arkuszem</p>
          <p>Zacznij od góry. Tam punkty są najłatwiejsze.</p>
          <ol className="space-y-1">
            {doNauki.map(([href, l]) => (
              <li key={href}><Link href={href} className="font-semibold text-emerald-900 underline">{l.tytul}</Link> <span className="text-sm">(krok {l.krok}, do odzyskania: {pkt(l.stracone)})</span></li>
            ))}
          </ol>
          <p className="text-sm">Zadania z tego arkusza są też w <Link href="/powtorki" className="font-semibold underline">powtórkach</Link>. Te, które nie wyszły, wrócą najszybciej.</p>
        </section>
      )}

      <h2 className="mb-2 mt-10 text-2xl font-bold">Wynik w krokach ścieżki</h2>
      <div className="space-y-2">
        {[...kroki.entries()].sort((a, b) => a[0] - b[0]).map(([nr, k]) => (
          <div key={nr} className="rounded-lg border border-slate-200 bg-white px-4 py-2">
            <div className="flex justify-between gap-3 text-sm"><span><b>Krok {nr}.</b> {k.tytul}</span><b className="whitespace-nowrap">{k.p} z {k.max} pkt</b></div>
            <div className="mt-1 h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${k.p / k.max >= 0.7 ? "bg-emerald-600" : k.p / k.max >= 0.4 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${(100 * k.p) / k.max}%` }} /></div>
          </div>
        ))}
      </div>

      <details className="mt-8 rounded-xl border border-slate-200 bg-white p-4">
        <summary className="cursor-pointer font-semibold text-indigo-800">Wszystkie zadania z rozwiązaniami</summary>
        {lista.map(({ z, p }) => (
          <div key={z.id} className="mt-6 border-t border-slate-200 pt-4">
            <p className="font-bold" style={{ marginTop: 0 }}>{p === z.punkty ? "✅" : p > 0 ? "🟡" : "❌"} Zadanie {z.numer} · {p} z {z.punkty} pkt</p>
            <Rozwiazanie z={z} stan={stan} zadania={zadania} />
          </div>
        ))}
      </details>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/matura" className="rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">Wróć na ścieżkę →</Link>
        {!pytaj ? (
          <button type="button" onClick={() => setPytaj(true)} className="rounded-lg border-2 border-indigo-700 px-5 py-3 font-semibold text-indigo-800">Rozwiąż ten arkusz od nowa</button>
        ) : (
          <span role="status" className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm">
            Odpowiedzi i analiza znikną, wynik zostanie w historii.
            <button type="button" onClick={onNowy} className="rounded-md bg-indigo-700 px-3 py-1.5 font-semibold text-white">Tak, od nowa</button>
            <button type="button" onClick={() => setPytaj(false)} className="underline">Anuluj</button>
          </span>
        )}
      </div>
    </>
  );
}

/** Pasek punktów z zaznaczonym progiem zdania i celem kursu. */
function Pasek({ suma, max }: { suma: number; max: number }) {
  return (
    <div className="relative mb-8 mt-3 h-5 rounded-full bg-white ring-1 ring-black/10" role="img" aria-label={`${suma} z ${max} punktów; próg zdania ${PROG}, cel kursu ${CEL}`}>
      <div className="h-5 rounded-full bg-current opacity-70" style={{ width: `${(100 * suma) / max}%` }} />
      {[{ v: PROG, t: "15 zdane" }, { v: CEL, t: "25 cel" }].map((m) => (
        <span key={m.v} className="absolute -top-1 flex h-7 flex-col items-center" style={{ left: `${(100 * m.v) / max}%`, transform: "translateX(-50%)" }}>
          <span className="h-7 w-0.5 shrink-0 bg-slate-900" />
          <span className="whitespace-nowrap text-xs font-semibold text-slate-900">{m.t}</span>
        </span>
      ))}
    </div>
  );
}

/** Treść zadania z odpowiedzią ucznia, poprawną odpowiedzią i wyjaśnieniem. */
function Rozwiazanie({ z, stan, zadania }: { z: ZadanieArkusza; stan: StanArkusza; zadania: ZadanieArkusza[] }) {
  const o = stan.odp[z.id] ?? [];
  // Wspólny wstęp (np. wykres) ma tylko pierwsze zadanie z grupy 12.1, 12.2, 12.3.
  const wstep = z.numer.includes(".") ? zadania.find((x) => x.wstep && x.numer.split(".")[0] === z.numer.split(".")[0])?.wstep : undefined;
  return (
    <div className="mt-2">
      {wstep}
      <div className="font-medium">{z.tresc}</div>
      {z.rodzaj === "otwarte" && (
        <>
          {o.some((t) => t?.trim()) && z.wynik.length > 0 && z.wynik.every((p) => p.rodzaj === "liczba") && <p className="text-sm">Twój wynik: <b>{o.map((t) => t?.trim() || "brak").join("; ")}</b></p>}
          <RozwiazanieOtwartego z={z} />
        </>
      )}
      {z.rodzaj === "pf" && <WyborPF zdania={z.zdania} wybor={z.zdania.map((_, i) => (o[i] ? o[i] === "P" : undefined))} sprawdzone />}
      {(z.rodzaj === "abcd" || z.rodzaj === "dwie") && <WyborDwoch opcje={z.opcje} kolejnosc={kolejnoscWArkuszu(Object.keys(z.opcje).length, stan, z.id)} wybor={o} poprawne={z.poprawne} />}
      {z.rodzaj !== "otwarte" && (
        <>
          {o.filter(Boolean).length === 0 && <p className="text-sm text-slate-600">Tu nie było odpowiedzi.</p>}
          <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-emerald-950 [&_p]:my-0">{z.wyjasnienie}</div>
        </>
      )}
    </div>
  );
}
