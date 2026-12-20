import type { ComponentType } from "react";
import BrylaObrotowa from "./BrylaObrotowa";
import DowodPodzielnosci from "./DowodPodzielnosci";
import Lokata from "./Lokata";
import Procenty from "./Procenty";
import KalkulatorProsty from "./KalkulatorProsty";
import KartaWzorowSzukaj from "./KartaWzorowSzukaj";
import KolejnoscDzialan from "./KolejnoscDzialan";
import LogarytmSchody from "./LogarytmSchody";
import NotacjaPrzecinek from "./NotacjaPrzecinek";
import PotegiSchody from "./PotegiSchody";
import PrzedzialyOs from "./PrzedzialyOs";
import SuwakLogarytmiczny from "./SuwakLogarytmiczny";
import TestStartowy from "./TestStartowy";
import WartoscBezwzgledna from "./WartoscBezwzgledna";
import ZbioryLiczb from "./ZbioryLiczb";

/** Interaktywne elementy, które lekcja może wstawić polem sections[].widget. */
export const WIDZETY: Record<string, ComponentType> = {
  "bryla-obrotowa": BrylaObrotowa,
  "test-startowy": TestStartowy,
  "kalkulator-prosty": KalkulatorProsty,
  "karta-wzorow-szukaj": KartaWzorowSzukaj,
  "potegi-schody": PotegiSchody,
  "notacja-przecinek": NotacjaPrzecinek,
  "zbiory-liczb": ZbioryLiczb,
  "kolejnosc-dzialan": KolejnoscDzialan,
  "logarytm-schody": LogarytmSchody,
  "suwak-logarytmiczny": SuwakLogarytmiczny,
  "przedzialy-os": PrzedzialyOs,
  "przedzialy-dzialania": function PrzedzialyDzialania() {
    return <PrzedzialyOs tryb="dzialania" />;
  },
  "przedzialy-zgadnij": function PrzedzialyZgadnij() {
    return <PrzedzialyOs tryb="zgadnij" />;
  },
  "wartosc-bezwzgledna": WartoscBezwzgledna,
  "wartosc-bezwzgledna-rownanie": function WartoscBezwzglednaRownanie() {
    return <WartoscBezwzgledna tryb="rownanie" znak="=" />;
  },
  "wartosc-bezwzgledna-nierownosc": function WartoscBezwzglednaNierownosc() {
    return <WartoscBezwzgledna tryb="rownanie" znak="<=" />;
  },
  "procenty-pasek": Procenty,
  "procenty-zmiany": function ProcentyZmiany() {
    return <Procenty tryb="zmiany" />;
  },
  lokata: Lokata,
  "dowod-podzielnosci": DowodPodzielnosci,
  "bryly-ciekawostki": function BrylyCiekawostki() {
    return <BrylaObrotowa zestaw="ciekawostki" />;
  },
};
