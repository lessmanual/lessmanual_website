import type { Metadata } from "next";
import { RamaPodgladu } from "@/components/wspolpraca-warianty/RamaPodgladu";
import { WariantC } from "@/components/wspolpraca-warianty/WariantC";

// Podgląd do wyboru wariantu sekcji Współpraca (tor E3, 08.12). Poza indeksem i poza mapą strony.
export const metadata: Metadata = {
  title: { absolute: "Podgląd: Współpraca, wariant C" },
  robots: { index: false, follow: false },
};

export default function PodgladWspolpracaC() {
  return (
    <RamaPodgladu>
      <WariantC />
    </RamaPodgladu>
  );
}
