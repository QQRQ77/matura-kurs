import Md from "./Md";

const KATY = ["0^\\circ", "30^\\circ", "45^\\circ", "60^\\circ", "90^\\circ"];
const WIERSZE: [string, string[]][] = [
  ["\\sin\\alpha", ["0", "\\frac{1}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{3}}{2}", "1"]],
  ["\\cos\\alpha", ["1", "\\frac{\\sqrt{3}}{2}", "\\frac{\\sqrt{2}}{2}", "\\frac{1}{2}", "0"]],
  ["\\operatorname{tg}\\alpha", ["0", "\\frac{\\sqrt{3}}{3}", "1", "\\sqrt{3}", "\\text{—}"]],
];

/** Tabela wartości sin, cos, tg dla najczęstszych kątów (renderowana na serwerze). */
export default function TabelaTryg() {
  return (
    <div className="tresc">
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-center">
          <thead>
            <tr>
              <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                <Md inline>{"$\\alpha$"}</Md>
              </th>
              {KATY.map((k) => (
                <th key={k} className="border border-slate-300 bg-slate-100 px-3 py-2">
                  <Md inline>{`$${k}$`}</Md>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WIERSZE.map(([f, wartosci]) => (
              <tr key={f}>
                <th className="border border-slate-300 bg-slate-50 px-3 py-2">
                  <Md inline>{`$${f}$`}</Md>
                </th>
                {wartosci.map((w, i) => (
                  <td key={i} className="border border-slate-300 px-3 py-3">
                    <Md inline>{`$${w}$`}</Md>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        <Md inline>
          {
            "Dla $90^\\circ$ tangens nie istnieje. Przydatne: $\\operatorname{tg}\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}$ oraz $\\sin^2\\alpha+\\cos^2\\alpha=1$. Ta tabela jest też na karcie wzorów CKE."
          }
        </Md>
      </p>
    </div>
  );
}
