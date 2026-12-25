// Wyszukiwanie miejsc na stronie (teksty i grafiki), do których admin dostaje markery.
// Adres miejsca wynika z atrybutów w HTML-u: data-m = id elementu (jak w idPowtorki, dodatkowo
// s = sekcja lekcji, p = przykład), data-pole = pole tego elementu w JSON-ie lekcji.

export type Miejsce = {
  el: Element;
  /** krótki kod widoczny na markerze, niepowtarzalny na stronie, np. S3.T2 */
  kod: string;
  grafika: boolean;
  /** id elementu lekcji z data-m; null = tekst spoza lekcji (menu, strona główna itd.) */
  element: string | null;
  /** pole w JSON-ie, np. options[1] */
  pole: string;
  opis: string;
};

const GRAFIKA = "img, svg, canvas";
const STEROWANIE = "button, a, summary, label, h1, h2, h3, h4, legend, figcaption, th, td, option, select";
const POMIJANE = "script, style, template, noscript, dialog, input, textarea, [data-markery]";
/** Mniejsze rysunki to ikonki przy tekście. */
const MIN_GRAFIKA = 40;
const LITERA: Record<string, string> = { s: "S", q: "Q", p: "P", z: "Z", b: "B", f: "F", t: "F" };

/** Tekst elementu; wzory jako $LaTeX$, czyli tak jak w pliku lekcji. */
export function tekstZrodlowy(n: Node): string {
  if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? "";
  if (!(n instanceof Element) || n.matches("svg, canvas, script, style")) return "";
  if (n.matches(".katex")) return `$${n.querySelector("annotation")?.textContent ?? n.textContent ?? ""}$`;
  // Osobne bloki (np. litera odpowiedzi i jej treść) nie mogą się skleić w jedno słowo.
  const odstep = getComputedStyle(n).display === "inline" ? "" : " ";
  return odstep + [...n.childNodes].map(tekstZrodlowy).join("") + odstep;
}

const maTekst = (n: Node) => Boolean(n.textContent?.trim());
const skroc = (t: string, ile = 140) => {
  const czysty = t.replace(/\s+/g, " ").trim();
  return czysty.length > ile ? `${czysty.slice(0, ile).trimEnd()}…` : czysty;
};

function opisGrafiki(el: Element) {
  const nazwa = el.getAttribute("alt") || el.getAttribute("aria-label") || el.querySelector("title")?.textContent || "";
  const plik = el instanceof HTMLImageElement ? `public${decodeURI(new URL(el.src, location.href).pathname)}` : "";
  return [plik, nazwa && `„${skroc(nazwa)}”`].filter(Boolean).join(" ") || (el.matches("canvas") ? "animacja (canvas)" : "rysunek bez opisu");
}

/** Pole w JSON-ie: atrybuty data-pole od elementu lekcji w dół. */
function polePelne(el: Element) {
  const czesci: string[] = [];
  for (let e: Element | null = el; e; e = e.parentElement) {
    const pole = e.getAttribute("data-pole");
    if (pole) czesci.unshift(pole);
    if (e.hasAttribute("data-m")) break;
  }
  return czesci.join(".");
}

type Zakres = { element: string | null; przedrostek: string; licznik: Record<string, number> };

/** Wszystkie miejsca w podanych częściach strony, w kolejności czytania. */
export function znajdzMiejsca(korzenie: Iterable<Element>): Miejsce[] {
  const miejsca: Miejsce[] = [];
  const nastepny = (z: Zakres, litera: string) => (z.licznik[litera] = (z.licznik[litera] ?? 0) + 1);

  const dodaj = (el: Element, z: Zakres, grafika: boolean) => {
    const litera = grafika ? "R" : "T";
    miejsca.push({
      el, grafika, element: z.element, pole: polePelne(el),
      kod: `${z.przedrostek}${litera}${nastepny(z, litera)}`,
      opis: grafika ? opisGrafiki(el) : `„${skroc(tekstZrodlowy(el))}”`,
    });
  };

  const wejdz = (el: Element, z: Zakres): Zakres => {
    const id = el.getAttribute("data-m");
    if (!id) return z;
    const litera = LITERA[id.match(/#([a-z]):/)?.[1] ?? ""];
    return { element: id, przedrostek: litera ? `${z.przedrostek === "L." ? "" : z.przedrostek}${litera}${nastepny(z, litera)}.` : "L.", licznik: {} };
  };

  /** `tekstem`: tekst przodka ma już marker, więc szukamy tylko grafik i osobnych bloków. */
  const idz = (el: Element, z0: Zakres, tekstem: boolean) => {
    if (el.matches(POMIJANE)) return;
    const styl = getComputedStyle(el);
    if (styl.display === "none") return;
    const z = wejdz(el, z0);

    if (el.matches(GRAFIKA)) {
      const r = el.getBoundingClientRect();
      const widoczna = el.checkVisibility();
      if (!widoczna || (r.width >= MIN_GRAFIKA && r.height >= MIN_GRAFIKA)) dodaj(el, z, true);
      return;
    }
    if (el.matches(".katex, .katex-display")) {
      if (!tekstem) dodaj(el, z, false);
      return;
    }

    const sterowanie = el.matches(STEROWANIE);
    // Akapit to element z tekstem wprost albo z samych elementów w wierszu; kontener bloków markera nie dostaje.
    const wlasnyTekst = maTekst(el) && (sterowanie
      || [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && maTekst(n))
      || [...el.children].every((d) => getComputedStyle(d).display === "inline"));
    const oznacz = wlasnyTekst && !tekstem;
    if (oznacz) dodaj(el, z, false);
    for (const d of el.children) {
      const wTekscie = sterowanie ? tekstem || oznacz : (tekstem || oznacz) && getComputedStyle(d).display.startsWith("inline");
      idz(d, z, wTekscie);
    }
  };

  const strona: Zakres = { element: null, przedrostek: "", licznik: {} };
  for (const k of korzenie) idz(k, strona, false);
  return miejsca;
}

/** Tekst do wklejenia w rozmowie z Claude'em. */
export function adresMiejsca(m: Miejsce, adres: Location) {
  const kotwica = m.element?.match(/#s:(.+)$/)?.[1];
  return [
    `[${m.kod}] ${m.element ?? "strona"}${m.pole ? ` → ${m.pole}` : ""}`,
    `${m.grafika ? "Grafika" : "Tekst"}: ${m.opis}`,
    `${adres.origin}${adres.pathname}${kotwica ? `#${kotwica}` : ""}`,
  ].join("\n");
}
