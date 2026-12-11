import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">Nie ma takiej strony</h1>
      <p className="mt-2 text-slate-600">Ta lekcja lub moduł nie istnieje.</p>
      <Link href="/moduly" className="mt-6 inline-block font-semibold text-indigo-700 underline">
        Wróć do listy modułów
      </Link>
    </div>
  );
}
