import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularzLogowania } from "@/components/konto/FormularzLogowania";
import { Karta } from "@/components/konto/Pola";

export const metadata: Metadata = { title: "Logowanie – Matura z matmy" };

export default function Logowanie() {
  return (
    <Karta tytul="Zaloguj się" opis="Po zalogowaniu kurs zapamięta, które lekcje i zadania już masz za sobą.">
      <Suspense>
        <FormularzLogowania />
      </Suspense>
    </Karta>
  );
}
