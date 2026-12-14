"use client";

import { useEffect, useState } from "react";
import Md from "@/components/Md";

/**
 * Animacja przesuwania przecinka w obie strony:
 * - „liczba → notacja”: przecinek przeskakuje, aż przed nim zostanie jedna cyfra różna od zera; licznik przesunięć daje wykładnik,
 * - „notacja → liczba”: przecinek przesuwamy o tyle miejsc, ile wynosi wykładnik (w prawo dla dodatniego, w lewo dla ujemnego),
 *   a brakujące miejsca wypełniamy zerami (pojawiają się, gdy przecinek je mija).
 */

type Tryb = "naNotacje" | "naLiczbe";

/** Cyfry w kratkach, miejsce przecinka na starcie i na końcu (liczone od lewej krawędzi), dopisane zera, zapis przed i po. */
type Zadanie = { cyfry: string[]; start: number; cel: number; dopisane: number[]; przed: string; po: string };

const PRZYKLADY_LICZBY = ["36 000 000", "0,000036", "4 500", "0,0072", "150 000 000", "0,00000025"];
const PRZYKLADY_NOTACJI: [string, number][] = [["4,2", 5], ["7", -3], ["3,06", 4], ["1,5", -6], ["9,9", 2], ["2,5", -1]];

/** Zapis liczby w LaTeX-u: cyfry z przecinkiem w danym miejscu, bez zbędnych zer, z odstępami w dużych liczbach. */
function texLiczby(cyfry: string[], przecinek: number) {
  const calk = cyfry.slice(0, przecinek).join("").replace(/^0+(?=\d)/, "") || "0";
  const ulam = cyfry.slice(przecinek).join("").replace(/0+$/, "");
  const grupy = calk.length > 4 ? calk.replace(/\B(?=(\d{3})+$)/g, "\\,") : calk;
  return ulam ? `${grupy}{,}${ulam}` : grupy;
}

/** Liczba zwykła -> zadanie „na notację”. Zwraca null, gdy wpis nie jest dodatnią liczbą. */
function zLiczby(tekst: string): Zadanie | null {
  const t = tekst.replace(/\s/g, "").replace(".", ",");
  if (!/^\d+(,\d+)?$/.test(t)) return null;
  const [calk, ulam = ""] = t.split(",");
  const cyfry = (calk + ulam).split("");
  if (!cyfry.some((c) => c !== "0") || cyfry.length > 16) return null;
  const start = calk.length;
  const cel = cyfry.findIndex((c) => c !== "0") + 1;
  const a = texLiczby(cyfry.slice(cel - 1), 1);
  return { cyfry, start, cel, dopisane: [], przed: texLiczby(cyfry, start), po: `${a}\\cdot10^{${start - cel}}` };
}

/** Notacja a·10^k -> zadanie „na liczbę”. Zwraca null przy złym a (musi być 1 ≤ a < 10) albo zbyt dużym k. */
function zNotacji(aTekst: string, k: number): Zadanie | null {
  const t = aTekst.replace(/\s/g, "").replace(".", ",");
  if (!/^[1-9](,\d+)?$/.test(t) || !Number.isInteger(k) || Math.abs(k) > 12) return null;
  const cyfryA = t.replace(",", "").replace(/(?<=.)0+$/, "").split("");
  const przed = `${texLiczby(cyfryA, 1)}\\cdot10^{${k}}`;
  if (k >= 0) {
    const zera = Math.max(0, 1 + k - cyfryA.length);
    const cyfry = [...cyfryA, ...Array<string>(zera).fill("0")];
    return { cyfry, start: 1, cel: 1 + k, dopisane: cyfry.map((_, i) => i).filter((i) => i >= cyfryA.length), przed, po: texLiczby(cyfry, 1 + k) };
  }
  const cyfry = [...Array<string>(-k).fill("0"), ...cyfryA];
  return { cyfry, start: 1 - k, cel: 1, dopisane: cyfry.map((_, i) => i).filter((i) => i < -k), przed, po: texLiczby(cyfry, 1) };
}

const KR = 2.25; // szerokość kratki z cyfrą (rem)
const ODMIANA = (n: number) => (n === 1 ? "miejsce" : n < 5 ? "miejsca" : "miejsc");

export default function NotacjaPrzecinek() {
  const [tryb, setTryb] = useState<Tryb>("naNotacje");
  const [wpis, setWpis] = useState(PRZYKLADY_LICZBY[0]);
  const [aWpis, setAWpis] = useState(PRZYKLADY_NOTACJI[0][0]);
  const [kWpis, setKWpis] = useState(String(PRZYKLADY_NOTACJI[0][1]));
  const [zad, setZad] = useState<Zadanie>(() => zLiczby(PRZYKLADY_LICZBY[0])!);
  const [pozycja, setPozycja] = useState(() => zLiczby(PRZYKLADY_LICZBY[0])!.start);
  const [gra, setGra] = useState(false);

  const kierunek = Math.sign(zad.cel - zad.start); // -1 w lewo, 1 w prawo
  const ile = Math.abs(zad.cel - zad.start);
  const ruchy = Math.abs(pozycja - zad.start);
  const koniec = pozycja === zad.cel;
  const biegnie = gra && !koniec;

  useEffect(() => {
    if (!gra || koniec) return;
    const t = setTimeout(() => setPozycja((p) => p + kierunek), 700);
    return () => clearTimeout(t);
  }, [gra, koniec, pozycja, kierunek]);

  function zaladuj(z: Zadanie | null) {
    if (!z) return;
    setZad(z);
    setPozycja(z.start);
    setGra(false);
  }

  function zmienTryb(t: Tryb) {
    setTryb(t);
    zaladuj(t === "naNotacje" ? zLiczby(wpis) : zNotacji(aWpis, Number(kWpis)));
  }

  const blad = tryb === "naNotacje" ? zLiczby(wpis) === null : zNotacji(aWpis, Number(kWpis)) === null;
  /** Dopisane zero widać dopiero, gdy przecinek je minie. */
  const widoczne = (i: number) => !zad.dopisane.includes(i) || (kierunek > 0 ? i < pozycja : i >= pozycja - 1);
  const niezerowe = zad.cyfry.map((c, i) => (c !== "0" ? i : -1)).filter((i) => i >= 0);
  const [pierwsza, ostatnia] = [niezerowe[0], niezerowe[niezerowe.length - 1]];

  const przycisk = (aktywny: boolean) =>
    `rounded-md border px-2 py-1 text-sm ${aktywny ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;

  return (
    <div className="my-6 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
      <p className="font-semibold text-violet-900">Animacja: przesuwamy przecinek</p>
      <div className="mt-3 inline-flex flex-wrap rounded-lg border border-violet-300 bg-white p-0.5" role="tablist">
        {([["naNotacje", "Liczba → notacja wykładnicza"], ["naLiczbe", "Notacja wykładnicza → liczba"]] as [Tryb, string][]).map(([t, opis]) => (
          <button key={t} type="button" role="tab" aria-selected={tryb === t} onClick={() => zmienTryb(t)}
            className={`rounded-md px-3 py-1 text-sm font-semibold ${tryb === t ? "bg-violet-700 text-white" : "text-violet-800 hover:bg-violet-50"}`}>
            {opis}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {tryb === "naNotacje" ? (
          <>
            {PRZYKLADY_LICZBY.map((p) => (
              <button key={p} type="button" onClick={() => { setWpis(p); zaladuj(zLiczby(p)); }} className={przycisk(p === wpis)}>{p}</button>
            ))}
            <label className="ml-1 flex items-center gap-2 text-sm text-slate-600">
              albo wpisz:
              <input value={wpis} onChange={(e) => { setWpis(e.target.value); zaladuj(zLiczby(e.target.value)); }} aria-invalid={blad}
                className={`w-36 rounded-md border-2 px-2 py-1 ${blad ? "border-red-400" : "border-slate-300"}`} />
            </label>
          </>
        ) : (
          <>
            {PRZYKLADY_NOTACJI.map(([a, k]) => (
              <button key={a + k} type="button" onClick={() => { setAWpis(a); setKWpis(String(k)); zaladuj(zNotacji(a, k)); }}
                className={przycisk(a === aWpis && String(k) === kWpis)}>
                <Md inline>{`$${a.replace(",", "{,}")}\\cdot10^{${k}}$`}</Md>
              </button>
            ))}
            <span className="ml-1 flex flex-wrap items-center gap-1 text-sm text-slate-600">
              albo wpisz:
              <input value={aWpis} aria-label="liczba przed potęgą dziesiątki" aria-invalid={blad}
                onChange={(e) => { setAWpis(e.target.value); zaladuj(zNotacji(e.target.value, Number(kWpis))); }}
                className={`w-16 rounded-md border-2 px-2 py-1 ${blad ? "border-red-400" : "border-slate-300"}`} />
              · 10 do potęgi
              <input value={kWpis} aria-label="wykładnik" inputMode="numeric" aria-invalid={blad}
                onChange={(e) => { setKWpis(e.target.value); zaladuj(zNotacji(aWpis, Number(e.target.value))); }}
                className={`w-14 rounded-md border-2 px-2 py-1 ${blad ? "border-red-400" : "border-slate-300"}`} />
            </span>
          </>
        )}
      </div>
      {blad && (
        <p className="mt-1 text-sm text-red-700">
          {tryb === "naNotacje"
            ? "Wpisz dodatnią liczbę, np. 0,0045 albo 7 200 000 (najwyżej 16 cyfr)."
            : "Liczba z przodu musi być od 1 do 10 (np. 3,5), a wykładnik całkowity od −12 do 12."}
        </p>
      )}

      <div className="mt-4 text-center text-xl text-slate-800"><Md inline>{`$${zad.przed}$`}</Md></div>

      <div className="mt-2 overflow-x-auto pb-2">
        <div className="relative mx-auto" style={{ width: `${zad.cyfry.length * KR}rem`, height: "4.5rem" }}>
          {zad.cyfry.map((c, i) => {
            const dopisane = zad.dopisane.includes(i);
            const znaczaca = !dopisane && i >= pierwsza && i <= ostatnia;
            const styl = dopisane
              ? "border-dashed border-emerald-500 bg-emerald-50 text-emerald-700"
              : znaczaca ? "border-violet-300 bg-white text-slate-900" : "border-slate-200 bg-slate-50 text-slate-400";
            return (
              <span key={i}
                className={`absolute top-3 flex h-10 items-center justify-center rounded-md border text-2xl font-bold transition-opacity duration-500 ${styl} ${widoczne(i) ? "opacity-100" : "opacity-0"}`}
                style={{ left: `${i * KR + 0.1}rem`, width: `${KR - 0.2}rem` }}>
                {c}
              </span>
            );
          })}
          <span aria-hidden className="absolute top-3 text-4xl font-black text-red-600 transition-all duration-500"
            style={{ left: `${pozycja * KR - 0.3}rem`, lineHeight: "2.6rem" }}>
            ,
          </span>
          {ruchy > 0 && (
            <span className="absolute top-14 h-1 rounded bg-red-300 transition-all duration-500"
              style={{ left: `${Math.min(pozycja, zad.start) * KR}rem`, width: `${ruchy * KR}rem` }} />
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" disabled={koniec || biegnie} onClick={() => setGra(true)}
          className="rounded-lg bg-violet-700 px-4 py-1.5 font-semibold text-white disabled:opacity-40">▶ Pokaż ruch przecinka</button>
        <button type="button" disabled={koniec || biegnie} onClick={() => setPozycja((p) => p + kierunek)}
          className="rounded-lg border border-violet-300 bg-white px-3 py-1.5 font-semibold text-violet-800 disabled:opacity-40">Jeden krok</button>
        <button type="button" onClick={() => { setGra(false); setPozycja(zad.start); }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700">↺ Od nowa</button>
      </div>

      <div className="mt-4 rounded-lg bg-white p-3 text-slate-700 shadow-sm" aria-live="polite">
        {kierunek === 0 ? (
          <p>Nic nie przesuwamy: {tryb === "naNotacje" ? "przed przecinkiem jest już jedna cyfra, więc wykładnik to 0." : "wykładnik 0 oznacza mnożenie przez 1."}</p>
        ) : tryb === "naNotacje" ? (
          <>
            <p>
              Przesuwamy przecinek <b>{kierunek < 0 ? "w lewo" : "w prawo"}</b>, aż przed nim zostanie jedna cyfra różna od zera.{" "}
              {kierunek < 0 ? "Liczba jest duża, więc wykładnik będzie dodatni." : "Liczba jest mała, więc wykładnik będzie ujemny."}
            </p>
            <p className="mt-2 text-lg">
              Przesunięcia: <b className="text-red-600">{ruchy}</b>
              {ruchy > 0 && <> → wykładnik <b className="text-red-600">{kierunek < 0 ? ruchy : -ruchy}</b></>}
            </p>
          </>
        ) : (
          <>
            <p>
              Wykładnik jest <b>{kierunek > 0 ? "dodatni" : "ujemny"}</b>, więc przesuwamy przecinek o {ile} {ODMIANA(ile)}{" "}
              <b>{kierunek > 0 ? "w prawo" : "w lewo"}</b>: {kierunek > 0 ? "liczba robi się duża." : "liczba robi się mała."}
              {zad.dopisane.length > 0 && <> Gdy brakuje cyfr, dopisujemy <span className="font-semibold text-emerald-700">zera</span>.</>}
            </p>
            <p className="mt-2 text-lg">
              Przesunięcia: <b className="text-red-600">{ruchy}</b> z {ile}
            </p>
          </>
        )}
        {koniec && !blad && (
          <div className="mt-2 text-xl font-semibold text-violet-900">
            <Md inline>{`$${zad.przed}=${zad.po}$`}</Md>
          </div>
        )}
      </div>
    </div>
  );
}
