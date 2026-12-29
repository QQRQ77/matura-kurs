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
import Podstawianie from "./Podstawianie";
import MnozenieNawiasow from "./MnozenieNawiasow";
import KwadratSumy from "./KwadratSumy";
import { BrylyPodobne, KatDwuscienny, KatyProstopadloscianu, OstroslupKaty, ProsteWPrzestrzeni, SiatkaBryly } from "./Stereometria";
import { DrzewkoMozliwosci, FabrykaLiczb, UsciskiDloni } from "./Kombinatoryka";
import { DiagramOcen, DwieKostki, KulePudelko, MedianaKolejka, RzutyKostka, SredniaWyrownanie } from "./Statystyka";
import { DeltaKalkulator, ParabolaNierownosc, UlamekZero, WagaRownanie } from "./Rownania";
import { DwaPunkty, Maszynka, ParabolaDelta, ParabolaPrzedzial, ParabolaWierzcholek, PodzialPizzy, PoziomaKreska, ProstaAB, PrzesuwanieWykresu, SpacerPoWykresie, Wykladnicza } from "./Funkcje";
import { CiagKroki, CiagLancuch, CiagMaszynka, CiagMnoznik, CiagSchody, CiagSuma, CiagTrzy } from "./Ciagi";
import { TrygCosinusy, TrygDrabina, TrygJedynka, TrygPole, TrygPolkole, TrygTablica, TrygTrojkat, TrygUpraszczanie } from "./Trygonometria";
import { OptCena, OptFigury, OptOgrodek, OptPudelko, OptSzczyt } from "./Optymalizacja";
import { GeoOdleglosc, GeoOkrag, GeoPole, GeoProstopadle, GeoRownolegle, GeoSrodek, GeoSymetria } from "./Geometria";
import { PlanCzworokaty, PlanKaty, PlanKatyOkrag, PlanPitagoras, PlanPole, PlanSkala, PlanSrodki, PlanStyczna, PlanTales, PlanWielokat, PlanWycinek } from "./Planimetria";
import { UkladDodawanie, UkladPara, UkladPodstawianie, UkladProcenty, UkladProste, UkladTlumacz } from "./Uklady";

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
  podstawianie: Podstawianie,
  "mnozenie-nawiasow": MnozenieNawiasow,
  "kwadrat-sumy": KwadratSumy,
  "kwadrat-roznicy": function KwadratRoznicy() {
    return <KwadratSumy tryb="roznica" />;
  },
  "roznica-kwadratow": function RoznicaKwadratow() {
    return <KwadratSumy tryb="kwadraty" />;
  },
  "proste-w-przestrzeni": ProsteWPrzestrzeni,
  "kat-dwuscienny": KatDwuscienny,
  "katy-prostopadloscianu": KatyProstopadloscianu,
  "siatka-graniastoslupa": SiatkaBryly,
  "siatka-ostroslupa": function SiatkaOstroslupa() {
    return <SiatkaBryly rodzaj="ostroslup" />;
  },
  "ostroslup-katy": OstroslupKaty,
  "ostroslup-sciana": function OstroslupSciana() {
    return <OstroslupKaty tryb="sciana" />;
  },
  "bryly-podobne": BrylyPodobne,
  "waga-rownanie": WagaRownanie,
  "delta-kalkulator": DeltaKalkulator,
  "parabola-nierownosc": ParabolaNierownosc,
  "ulamek-zero": UlamekZero,
  "drzewko-mozliwosci": DrzewkoMozliwosci,
  "fabryka-liczb": FabrykaLiczb,
  "fabryka-kodow": function FabrykaKodow() {
    return <FabrykaLiczb kod />;
  },
  "usciski-dloni": UsciskiDloni,
  "dwie-kostki": DwieKostki,
  "rzuty-kostka": RzutyKostka,
  "kule-pudelko": KulePudelko,
  "srednia-wyrownanie": SredniaWyrownanie,
  "mediana-kolejka": MedianaKolejka,
  "diagram-ocen": DiagramOcen,
  "funkcja-maszynka": Maszynka,
  "funkcja-spacer": SpacerPoWykresie,
  "funkcja-kreska": PoziomaKreska,
  "funkcja-przesuwanie": PrzesuwanieWykresu,
  "funkcja-prosta": ProstaAB,
  "funkcja-dwa-punkty": DwaPunkty,
  "funkcja-wierzcholek": ParabolaWierzcholek,
  "funkcja-delta": ParabolaDelta,
  "funkcja-przedzial": ParabolaPrzedzial,
  "funkcja-wykladnicza": Wykladnicza,
  "funkcja-pizza": PodzialPizzy,
  "ciag-maszynka": CiagMaszynka,
  "ciag-lancuch": CiagLancuch,
  "ciag-kroki": CiagKroki,
  "ciag-schody": CiagSchody,
  "ciag-suma": CiagSuma,
  "ciag-mnoznik": CiagMnoznik,
  "ciag-trzy": CiagTrzy,
  "tryg-trojkat": TrygTrojkat,
  "tryg-tablica": TrygTablica,
  "tryg-drabina": TrygDrabina,
  "tryg-polkole": TrygPolkole,
  "tryg-jedynka": TrygJedynka,
  "tryg-upraszczanie": TrygUpraszczanie,
  "tryg-pole": TrygPole,
  "tryg-cosinusy": TrygCosinusy,
  "plan-katy": PlanKaty,
  "plan-pitagoras": PlanPitagoras,
  "plan-pole": PlanPole,
  "plan-czworokaty": PlanCzworokaty,
  "plan-wielokat": PlanWielokat,
  "plan-wycinek": PlanWycinek,
  "plan-styczna": PlanStyczna,
  "plan-katy-okrag": PlanKatyOkrag,
  "plan-tales": PlanTales,
  "plan-skala": PlanSkala,
  "plan-srodki": PlanSrodki,
  "geo-odleglosc": GeoOdleglosc,
  "geo-srodek": GeoSrodek,
  "geo-rownolegle": GeoRownolegle,
  "geo-okrag": GeoOkrag,
  "geo-symetria": GeoSymetria,
  "geo-pole": GeoPole,
  "geo-prostopadle": GeoProstopadle,
  "opt-szczyt": OptSzczyt,
  "opt-ogrodek": OptOgrodek,
  "opt-cena": OptCena,
  "opt-figury": OptFigury,
  "opt-pudelko": OptPudelko,
  "uklad-para": UkladPara,
  "uklad-podstawianie": UkladPodstawianie,
  "uklad-dodawanie": UkladDodawanie,
  "uklad-proste": UkladProste,
  "uklad-tlumacz": UkladTlumacz,
  "uklad-procenty": UkladProcenty,
  "bryly-ciekawostki": function BrylyCiekawostki() {
    return <BrylaObrotowa zestaw="ciekawostki" />;
  },
};
