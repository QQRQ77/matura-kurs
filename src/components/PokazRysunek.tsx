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

export function PrzyciskWzorow({ widoczny, onClick }: { widoczny: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={widoczny}
      className="rounded-md border border-sky-300 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
    >
      {widoczny ? "✕ Ukryj wzory" : "📘 Pokaż wzory"}
    </button>
  );
}

export function RamkaRysunku({ children }: { children: ReactNode }) {
  return <div data-pole="sketch" className="my-3 rounded-lg border border-slate-200 bg-white p-3">{children}</div>;
}

export function RamkaWzorow({ children }: { children: ReactNode }) {
  return (
    <div className="my-3 rounded-lg border border-sky-200 bg-sky-50/60 p-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-sky-800">Wzory potrzebne w tym zadaniu</p>
      {children}
    </div>
  );
}

/** Przyciski „Pokaż rysunek” i „Pokaż wzory” z panelami rozwijanymi pod spodem (dla przykładów). */
export default function Pomoce({ rysunek, wzory }: { rysunek?: ReactNode; wzory?: ReactNode }) {
  const [r, setR] = useState(false);
  const [w, setW] = useState(false);
  if (!rysunek && !wzory) return null;
  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2">
        {rysunek && <PrzyciskRysunku widoczny={r} onClick={() => setR((v) => !v)} />}
        {wzory && <PrzyciskWzorow widoczny={w} onClick={() => setW((v) => !v)} />}
      </div>
      {w && wzory && <RamkaWzorow>{wzory}</RamkaWzorow>}
      {r && rysunek && <RamkaRysunku>{rysunek}</RamkaRysunku>}
    </div>
  );
}
