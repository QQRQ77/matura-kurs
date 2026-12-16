import type { ComponentType } from "react";
import BrylaObrotowa from "./BrylaObrotowa";
import KolejnoscDzialan from "./KolejnoscDzialan";
import NotacjaPrzecinek from "./NotacjaPrzecinek";
import PotegiSchody from "./PotegiSchody";
import ZbioryLiczb from "./ZbioryLiczb";

/** Interaktywne elementy, które lekcja może wstawić polem sections[].widget. */
export const WIDZETY: Record<string, ComponentType> = {
  "bryla-obrotowa": BrylaObrotowa,
  "potegi-schody": PotegiSchody,
  "notacja-przecinek": NotacjaPrzecinek,
  "zbiory-liczb": ZbioryLiczb,
  "kolejnosc-dzialan": KolejnoscDzialan,
  "bryly-ciekawostki": function BrylyCiekawostki() {
    return <BrylaObrotowa zestaw="ciekawostki" />;
  },
};
