"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { OPIS_STATUSU, statusKroku, useWynikDiagnozy, zapiszWynikDiagnozy, type WynikDiagnozy } from "@/lib/diagnoza";
import { LITERY, kolejnoscOdpowiedzi, noweZiarno } from "@/lib/losowanie";

const NIE_WIEM = -1;

export type PytanieTestu = {
  id: string;
  krok: number;
  typ: string;
  tresc: ReactNode;
  opcje: ReactNode[];
  poprawna: number;
  wyjasnienie: ReactNode;
};

export type KrokTestu = { numer: number; tytul: string; etap: string; href?: string };

function podsumuj(pytania: PytanieTestu[], odp: Record<string, number>) {
  const kroki: Record<string, [number, number]> = {};
  for (const p of pytania) {
    const [d, w] = kroki[p.krok] ?? [0, 0];
    kroki[p.krok] = [d + (odp[p.id] === p.poprawna ? 1 : 0), w + 1];
  }
  return kroki;
}

/** Test startowy: pytania po jednym (bez podpowiedzi w trakcie), na końcu wynik dla każdego kroku ścieżki. */
export default function TestStartowyKlient({ pytania, kroki, wersja }: { pytania: PytanieTestu[]; kroki: KrokTestu[]; wersja: number }) {
  const zapisany = useWynikDiagnozy();
  const [tryb, setTryb] = useState<"wstep" | "test" | "wynik">("wstep");
  const [nr, setNr] = useState(0);
  const [odp, setOdp] = useState<Record<string, number>>({});
  /** ziarno kolejności odpowiedzi, nowe przy każdym starcie testu („Wstecz” nie zmienia kolejności) */
  const [ziarno, setZiarno] = useState("");
  /** wynik z tej sesji, gdy przeglądarka nie pozwala zapisać go w localStorage */
  const [lokalny, setLokalny] = useState<WynikDiagnozy | null>(null);

  const wynikZapisany = (zapisany && zapisany.wersja === wersja ? zapisany : null) ?? lokalny;
  const pokazWynik = tryb === "wynik" || (tryb === "wstep" && wynikZapisany);

  const odpowiedz = (j: number) => {
    const nowe = { ...odp, [pytania[nr].id]: j };
    setOdp(nowe);
    if (nr + 1 < pytania.length) {
      setNr(nr + 1);
      return;
    }
    const w: WynikDiagnozy = { wersja, data: new Date().toISOString(), odp: nowe, kroki: podsumuj(pytania, nowe) };
    zapiszWynikDiagnozy(w);
    setLokalny(w);
    setTryb("wynik");
  };

  const start = () => {
    setOdp({});
    setNr(0);
    setZiarno(noweZiarno());
    setTryb("test");
  };

  if (pokazWynik && wynikZapisany) return <Wynik pytania={pytania} kroki={kroki} wynik={wynikZapisany} onNowy={start} />;

  if (tryb === "wstep")
    return (
      <div className="my-6 rounded-xl border-2 border-indigo-200 bg-white p-6">
        <p className="text-lg font-bold">🧭 Test startowy: {pytania.length} pytań, ok. 30–40 minut</p>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-700">
          <li>Każde pytanie to jeden typ zadania z matury podstawowej, od łatwych do trudniejszych.</li>
          <li>Przygotuj kartkę i kalkulator. Wzory możesz sprawdzać na karcie wzorów CKE.</li>
          <li><b>Nie zgaduj.</b> Jeśli nie wiesz, kliknij „Nie wiem”. Wtedy wynik naprawdę pokaże, czego się uczyć.</li>
          <li>Poprawne odpowiedzi zobaczysz dopiero na końcu, razem z planem: które kroki ścieżki umiesz, a które są do nauki.</li>
        </ul>
        <button type="button" onClick={start} className="mt-5 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800">
          Zaczynam test →
        </button>
      </div>
    );

  const p = pytania[nr];
  const wybrana = odp[p.id];
  return (
    <div data-czas="zadania" className="my-6 rounded-xl border-2 border-indigo-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-semibold text-indigo-800">Pytanie {nr + 1} z {pytania.length}</span>
        <div className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={pytania.length} aria-valuenow={nr}>
          <div className="h-full bg-indigo-500" style={{ width: `${(100 * nr) / pytania.length}%` }} />
        </div>
      </div>
      <div className="mt-4 font-medium [&_img]:mx-auto [&_img]:w-full [&_img]:max-w-md">{p.tresc}</div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {kolejnoscOdpowiedzi(p.opcje.length, `${ziarno}|${p.id}`).map((j, miejsce) => (
          <button key={j} type="button" onClick={() => odpowiedz(j)}
            className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition hover:border-indigo-400 hover:bg-indigo-50 ${wybrana === j ? "border-indigo-600 bg-indigo-50" : "border-slate-300"}`}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold">{LITERY[miejsce]}</span>
            <span className="min-w-0 flex-1">{p.opcje[j]}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {nr > 0 && (
          <button type="button" onClick={() => setNr(nr - 1)} className="rounded-lg border-2 border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
            ← Wstecz
          </button>
        )}
        <button type="button" onClick={() => odpowiedz(NIE_WIEM)}
          className={`rounded-lg border-2 px-4 py-2 text-sm font-semibold ${wybrana === NIE_WIEM ? "border-slate-600 bg-slate-100" : "border-slate-300 text-slate-700"}`}>
          🤷 Nie wiem
        </button>
      </div>
    </div>
  );
}

function Wynik({ pytania, kroki, wynik, onNowy }: { pytania: PytanieTestu[]; kroki: KrokTestu[]; wynik: WynikDiagnozy; onNowy: () => void }) {
  const dobre = pytania.filter((p) => wynik.odp[p.id] === p.poprawna).length;
  const pierwszy = kroki.find((k) => wynik.kroki[k.numer] && statusKroku(wynik.kroki[k.numer]) !== "umiesz");
  const data = new Date(wynik.data).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="my-6 rounded-xl border-2 border-indigo-200 bg-white p-5">
      <p className="text-sm text-slate-500">Twój test startowy z {data}</p>
      <p className="mt-1 text-2xl font-bold">
        {dobre} z {pytania.length} typów zadań już umiesz
      </p>
      <p className="mt-2 text-slate-700">
        {pierwszy ? (
          <>
            Zacznij od <b>kroku {pierwszy.numer}: {pierwszy.tytul}</b>. Kroki oznaczone „umiesz” możesz przejrzeć szybko i od razu zrobić
            sprawdzian na ich końcu.
          </>
        ) : (
          <>Wszystkie odpowiedzi dobre! Przejrzyj kroki szybko, rób sprawdziany i przejdź do pełnych arkuszy (krok 12).</>
        )}
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-200 px-3 py-2">Krok ścieżki</th>
              <th className="border border-slate-200 px-3 py-2">Pytania</th>
              <th className="border border-slate-200 px-3 py-2">Wynik</th>
            </tr>
          </thead>
          <tbody>
            {kroki.map((k) => {
              const s = wynik.kroki[k.numer];
              if (!s) return null;
              const st = OPIS_STATUSU[statusKroku(s)];
              return (
                <tr key={k.numer}>
                  <td className="border border-slate-200 px-3 py-2">
                    {k.href ? <Link href={k.href} className="font-semibold text-indigo-700 hover:underline">{k.numer}. {k.tytul}</Link> : <span className="font-semibold">{k.numer}. {k.tytul}</span>}
                  </td>
                  <td className="border border-slate-200 px-3 py-2 whitespace-nowrap" aria-label={`${s[0]} z ${s[1]} dobrze`}>
                    {pytania.filter((p) => p.krok === k.numer).map((p) => {
                      const o = wynik.odp[p.id];
                      return <span key={p.id} title={p.typ} className="mr-1">{o === p.poprawna ? "✅" : o === NIE_WIEM || o === undefined ? "❔" : "❌"}</span>;
                    })}
                  </td>
                  <td className="border border-slate-200 px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${st.styl}`}>{st.napis}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">✅ dobrze · ❌ źle · ❔ „Nie wiem”. Wynik jest zapisany w tej przeglądarce i widać go na stronie ścieżki maturalnej.</p>

      <details className="mt-4">
        <summary className="cursor-pointer font-semibold text-indigo-800">Pokaż pytania z poprawnymi odpowiedziami</summary>
        <ol className="mt-3 space-y-4" style={{ listStyle: "none", paddingLeft: 0 }}>
          {pytania.map((p, i) => {
            const o = wynik.odp[p.id];
            const dobrze = o === p.poprawna;
            return (
              <li key={p.id} className={`rounded-lg border-l-4 p-3 ${dobrze ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{i + 1}. {p.typ} · krok {p.krok}</p>
                <div className="mt-1 [&_img]:w-full [&_img]:max-w-sm">{p.tresc}</div>
                <p className="mt-1 text-sm">
                  Twoja odpowiedź: <b>{o === undefined || o === NIE_WIEM ? "nie wiem" : p.opcje[o]}</b>
                  {!dobrze && <> · poprawna: <b>{p.opcje[p.poprawna]}</b></>}
                </p>
                <p className="mt-1 text-sm text-slate-700">{p.wyjasnienie}</p>
              </li>
            );
          })}
        </ol>
      </details>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/matura" className="rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800">Zobacz swój plan na ścieżce →</Link>
        <button type="button" onClick={onNowy} className="rounded-lg border-2 border-indigo-700 px-4 py-2 font-semibold text-indigo-700">Zrób test od nowa</button>
      </div>
    </div>
  );
}
