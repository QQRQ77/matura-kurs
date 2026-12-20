// Rejestr lekcji. Nową lekcję JSON dodaj tutaj (import + wpis w tablicy).
import type { Lekcja } from "@/lib/typy";
import brylyObrotowe from "./bryly-obrotowe.json";
import maturaPotegiPierwiastki from "./matura-potegi-pierwiastki.json";
import maturaZbioryDzialania from "./matura-zbiory-dzialania.json";
import potegiPierwiastki from "./potegi-pierwiastki.json";
import zbioryDzialania from "./zbiory-dzialania.json";
import maturaBrylyObrotowe from "./matura-bryly-obrotowe.json";
import logarytmy from "./logarytmy.json";
import logarytmyWzory from "./logarytmy-wzory.json";
import maturaLogarytmy from "./matura-logarytmy.json";
import przedzialy from "./przedzialy.json";
import maturaPrzedzialy from "./matura-przedzialy.json";
import maturaDiagnoza from "./matura-diagnoza.json";
import wartoscBezwzgledna from "./wartosc-bezwzgledna.json";
import maturaWartoscBezwzgledna from "./matura-wartosc-bezwzgledna.json";
import procenty from "./procenty.json";
import procentSkladany from "./procent-skladany.json";
import dowodyPodzielnosci from "./dowody-podzielnosci.json";
import maturaProcenty from "./matura-procenty.json";
import maturaDowodPodzielnosci from "./matura-dowod-podzielnosci.json";
import { funkcjaLiniowa } from "./przyklady";

export const lekcje: Lekcja[] = [zbioryDzialania as Lekcja, potegiPierwiastki as Lekcja, logarytmy as Lekcja, logarytmyWzory as Lekcja, przedzialy as Lekcja, wartoscBezwzgledna as Lekcja, procenty as Lekcja, procentSkladany as Lekcja, dowodyPodzielnosci as Lekcja, funkcjaLiniowa, brylyObrotowe as Lekcja, maturaPotegiPierwiastki as Lekcja, maturaZbioryDzialania as Lekcja, maturaBrylyObrotowe as Lekcja, maturaLogarytmy as Lekcja, maturaPrzedzialy as Lekcja, maturaWartoscBezwzgledna as Lekcja, maturaProcenty as Lekcja, maturaDowodPodzielnosci as Lekcja, maturaDiagnoza as Lekcja];
