// Rejestr lekcji. Nową lekcję JSON dodaj tutaj (import + wpis w tablicy).
import type { Lekcja } from "@/lib/typy";
import brylyObrotowe from "./bryly-obrotowe.json";
import maturaPotegiPierwiastki from "./matura-potegi-pierwiastki.json";
import potegiPierwiastki from "./potegi-pierwiastki.json";
import { funkcjaLiniowa } from "./przyklady";

export const lekcje: Lekcja[] = [potegiPierwiastki as Lekcja, funkcjaLiniowa, brylyObrotowe as Lekcja, maturaPotegiPierwiastki as Lekcja];
