"use client";

import { useState } from "react";

/** Pole „Zapytaj AI” pod sekcją teorii: gotowe prompty do skopiowania do dowolnego czatu AI. */
export default function ZapytajAI({ prompty }: { prompty: { label: string; prompt: string }[] }) {
  const [skopiowany, setSkopiowany] = useState<number | null>(null);
  const [otwarty, setOtwarty] = useState<number | null>(null);

  const kopiuj = async (i: number) => {
    try {
      await navigator.clipboard.writeText(prompty[i].prompt);
    } catch {
      // starsze przeglądarki: zaznaczamy tekst, uczeń kopiuje sam
      setOtwarty(i);
      return;
    }
    setSkopiowany(i);
    setTimeout(() => setSkopiowany((s) => (s === i ? null : s)), 2500);
  };

  return (
    <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
      <p className="font-semibold text-sky-900">🤖 Chcesz wiedzieć więcej, potrzebujesz dodatkowych wyjaśnień? Zapytaj AI.</p>
      <p className="mt-1 text-sm text-sky-800">
        Skopiuj prompt i wklej go do czatu AI, z którego korzystasz (np. Claude albo ChatGPT).
      </p>
      <ul className="mt-3 space-y-2" style={{ listStyle: "none", paddingLeft: 0 }}>
        {prompty.map((p, i) => (
          <li key={i} data-pole={`aiPrompts[${i}]`} className="rounded-lg bg-white p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setOtwarty(otwarty === i ? null : i)} aria-expanded={otwarty === i}
                className="text-left font-medium text-slate-800 hover:text-sky-800">
                {otwarty === i ? "▾" : "▸"} {p.label}
              </button>
              <button type="button" onClick={() => kopiuj(i)}
                className={`ml-auto rounded-md px-3 py-1 text-sm font-semibold ${skopiowany === i ? "bg-emerald-600 text-white" : "bg-sky-700 text-white hover:bg-sky-800"}`}>
                {skopiowany === i ? "✓ Skopiowano" : "📋 Skopiuj prompt"}
              </button>
            </div>
            {otwarty === i && (
              <textarea readOnly value={p.prompt} rows={5} onFocus={(e) => e.currentTarget.select()}
                className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 p-2 text-sm text-slate-700" />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
