import type { ComponentType } from "react";
import BrylaObrotowa from "./BrylaObrotowa";
import KolejnoscDzialan from "./KolejnoscDzialan";
import LogarytmSchody from "./LogarytmSchody";
import NotacjaPrzecinek from "./NotacjaPrzecinek";
import PotegiSchody from "./PotegiSchody";
import PrzedzialyOs from "./PrzedzialyOs";
import SuwakLogarytmiczny from "./SuwakLogarytmiczny";
import ZbioryLiczb from "./ZbioryLiczb";

/** Interaktywne elementy, które lekcja może wstawić polem sections[].widget. */
export const WIDZETY: Record<string, ComponentType> = {
  "bryla-obrotowa": BrylaObrotowa,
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
  "bryly-ciekawostki": function BrylyCiekawostki() {
    return <BrylaObrotowa zestaw="ciekawostki" />;
  },
};
