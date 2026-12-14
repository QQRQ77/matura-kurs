"use client";

import { useEffect, useState } from "react";
import Md from "@/components/Md";

/**
 * Animacja zamiany liczby na notację wykładniczą: przecinek przeskakuje cyfra po cyfrze,
 * aż przed nim zostanie jedna cyfra różna od zera. Licznik przesunięć daje wykładnik dziesiątki:
 * w lewo (duża liczba) wykładnik dodatni, w prawo (mała liczba) ujemny.
 */

type Liczba = { cyfry: string[]; przecinek: number };

const PRZYKLADY = ["36 000 000", "0,000036", "4 500", "0,0072", "150 000 000", "0,00000025"];

/** "0,000036" -> cyfry 0000036, przecinek po pierwszej cyfrze. Zwraca null, gdy wpis nie jest dodatnią liczbą. */
function parsuj(tekst: string): Liczba | null {
  const t = tekst.replace(/\s/g, "").replace(".", ",");
  if (!/^\d+(,\d+)?$/.test(t)) return null;
  const [calk, ulam = ""] = t.split(",");
  const cyfry = (calk + ulam).split("");
  if (!cyfry.some((c) => c !== "0") || cyfry.length > 16) return null;
  return { cyfry, przecinek: calk.length };
}

/** Docelowe miejsce przecinka: zaraz za pierwszą cyfrą różną od zera. */
const cel = (l: Liczba) => l.cyfry.findIndex((c) => c !== "0") + 1;

function wynikTex(l: Liczba) {
  const start = cel(l) - 1;
  let reszta = l.cyfry.slice(start + 1);
  while (reszta.length && reszta[reszta.length - 1] === "0") reszta = reszta.slice(0, -1);
  const a = l.cyfry[start] + (reszta.length ? "{,}" + reszta.join("") : "");
  return `${a}\\cdot10^{${l.przecinek - cel(l)}}`;
}

const KR = 2.25; // szerokość kratki z cyfrą (rem)

export default function NotacjaPrzecinek() {
  const [wpis, setWpis] = useState(PRZYKLADY[0]);
  const [liczba, setLiczba] = useState<Liczba>(() => parsuj(PRZYKLADY[0])!);
  const [pozycja, setPozycja] = useState(() => parsuj(PRZYKLADY[0])!.przecinek);
  const [gra, setGra] = useState(false);

  const docel = cel(liczba);
  const kierunek = Math.sign(docel - liczba.przecinek); // -1 w lewo, 1 w prawo
  const ruchy = Math.abs(pozycja - liczba.przecinek);
  const koniec = pozycja === docel;
  const wykladnik = kierunek < 0 ? ruchy : -ruchy;

  useEffect(() => {
    if (!gra || koniec) return;
    const t = setTimeout(() => setPozycja((p) => p + kierunek), 700);
    return () => clearTimeout(t);
  }, [gra, koniec, pozycja, kierunek]);

  function ustaw(t: string) {
    setWpis(t);
    const l = parsuj(t);
    if (l) {
      setLiczba(l);
      setPozycja(l.przecinek);
      setGra(false);
    }
  }

  const blad = parsuj(wpis) === null;
  const biegnie = gra && !koniec;

  return (
    <div className="my-6 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
      <p className="font-semibold text-violet-900">Animacja: przesuwamy przecinek</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {PRZYKLADY.map((p) => (
          <button key={p} type="button" onClick={() => ustaw(p)}
            className={`rounded-md border px-2 py-1 text-sm ${p === wpis ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            {p}
          </button>
        ))}
        <label className="ml-1 flex items-center gap-2 text-sm text-slate-600">
          albo wpisz:
          <input value={wpis} onChange={(e) => ustaw(e.target.value)} aria-invalid={blad}
            className={`w-36 rounded-md border-2 px-2 py-1 ${blad ? "border-red-400" : "border-slate-300"}`} />
        </label>
      </div>
      {blad && <p className="mt-1 text-sm text-red-700">Wpisz dodatnią liczbę, np. 0,0045 albo 7 200 000 (najwyżej 16 cyfr).</p>}

      <div className="mt-5 overflow-x-auto pb-2">
        <div className="relative mx-auto" style={{ width: `${liczba.cyfry.length * KR}rem`, height: "4.5rem" }}>
          {liczba.cyfry.map((c, i) => {
            const znaczaca = i >= docel - 1 && liczba.cyfry.slice(i).some((x) => x !== "0");
            return (
              <span key={i}
                className={`absolute top-3 flex h-10 items-center justify-center rounded-md border text-2xl font-bold ${znaczaca ? "border-violet-300 bg-white text-slate-900" : "border-slate-200 bg-slate-50 text-slate-400"}`}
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
              style={{ left: `${Math.min(pozycja, liczba.przecinek) * KR}rem`, width: `${ruchy * KR}rem` }} />
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" disabled={koniec || biegnie} onClick={() => setGra(true)}
          className="rounded-lg bg-violet-700 px-4 py-1.5 font-semibold text-white disabled:opacity-40">▶ Pokaż ruch przecinka</button>
        <button type="button" disabled={koniec || biegnie} onClick={() => setPozycja((p) => p + kierunek)}
          className="rounded-lg border border-violet-300 bg-white px-3 py-1.5 font-semibold text-violet-800 disabled:opacity-40">Jeden krok</button>
        <button type="button" onClick={() => { setGra(false); setPozycja(liczba.przecinek); }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700">↺ Od nowa</button>
      </div>

      <div className="mt-4 rounded-lg bg-white p-3 text-slate-700 shadow-sm" aria-live="polite">
        {kierunek === 0 ? (
          <p>Ta liczba ma już jedną cyfrę przed przecinkiem, więc nic nie przesuwamy, a wykładnik to 0.</p>
        ) : (
          <>
            <p>
              Przesuwamy przecinek <b>{kierunek < 0 ? "w lewo" : "w prawo"}</b>, aż przed nim zostanie jedna cyfra różna od zera.{" "}
              {kierunek < 0 ? "Liczba jest duża, więc wykładnik będzie dodatni." : "Liczba jest mała, więc wykładnik będzie ujemny."}
            </p>
            <p className="mt-2 text-lg">
              Przesunięcia: <b className="text-red-600">{ruchy}</b>
              {ruchy > 0 && <> → wykładnik <b className="text-red-600">{wykladnik}</b></>}
            </p>
          </>
        )}
        {koniec && !blad && (
          <div className="mt-2 text-xl font-semibold text-violet-900">
            <Md inline>{`$${wpis.replace(/\s/g, "").replace(/[,.]/, "{,}")}=${wynikTex(liczba)}$`}</Md>
          </div>
        )}
      </div>
    </div>
  );
}
