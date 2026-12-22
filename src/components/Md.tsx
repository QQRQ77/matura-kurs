import ReactMarkdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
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

/** Markdown z LaTeX-em. `inline` renderuje bez akapitu (np. w przyciskach i komórkach tabeli). */
export default function Md({ children, inline = false }: { children: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={inline ? { p: ({ children }) => <>{children}</>, img: rysunek } : { p: akapit, img: rysunek }}
    >
      {children}
    </ReactMarkdown>
  );
}
