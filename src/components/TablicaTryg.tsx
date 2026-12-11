"use client";

import { useRef, type ReactNode } from "react";

/** Przycisk otwierający okno z tabelą wartości funkcji trygonometrycznych. Tabelę (z KaTeX) dostaje z serwera. */
export default function TablicaTryg({ tabela }: { tabela: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="rounded-md border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
      >
        📐 Wartości sin, cos, tg
      </button>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close(); // klik w tło zamyka
        }}
        className="m-auto w-[min(92vw,560px)] rounded-xl p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/50"
        aria-labelledby="tryg-tytul"
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <h3 id="tryg-tytul" className="text-lg font-bold">
              Wartości funkcji trygonometrycznych
            </h3>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Zamknij"
              className="rounded-md px-2 text-xl leading-none text-slate-500 hover:bg-slate-100"
            >
              ×
            </button>
          </div>
          {tabela}
          <form method="dialog" className="mt-4 text-right">
            <button className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white">Zamknij</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
