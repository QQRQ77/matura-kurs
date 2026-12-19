"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function Karta({ tytul, opis, children }: { tytul: string; opis?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold">{tytul}</h1>
      {opis && <p className="mt-2 text-slate-600">{opis}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function Pole({
  etykieta,
  podpowiedz,
  ...props
}: { etykieta: string; podpowiedz?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{etykieta}</span>
      <input
        {...props}
        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200"
      />
      {podpowiedz && <span className="mt-1 block text-xs text-slate-500">{podpowiedz}</span>}
    </label>
  );
}

export function Przycisk({ children, czekaj }: { children: ReactNode; czekaj: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-indigo-700 px-4 py-2.5 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
    >
      {pending ? czekaj : children}
    </button>
  );
}

export function Komunikat({ blad, info }: { blad?: string; info?: string }) {
  if (blad)
    return (
      <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">
        {blad}
      </p>
    );
  if (info)
    return (
      <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
        {info}
      </p>
    );
  return null;
}
