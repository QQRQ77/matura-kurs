import katex from "katex";

/** Wzór wyświetlany osobno (blokowo). */
export function Wzor({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, { displayMode: true, throwOnError: false });
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Tekst z wzorami w linii zapisanymi jako $...$. */
export function TekstZWzorami({ tekst }: { tekst: string }) {
  const czesci = tekst.split(/(\$[^$]+\$)/g);
  return (
    <>
      {czesci.map((c, i) =>
        c.startsWith("$") && c.endsWith("$") && c.length > 1 ? (
          <span
            key={i}
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(c.slice(1, -1), { throwOnError: false }),
            }}
          />
        ) : (
          <span key={i}>{c}</span>
        ),
      )}
    </>
  );
}
