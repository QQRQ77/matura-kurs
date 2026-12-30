// Tasowanie odpowiedzi do wyboru. Zmienia się tylko kolejność na ekranie: zapis odpowiedzi ucznia, poprawna odpowiedź
// i adres miejsca (data-pole) zawsze używają kolejności z JSON-a.

export const LITERY = ["A", "B", "C", "D", "E", "F"];

/** Liczba z tekstu (FNV-1a) – ziarno tasowania. */
function skrot(t: string) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Tasowanie zawsze takie samo dla tego samego klucza. */
export function potasuj<T>(t: readonly T[], klucz: string): T[] {
  const a = [...t];
  let x = skrot(klucz) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Kolejność wyświetlania n odpowiedzi: numery z JSON-a (od 0) w kolejności na ekranie. */
export const kolejnoscOdpowiedzi = (n: number, klucz: string) => potasuj(Array.from({ length: n }, (_, i) => i), klucz);

export const noweZiarno = () => String(Math.random());
