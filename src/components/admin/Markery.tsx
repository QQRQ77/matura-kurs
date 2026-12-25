"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { adresMiejsca, znajdzMiejsca, type Miejsce } from "@/lib/markery";

const KLUCZ = "matura-markery";
const ZMIANA = "matura-markery-zmiana";

const subskrybuj = (f: () => void) => {
  window.addEventListener(ZMIANA, f);
  window.addEventListener("storage", f);
  return () => {
    window.removeEventListener(ZMIANA, f);
    window.removeEventListener("storage", f);
  };
};
const wlaczone = () => localStorage.getItem(KLUCZ) !== "nie";

type Marker = Miejsce & { x: number; y: number };

function rozmiesc(): Marker[] {
  return znajdzMiejsca(document.querySelectorAll("body > header, body > main, body > footer"))
    .filter((m) => m.el.checkVisibility())
    .map((m) => {
      const r = m.el.getBoundingClientRect();
      return { ...m, x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY) };
    })
    // Dalsze kolumny przewijanej tabeli: marker poza ekranem poszerzałby stronę na telefonie.
    .filter((m) => m.x < document.documentElement.clientWidth);
}

const takieSame = (a: Marker[], b: Marker[]) =>
  a.length === b.length && a.every((m, i) => m.el === b[i].el && m.x === b[i].x && m.y === b[i].y && m.kod === b[i].kod && m.pole === b[i].pole && m.opis === b[i].opis);

/** Warstwa nad stroną. Nie zmienia treści: markery są osobno, a ich miejsca przelicza po każdej zmianie strony. */
function Warstwa() {
  const [markery, setMarkery] = useState<Marker[]>([]);
  const [wskazany, setWskazany] = useState<DOMRect | null>(null);
  const [kopia, setKopia] = useState<{ tekst: string; udana: boolean } | null>(null);
  const warstwa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let czeka: ReturnType<typeof setTimeout> | null = null;
    const przelicz = () => {
      czeka ??= setTimeout(() => {
        czeka = null;
        const nowe = rozmiesc();
        setMarkery((stare) => (takieSame(stare, nowe) ? stare : nowe));
      }, 150);
    };
    const zmiany = new MutationObserver((lista) => {
      if (lista.some((z) => !warstwa.current?.contains(z.target))) przelicz();
    });
    zmiany.observe(document.body, { childList: true, characterData: true, subtree: true });
    const rozmiar = new ResizeObserver(przelicz);
    rozmiar.observe(document.body);
    // Przewijanie wewnątrz elementów (szerokie tabele) i rozwijanie <details>.
    const przewiniecie = (e: Event) => { if (e.target !== document) przelicz(); };
    document.addEventListener("scroll", przewiniecie, true);
    document.addEventListener("toggle", przelicz, true);
    document.addEventListener("load", przelicz, true);
    przelicz();
    return () => {
      if (czeka) clearTimeout(czeka);
      zmiany.disconnect();
      rozmiar.disconnect();
      document.removeEventListener("scroll", przewiniecie, true);
      document.removeEventListener("toggle", przelicz, true);
      document.removeEventListener("load", przelicz, true);
    };
  }, []);

  const wskaz = (m: Miejsce) => {
    const r = m.el.getBoundingClientRect();
    setWskazany(new DOMRect(r.left + window.scrollX, r.top + window.scrollY, r.width, r.height));
  };
  const kopiuj = async (m: Miejsce) => {
    const tekst = adresMiejsca(m, location);
    const udana = await navigator.clipboard.writeText(tekst).then(() => true, () => false);
    setKopia({ tekst, udana });
  };

  return (
    <div ref={warstwa}>
      <div className="absolute top-0 left-0 z-40 h-0 w-0 print:hidden">
        {wskazany && (
          <div className="pointer-events-none absolute rounded outline-3 outline-pink-600"
            style={{ left: wskazany.x, top: wskazany.y, width: wskazany.width, height: wskazany.height }} />
        )}
        {markery.map((m) => (
          <button key={m.kod} type="button" onClick={() => kopiuj(m)} title={`Kopiuj miejsce ${m.kod}: ${m.opis}`}
            onMouseEnter={() => wskaz(m)} onMouseLeave={() => setWskazany(null)}
            onFocus={() => wskaz(m)} onBlur={() => setWskazany(null)}
            style={{ left: m.x, top: m.y, transform: `translate(max(-100%, ${-m.x}px), -35%)` }}
            className={`absolute rounded px-1 text-[10px] leading-4 font-bold whitespace-nowrap text-white opacity-75 hover:z-10 hover:opacity-100 focus:z-10 focus:opacity-100 ${m.grafika ? "bg-orange-700" : "bg-pink-700"}`}>
            {m.kod}
          </button>
        ))}
      </div>
      {kopia && (
        <div role="status" className="fixed right-3 bottom-14 z-50 w-[min(26rem,calc(100vw-1.5rem))] rounded-lg bg-slate-900 p-3 text-sm text-white shadow-lg print:hidden">
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold">{kopia.udana ? "Skopiowano. Wklej to Claude'owi i dopisz, co zmienić." : "Przeglądarka nie pozwoliła skopiować. Zaznacz tekst i skopiuj go sam."}</p>
            <button type="button" aria-label="Zamknij" onClick={() => setKopia(null)} className="px-1">✕</button>
          </div>
          <pre className="mt-2 max-h-40 overflow-auto text-xs break-words whitespace-pre-wrap text-slate-200 select-all">{kopia.tekst}</pre>
        </div>
      )}
    </div>
  );
}

/** Tryb admina: markery przy tekstach (różowe) i grafikach (pomarańczowe); kliknięcie kopiuje adres miejsca. */
export default function Markery() {
  const wl = useSyncExternalStore(subskrybuj, wlaczone, () => false);
  const przelacz = () => {
    localStorage.setItem(KLUCZ, wl ? "nie" : "tak");
    window.dispatchEvent(new Event(ZMIANA));
  };
  return (
    <div data-markery>
      {wl && <Warstwa />}
      <button type="button" onClick={przelacz} aria-pressed={wl}
        className={`fixed right-3 bottom-3 z-50 rounded-full px-4 py-2 text-sm font-semibold shadow-lg print:hidden ${wl ? "bg-pink-700 text-white" : "border border-pink-700 bg-white text-pink-800"}`}>
        📍 Markery: {wl ? "włączone" : "wyłączone"}
      </button>
    </div>
  );
}
