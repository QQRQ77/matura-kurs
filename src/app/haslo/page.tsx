import type { Metadata } from "next";
import { FormularzPrzypomnienia } from "@/components/konto/FormularzHasla";
import { Karta } from "@/components/konto/Pola";

export const metadata: Metadata = { title: "Nie pamiętasz hasła? – Matura z matmy" };

export default function PrzypomnienieHasla() {
  return (
    <Karta tytul="Nie pamiętasz hasła?" opis="Wpisz e-mail konta. Wyślemy link, przez który ustawisz nowe hasło.">
      <FormularzPrzypomnienia />
    </Karta>
  );
}
