"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMinuta } from "@/components/powtorki/LicznikPowtorek";
import { celWDniu, DOMYSLNY_CEL_XP, synchronizujCel, useCele, ustawCel } from "@/lib/celDnia";
import { dodajDni, dzien, PODSTAWA_XP, policzPostepy } from "@/lib/postepy";
import { useStanPowtorek } from "@/lib/powtorki";
import { odmianaDni } from "./tekst";
import WyborCelu from "./WyborCelu";

const TYGODNIE = 8;
const DNI_TYG = ["pn", "wt", "śr", "cz", "pt", "sb", "nd"];

function kolorDnia(xp: number | undefined, zamrozony: boolean, cel: number) {
  if (zamrozony) return "bg-sky-100 text-sky-600";
  if (xp === undefined) return "bg-slate-100";
  if (xp >= cel) return "bg-orange-500";
  if (xp >= cel / 2) return "bg-orange-300";
  return "bg-orange-200";
}

/** Punkty (XP), seria dni nauki, cel dnia i kalendarz ostatnich tygodni. */
export default function PanelPostepow() {
  const stan = useStanPowtorek();
  const minuta = useMinuta();
  const cele = useCele();
  const [zmianaCelu, setZmianaCelu] = useState(false);
  const przyciskCelu = useRef<HTMLButtonElement>(null);
  useEffect(() => void synchronizujCel(), []);
  if (!stan || minuta === 0) return <p className="text-slate-500">Wczytuję postępy…</p>;
  const teraz = new Date(minuta * 60_000);
  const p = policzPostepy(stan, teraz);
  const { seria } = p;
  const dzisKlucz = dzien(teraz);
  const cel = celWDniu(cele, dzisKlucz);
  const celProcent = Math.min(100, Math.floor((100 * p.xpDzis) / cel));
  const zamrozone = new Set(seria.zamrozone);

  // kalendarz: od poniedziałku sprzed TYGODNIE-1 tygodni do niedzieli bieżącego tygodnia
  const poniedzialek = dodajDni(teraz, -((teraz.getDay() + 6) % 7) - 7 * (TYGODNIE - 1));
  const tygodnie = Array.from({ length: TYGODNIE }, (_, t) =>
    Array.from({ length: 7 }, (_, d) => {
      const data = dodajDni(poniedzialek, 7 * t + d);
      const k = dzien(data);
      return { k, data, xp: p.dni.get(k), przyszly: k > dzisKlucz };
    }),
  );

  const zamknijZmiane = () => {
    setZmianaCelu(false);
    przyciskCelu.current?.focus();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={`rounded-xl p-5 ${seria.dzis ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white" : "bg-white ring-1 ring-slate-200"}`}>
          <p className={`text-sm font-semibold ${seria.dzis ? "text-orange-50" : "text-slate-500"}`}>Seria</p>
          <p className="mt-1 text-4xl font-bold">
            <span aria-hidden className={seria.dzis ? "" : "grayscale"}>🔥</span> {seria.dni}{" "}
            <span className="text-lg font-semibold">{odmianaDni(seria.dni)}</span>
          </p>
          <p className={`mt-1 text-sm ${seria.dzis ? "text-orange-50" : "text-slate-500"}`}>Rekord: {seria.rekord} {odmianaDni(seria.rekord)}</p>
        </div>
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <p className="text-sm font-semibold text-slate-500">Punkty</p>
          <p className="mt-1 text-4xl font-bold text-amber-600">{p.xp} <span className="text-lg font-semibold">XP</span></p>
          <p className="mt-1 text-sm text-slate-500">za wszystkie zadania i powtórki</p>
        </div>
        <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-500">Cel na dziś</p>
            <button ref={przyciskCelu} type="button" aria-label="Zmień cel na dziś" aria-expanded={zmianaCelu} aria-controls="zmiana-celu"
              onClick={() => setZmianaCelu(!zmianaCelu)}
              className="-my-1 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
              ✎ Zmień
            </button>
          </div>
          <p className="mt-1 text-4xl font-bold text-slate-800">
            {p.xpDzis}<span className="text-lg font-semibold text-slate-500"> / {cel} XP</span>
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={celProcent} aria-valuemin={0} aria-valuemax={100} aria-label="Cel na dziś">
            <div className={`h-full transition-all ${celProcent >= 100 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${celProcent}%` }} />
          </div>
          {celProcent >= 100 && <p className="mt-1 text-sm font-medium text-emerald-700">✓ Cel osiągnięty!</p>}
        </div>
      </div>

      {zmianaCelu && (
        <WyborCelu id="zmiana-celu" cel={cel} onZamknij={zamknijZmiane}
          onWybierz={(xp) => {
            ustawCel(dzisKlucz, xp);
            zamknijZmiane();
          }} />
      )}

      <div className={`rounded-xl p-4 ${seria.dzis ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
        {seria.dzis ? (
          <p>
            ✓ Dzisiejsza nauka zaliczona – seria trwa.{" "}
            {p.xpDzis < cel && <>Do celu dnia brakuje {cel - p.xpDzis} XP.</>}
          </p>
        ) : (
          <p>
            {seria.dni > 0
              ? <>Rozwiąż dziś choć jedno zadanie albo zrób jedną powtórkę, żeby nie stracić serii {seria.dni} {odmianaDni(seria.dni)}.</>
              : <>Rozwiąż dziś jedno zadanie albo zrób jedną powtórkę, żeby zacząć serię.</>}{" "}
            {seria.dni > 0 && (seria.zamrozenieWykorzystane
              ? "Wolny dzień w tym tygodniu jest już wykorzystany."
              : "Jeśli dziś się nie uda, seria przetrwa (masz jeden wolny dzień w tygodniu).")}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/powtorki" className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">🔁 Powtórki na dziś</Link>
          <Link href="/matura" className="rounded-lg border-2 border-indigo-700 px-4 py-2 font-semibold text-indigo-800 hover:bg-indigo-50">Ścieżka maturalna</Link>
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
        <p className="font-semibold">Ostatnie {TYGODNIE} tygodni</p>
        <div className="mt-3 overflow-x-auto">
          <table className="border-separate" style={{ borderSpacing: 4 }}>
            <thead>
              <tr>
                {DNI_TYG.map((d) => <th key={d} className="w-8 text-xs font-medium text-slate-500">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {tygodnie.map((tydz, t) => (
                <tr key={t}>
                  {tydz.map(({ k, data, xp, przyszly }) => {
                    const zam = zamrozone.has(k);
                    const opis = `${data.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" })}: ${
                      przyszly ? "jeszcze przed Tobą" : zam ? "wolny dzień (seria przetrwała)" : xp !== undefined ? `${xp} XP` : "bez nauki"}`;
                    return (
                      <td key={k} title={opis} aria-label={opis}
                        className={`h-8 w-8 rounded-md text-center text-[10px] ${przyszly ? "bg-white ring-1 ring-slate-100" : kolorDnia(xp, zam, celWDniu(cele, k))} ${k === dzisKlucz ? "ring-2 ring-indigo-500" : ""}`}>
                        {zam ? "❄" : data.getDate() === 1 ? <span className="font-semibold text-slate-600">{data.toLocaleDateString("pl-PL", { month: "short" })}</span> : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-orange-200 align-middle" />trochę nauki</span>
          <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-orange-500 align-middle" />cel dnia osiągnięty</span>
          <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-sky-100 align-middle" />❄ wolny dzień w serii</span>
        </p>
      </div>

      <details className="rounded-xl bg-white p-5 text-sm text-slate-700 ring-1 ring-slate-200">
        <summary className="cursor-pointer font-semibold text-indigo-700">Jak liczymy punkty i serię?</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-6">
          <li>
            Za każde rozwiązane zadanie dostajesz punkty: pytanie z quizu {PODSTAWA_XP.q} XP, zadanie z lekcji {PODSTAWA_XP.z} XP,
            zadanie ze sprawdzianu {PODSTAWA_XP.b} XP, pytanie z teorii w powtórkach {PODSTAWA_XP.t} XP.
          </li>
          <li>Pełne punkty są za dobrą odpowiedź (w zadaniu otwartym: wszystkie kroki zrobione samodzielnie). Za co najmniej połowę kroków jest 60%, a za próbę z błędem 20% – też się liczy.</li>
          <li>To samo zadanie daje punkty raz dziennie, za pierwszą próbę danego dnia. Powtórki z kolejnych dni dają punkty znowu.</li>
          <li>Seria to liczba dni z rzędu, z co najmniej jednym rozwiązanym zadaniem lub powtórką. Dzień kończy się o północy.</li>
          <li>Raz w tygodniu (od poniedziałku do niedzieli) możesz zrobić jeden dzień przerwy: seria wtedy nie rośnie, ale też nie przepada. Dwa dni przerwy z rzędu kończą serię.</li>
          <li>Cel dnia ustawiasz samodzielnie przyciskiem „Zmień”. Na początku to {DOMYSLNY_CEL_XP} XP – mniej więcej 5 zadań. Zmiana celu nie wpływa na serię ani na minione dni w kalendarzu.</li>
        </ul>
      </details>
    </div>
  );
}
