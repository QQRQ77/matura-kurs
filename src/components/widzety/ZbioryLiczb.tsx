"use client";

import { useState } from "react";
import Md from "@/components/Md";

/**
 * Gra „Do którego zbioru należy liczba?”: uczeń wskazuje najmniejszy zbiór (ℕ, ℤ, ℚ albo liczby niewymierne),
 * a diagram zbiorów zapala wszystkie zbiory, do których liczba należy, i pokazuje ją w najmniejszym z nich.
 */

type Zbior = "N" | "Z" | "Q" | "IW";

const LICZBY: { tex: string; zbior: Zbior; dlaczego: string }[] = [
  { tex: "7", zbior: "N", dlaczego: "$7$ to liczba naturalna. Każda liczba naturalna jest też całkowita, wymierna i rzeczywista." },
  { tex: "-3", zbior: "Z", dlaczego: "$-3$ jest całkowita, ale nie naturalna, bo liczby naturalne nie są ujemne." },
  { tex: "0", zbior: "N", dlaczego: "W polskiej szkole $0$ należy do liczb naturalnych: $\\mathbb{N}=\\{0,1,2,3,\\ldots\\}$." },
  { tex: "\\frac{2}{5}", zbior: "Q", dlaczego: "To ułamek dwóch liczb całkowitych, który nie jest liczbą całkowitą. Jest wymierny." },
  { tex: "-1{,}25", zbior: "Q", dlaczego: "$-1{,}25=-\\frac{125}{100}=-\\frac54$. Skończony ułamek dziesiętny to zawsze liczba wymierna." },
  { tex: "0{,}(6)", zbior: "Q", dlaczego: "$0{,}(6)=0{,}666\\ldots=\\frac23$. Rozwinięcie okresowe oznacza liczbę wymierną." },
  { tex: "\\sqrt{2}", zbior: "IW", dlaczego: "$2$ nie jest kwadratem liczby naturalnej, więc $\\sqrt2=1{,}41421\\ldots$ jest niewymierny." },
  { tex: "\\sqrt{16}", zbior: "N", dlaczego: "$\\sqrt{16}=4$, bo $4^2=16$. Pierwiastek wygląda groźnie, ale wynik jest naturalny." },
  { tex: "\\pi", zbior: "IW", dlaczego: "$\\pi=3{,}14159\\ldots$ ma nieskończone, nieokresowe rozwinięcie. Jest niewymierna." },
  { tex: "-\\sqrt{9}", zbior: "Z", dlaczego: "$-\\sqrt9=-3$. To liczba całkowita ujemna." },
  { tex: "\\frac{12}{4}", zbior: "N", dlaczego: "$\\frac{12}{4}=3$. Zanim ocenisz liczbę, uprość ją." },
  { tex: "\\sqrt{\\frac14}", zbior: "Q", dlaczego: "$\\sqrt{\\frac14}=\\frac12$, bo $\\left(\\frac12\\right)^2=\\frac14$." },
  { tex: "3{,}14", zbior: "Q", dlaczego: "$3{,}14=\\frac{314}{100}$ to skończony ułamek dziesiętny. To tylko przybliżenie liczby $\\pi$, a nie $\\pi$." },
  { tex: "\\sqrt{8}", zbior: "IW", dlaczego: "$8$ nie jest kwadratem liczby naturalnej, więc $\\sqrt8=2\\sqrt2$ jest niewymierny." },
  { tex: "-\\frac{10}{5}", zbior: "Z", dlaczego: "$-\\frac{10}{5}=-2$, czyli liczba całkowita." },
  { tex: "1{,}010010001\\ldots", zbior: "IW", dlaczego: "Bloki zer są coraz dłuższe, więc cyfry nigdy nie zaczną się powtarzać w stałym okresie. Liczba jest niewymierna." },
];

const NAZWY: Record<Zbior, string> = { N: "ℕ naturalna", Z: "ℤ całkowita", Q: "ℚ wymierna", IW: "niewymierna" };
/** Zbiory, do których należy liczba o danym „najmniejszym zbiorze”. */
const NALEZY: Record<Zbior, Zbior[]> = { N: ["N", "Z", "Q"], Z: ["Z", "Q"], Q: ["Q"], IW: ["IW"] };

export default function ZbioryLiczb() {
  const [nr, setNr] = useState(0);
  const [wybor, setWybor] = useState<Zbior | null>(null);
  const [wynik, setWynik] = useState({ dobre: 0, wszystkie: 0 });
  const l = LICZBY[nr];
  const dobrze = wybor === l.zbior;

  function odpowiedz(z: Zbior) {
    if (wybor) return;
    setWybor(z);
    setWynik((w) => ({ dobre: w.dobre + (z === l.zbior ? 1 : 0), wszystkie: w.wszystkie + 1 }));
  }
  function nastepna(i = (nr + 1) % LICZBY.length) {
    setNr(i);
    setWybor(null);
  }

  const zapal = (z: Zbior) => wybor !== null && NALEZY[l.zbior].includes(z);
  const tutaj = (z: Zbior) => wybor !== null && l.zbior === z;
  const zeton = (
    <span className="mt-1 inline-block rounded-full bg-amber-300 px-3 py-0.5 text-lg font-bold text-slate-900 shadow">
      <Md inline>{`$${l.tex}$`}</Md>
    </span>
  );
  const ramka = (z: Zbior, kolor: string) =>
    `rounded-xl border-2 p-2 transition-colors duration-500 ${zapal(z) ? kolor : "border-slate-300 bg-white"}`;

  return (
    <div className="my-6 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
      <p className="font-semibold text-violet-900">Gra: do którego zbioru należy liczba?</p>
      <p className="mt-1 text-sm text-slate-600">Wskaż <b>najmniejszy</b> zbiór, do którego należy liczba. Diagram pokaże, gdzie ona leży.</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {LICZBY.map((x, i) => (
          <button key={x.tex} type="button" onClick={() => nastepna(i)}
            className={`rounded-md border px-2 py-0.5 text-sm ${i === nr ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
            <Md inline>{`$${x.tex}$`}</Md>
          </button>
        ))}
      </div>

      <div className="mt-4 text-center text-3xl"><Md inline>{`$${l.tex}$`}</Md></div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(["N", "Z", "Q", "IW"] as Zbior[]).map((z) => (
          <button key={z} type="button" disabled={wybor !== null} onClick={() => odpowiedz(z)}
            className={`rounded-lg border-2 px-3 py-2 font-semibold ${
              wybor === null ? "border-violet-300 bg-white text-violet-900 hover:bg-violet-50"
                : z === l.zbior ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                : z === wybor ? "border-red-400 bg-red-50 text-red-700" : "border-slate-200 bg-white text-slate-400"}`}>
            {NAZWY[z]}
          </button>
        ))}
      </div>

      {/* Diagram zbiorów: ℝ = ℚ ∪ niewymierne, ℕ ⊂ ℤ ⊂ ℚ */}
      <div className={`mt-4 rounded-2xl border-2 p-2 ${wybor ? "border-slate-500 bg-slate-100" : "border-slate-300 bg-white"}`}>
        <p className="px-1 text-sm font-bold text-slate-600">ℝ liczby rzeczywiste</p>
        <div className="mt-1 grid gap-2 sm:grid-cols-[2fr_1fr]">
          <div className={ramka("Q", "border-violet-500 bg-violet-100")}>
            <p className="text-sm font-bold text-violet-800">ℚ wymierne {tutaj("Q") && zeton}</p>
            <div className={`mt-1 ${ramka("Z", "border-blue-500 bg-blue-100")}`}>
              <p className="text-sm font-bold text-blue-800">ℤ całkowite {tutaj("Z") && zeton}</p>
              <div className={`mt-1 ${ramka("N", "border-emerald-500 bg-emerald-100")}`}>
                <p className="text-sm font-bold text-emerald-800">ℕ naturalne {tutaj("N") && zeton}</p>
              </div>
            </div>
          </div>
          <div className={ramka("IW", "border-red-500 bg-red-100")}>
            <p className="text-sm font-bold text-red-800">niewymierne {tutaj("IW") && zeton}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 min-h-16 rounded-lg bg-white p-3 text-slate-700 shadow-sm" aria-live="polite">
        {wybor === null ? (
          <p className="text-slate-500">Wybierz zbiór. Pamiętaj: najpierw uprość liczbę, jeśli się da.</p>
        ) : (
          <>
            <p className={`font-semibold ${dobrze ? "text-emerald-700" : "text-red-700"}`}>
              {dobrze ? "Dobrze!" : `Nie. Najmniejszy zbiór to: ${NAZWY[l.zbior]}.`}
            </p>
            <div className="mt-1"><Md>{l.dlaczego}</Md></div>
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" disabled={wybor === null} onClick={() => nastepna()}
          className="rounded-lg bg-violet-700 px-4 py-1.5 font-semibold text-white disabled:opacity-40">Następna liczba →</button>
        <span className="text-sm text-slate-600">Wynik: {wynik.dobre} z {wynik.wszystkie}</span>
      </div>
    </div>
  );
}
