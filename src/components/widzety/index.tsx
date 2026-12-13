import type { ComponentType } from "react";
import BrylaObrotowa from "./BrylaObrotowa";
import PotegiSchody from "./PotegiSchody";

/** Interaktywne elementy, które lekcja może wstawić polem sections[].widget. */
export const WIDZETY: Record<string, ComponentType> = {
  "bryla-obrotowa": BrylaObrotowa,
  "potegi-schody": PotegiSchody,
  "bryly-ciekawostki": function BrylyCiekawostki() {
    return <BrylaObrotowa zestaw="ciekawostki" />;
  },
};
