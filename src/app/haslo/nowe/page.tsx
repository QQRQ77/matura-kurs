import type { Metadata } from "next";
import { FormularzNowegoHasla } from "@/components/konto/FormularzHasla";
import { Karta } from "@/components/konto/Pola";

export const metadata: Metadata = { title: "Nowe hasło – Matura z matmy" };

export default function NoweHaslo() {
  return (
    <Karta tytul="Ustaw nowe hasło">
      <FormularzNowegoHasla />
    </Karta>
  );
}
