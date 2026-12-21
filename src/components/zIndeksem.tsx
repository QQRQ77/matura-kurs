/** Podpis z indeksem dolnym: „d_p” → d z małym p. */
export function zIndeksem(t: string) {
  const i = t.indexOf("_");
  if (i < 0) return t;
  return (
    <>
      {t.slice(0, i)}
      <tspan baselineShift="sub" fontSize="70%">{t.slice(i + 1)}</tspan>
    </>
  );
}
