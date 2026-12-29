import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PrzegladPowtorek from "@/components/powtorki/PrzegladPowtorek";
import { lekcjePowtorek } from "@/lib/elementyPowtorek";
import { fiszkiSpis } from "@/lib/fiszki";
import { supabaseSkonfigurowany } from "@/lib/supabase/config";
import { aktualnyUzytkownik } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Powtórki" };

async function InfoKonta() {
  if (!supabaseSkonfigurowany) return null;
  const u = await aktualnyUzytkownik();
  if (u) return <p className="mt-2 text-sm text-emerald-700">✓ Powtórki zapisują się na Twoim koncie, więc zobaczysz je też na innym urządzeniu.</p>;
  return (
    <p className="mt-2 text-sm text-slate-600">
      Powtórki zapisują się w tej przeglądarce. <Link href="/logowanie?next=/powtorki" className="font-medium text-indigo-700 hover:underline">Zaloguj się</Link>, żeby
      trzymać je na koncie i mieć je na każdym urządzeniu.
    </p>
  );
}

export default function PowtorkiPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Powtórki</h1>
      <p className="mt-2 text-slate-600">
        Każde zadanie z lekcji i zadanie ze sprawdzianu, które rozwiążesz, trafia tutaj z oceną, a z quizów te pytania, w których
        się pomylisz. Do tego dochodzą quizy z teorii (wzory, pojęcia, pułapki) z lekcji, które zaczynasz. System wylicza, kiedy
        zaczniesz je zapominać, i wtedy daje Ci je do powtórki: źle rozwiązane wracają po kilku minutach i następnego dnia, dobrze
        rozwiązane coraz rzadziej (pierwszy raz po ok. tygodniu, potem po miesiącu…). Zadań jest najwyżej 60 dziennie, a reszta
        zaległych czeka na kolejne dni. Wystarczy codziennie zrobić to, co jest na dziś.
      </p>
      <Suspense>
        <InfoKonta />
      </Suspense>
      <details className="mt-3 text-sm text-slate-600">
        <summary className="cursor-pointer font-medium text-indigo-700">Jak oceniamy zadania?</summary>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          <li>Zadanie zamknięte, liczbowe i pytanie z quizu: liczy się pierwsza odpowiedź. Dobra = „dobrze”, zła = „nie umiem”. Pytanie z quizu bez pomyłki nie wraca do powtórek.</li>
          <li>Zadanie otwarte i zadanie ze sprawdzianu: dobry wynik końcowy za pierwszym razem = „dobrze”. Po rozwiązaniu krok po kroku: co najmniej połowa kroków zrobiona samodzielnie = „trudne”, mniej = „nie umiem”. Możesz to zmienić, gdy przyznasz sobie punkty wg kryteriów.</li>
          <li>Quiz z teorii: wybierasz jedną z czterech odpowiedzi. Dobra = „dobrze”, zła = „nie umiem”, a po odpowiedzi widzisz wyjaśnienie.</li>
          <li>Terminy liczy algorytm FSRS (następca algorytmu SuperMemo, używany m.in. w Anki), tak żeby zadanie wracało, gdy szansa, że je pamiętasz, spada do około 90%.</li>
        </ul>
      </details>
      <div className="mt-6">
        <PrzegladPowtorek lekcje={lekcjePowtorek()} fiszki={fiszkiSpis()} />
      </div>
    </div>
  );
}
