import type { Metadata } from "next";
import { RamaPodgladu } from "@/components/wspolpraca-warianty/RamaPodgladu";
import { WariantB } from "@/components/wspolpraca-warianty/WariantB";

// Podgląd do wyboru wariantu sekcji Współpraca (tor E3, 08.12). Poza indeksem i poza mapą strony.
export const metadata: Metadata = {
  title: { absolute: "Podgląd: Współpraca, wariant B" },
  robots: { index: false, follow: false },
};

export default function PodgladWspolpracaB() {
  return (
    <RamaPodgladu>
      <WariantB />
    </RamaPodgladu>
  );
}
