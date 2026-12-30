import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TrybMarkerow } from "@/components/admin/TrybMarkerow";
import { MenuKonta } from "@/components/konto/MenuKonta";
import LicznikCzasu from "@/components/postepy/LicznikCzasu";
import LicznikSerii from "@/components/postepy/LicznikSerii";
import LicznikPowtorek from "@/components/powtorki/LicznikPowtorek";
import { fiszkiSpis } from "@/lib/fiszki";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Matematyka na maturze - szybki kurs",
    template: "Matematyka na maturze - szybki kurs | %s",
  },
  description: "Interaktywny kurs przygotowujący do matury podstawowej z matematyki.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4">
            <Link href="/" className="text-lg font-bold text-indigo-700">
              Matura z matmy
            </Link>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2 whitespace-nowrap text-sm sm:gap-x-5 sm:text-base">
              <Link href="/matura" className="font-medium hover:text-indigo-700">
                Ścieżka maturalna
              </Link>
              <Link href="/moduly" className="font-medium hover:text-indigo-700">
                Cały materiał
              </Link>
              <LicznikCzasu />
              <LicznikSerii />
              <LicznikPowtorek fiszki={fiszkiSpis()} />
              <Suspense>
                <MenuKonta />
              </Suspense>
            </span>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          Kurs do matury podstawowej z matematyki 2027
        </footer>
        <Suspense>
          <TrybMarkerow />
        </Suspense>
      </body>
    </html>
  );
}
