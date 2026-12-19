import type { Metadata } from "next";
import Link from "next/link";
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
          <nav className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold text-indigo-700">
              Matura z matmy
            </Link>
            <span className="flex gap-5">
              <Link href="/matura" className="font-medium hover:text-indigo-700">
                Ścieżka maturalna
              </Link>
              <Link href="/moduly" className="font-medium hover:text-indigo-700">
                Cały materiał
              </Link>
            </span>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          Kurs do matury podstawowej z matematyki 2027
        </footer>
      </body>
    </html>
  );
}
