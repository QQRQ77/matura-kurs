import katex from "katex";
import { isValidElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";

/**
 * Rysunki wstawione w tekst: akapit złożony z samych obrazków `![opis](/rysunki/…/plik.svg "podpis")`.
 * Panele stoją obok siebie, a na wąskim ekranie jeden pod drugim. Podpis całości = tytuł pierwszego obrazka.
 */
type Wezel = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown> };
const sameObrazki = (dzieci: Wezel[] = []) =>
  dzieci.some((d) => d.tagName === "img") &&
  dzieci.every((d) => d.tagName === "img" || (d.type === "text" && !d.value?.trim()));

const akapit: Components["p"] = ({ node, children }) => {
  const dzieci = (node?.children ?? []) as Wezel[];
  if (!sameObrazki(dzieci)) return <p>{children}</p>;
  const podpis = dzieci.find((d) => d.tagName === "img")?.properties?.title;
  return (
    <span className="my-5 block rounded-xl border border-slate-200 bg-white p-4">
      <span className="flex flex-wrap justify-center gap-x-2 gap-y-4">{children}</span>
      {typeof podpis === "string" && podpis && (
        <span className="mt-3 block text-center text-sm text-slate-600">{podpis}</span>
      )}
    </span>
  );
};

const rysunek: Components["img"] = ({ src, alt }) => (
  // eslint-disable-next-line @next/next/no-img-element -- rysunki SVG, optymalizacja niepotrzebna
  <img
    src={typeof src === "string" ? src : undefined}
    alt={alt ?? ""}
    className="block w-full max-w-[300px] min-w-0 flex-[1_1_200px]"
  />
);

/**
 * Wzory jako gotowy HTML z KaTeX-a, a nie drzewo elementów Reacta (jak w rehype-katex): jeden wzór to nawet
 * kilkadziesiąt elementów, więc strony z setkami wzorów miały po kilka MB i długo się tworzyły.
 * Wynikowy HTML na stronie jest taki sam. Te same wzory powtarzają się w wielu zadaniach, stąd pamięć.
 */
const wzory = new Map<string, string>();
const OTOCZKA = /^<span class="([^"]*)"([^>]*)>([\s\S]*)<\/span>$/;

function Wzor({ tex, blok }: { tex: string; blok: boolean }) {
  const klucz = (blok ? "b" : "i") + tex;
  let html = wzory.get(klucz);
  if (html === undefined) {
    html = katex.renderToString(tex, { displayMode: blok, throwOnError: false });
    wzory.set(klucz, html);
  }
  // Zewnętrzny <span class="katex"> tworzy React, dzięki czemu nie dokładamy dodatkowego elementu.
  const [, klasa, atrybuty, srodek] = html.match(OTOCZKA) ?? [];
  if (klasa === undefined || atrybuty) return <span dangerouslySetInnerHTML={{ __html: html }} />;
  return <span className={klasa} dangerouslySetInnerHTML={{ __html: srodek }} />;
}

// remark-math: `$…$` to <code class="math-inline">, a blok `$$…$$` to <pre><code class="math-display">.
const kod: Components["code"] = ({ node, className, children, ...reszta }) => {
  void node;
  if (!className?.includes("language-math")) return <code className={className} {...reszta}>{children}</code>;
  return <Wzor tex={String(children)} blok={className.includes("math-display")} />;
};
const blokKodu: Components["pre"] = ({ children }) =>
  isValidElement<{ className?: string }>(children) && children.props.className?.includes("math-display") ? <>{children}</> : <pre>{children}</pre>;

const BLOK: Components = { p: akapit, img: rysunek, code: kod, pre: blokKodu };
const WIERSZ: Components = { ...BLOK, p: ({ children }) => <>{children}</> };

/** Markdown z LaTeX-em. `inline` renderuje bez akapitu (np. w przyciskach i komórkach tabeli). */
export default function Md({ children, inline = false }: { children: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      components={inline ? WIERSZ : BLOK}
    >
      {children}
    </ReactMarkdown>
  );
}
