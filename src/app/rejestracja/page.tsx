import type { Metadata } from "next";
import { Karta } from "@/components/konto/Pola";
import { FormularzRejestracji } from "@/components/konto/FormularzRejestracji";

export const metadata: Metadata = { title: "Załóż konto – Matura z matmy" };

export default function Rejestracja() {
  return (
    <Karta tytul="Załóż konto" opis="Konto jest darmowe. Dzięki niemu wrócisz do nauki w tym samym miejscu, na każdym urządzeniu.">
      <FormularzRejestracji />
    </Karta>
  );
}
