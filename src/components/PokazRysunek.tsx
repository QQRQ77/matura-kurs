"use client";

import { useState, type ReactNode } from "react";

export function PrzyciskRysunku({ widoczny, onClick }: { widoczny: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={widoczny}
      className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
    >
      {widoczny ? "✕ Ukryj rysunek" : "✏️ Pokaż rysunek"}
    </button>
  );
}

export function RamkaRysunku({ children }: { children: ReactNode }) {
  return <div className="my-3 rounded-lg border border-slate-200 bg-white p-3">{children}</div>;
}

/** Przycisk „Pokaż rysunek” z rysunkiem rozwijanym pod spodem (dla przykładów). */
export default function PokazRysunek({ rysunek }: { rysunek: ReactNode }) {
  const [widoczny, setWidoczny] = useState(false);
  return (
    <div className="mt-2">
      <PrzyciskRysunku widoczny={widoczny} onClick={() => setWidoczny((v) => !v)} />
      {widoczny && <RamkaRysunku>{rysunek}</RamkaRysunku>}
    </div>
  );
}
