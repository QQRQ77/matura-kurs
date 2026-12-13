// Rejestr lekcji. Nową lekcję JSON dodaj tutaj (import + wpis w tablicy).
import type { Lekcja } from "@/lib/typy";
import brylyObrotowe from "./bryly-obrotowe.json";
import maturaPotegiPierwiastki from "./matura-potegi-pierwiastki.json";
import { funkcjaLiniowa, potegi } from "./przyklady";

export const lekcje: Lekcja[] = [potegi, funkcjaLiniowa, brylyObrotowe as Lekcja, maturaPotegiPierwiastki as Lekcja];
