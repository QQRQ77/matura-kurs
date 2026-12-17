// Rejestr lekcji. Nową lekcję JSON dodaj tutaj (import + wpis w tablicy).
import type { Lekcja } from "@/lib/typy";
import brylyObrotowe from "./bryly-obrotowe.json";
import maturaPotegiPierwiastki from "./matura-potegi-pierwiastki.json";
import maturaZbioryDzialania from "./matura-zbiory-dzialania.json";
import potegiPierwiastki from "./potegi-pierwiastki.json";
import zbioryDzialania from "./zbiory-dzialania.json";
import maturaBrylyObrotowe from "./matura-bryly-obrotowe.json";
import { funkcjaLiniowa } from "./przyklady";

export const lekcje: Lekcja[] = [zbioryDzialania as Lekcja, potegiPierwiastki as Lekcja, funkcjaLiniowa, brylyObrotowe as Lekcja, maturaPotegiPierwiastki as Lekcja, maturaZbioryDzialania as Lekcja, maturaBrylyObrotowe as Lekcja];
