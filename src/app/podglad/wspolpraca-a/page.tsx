import type { Metadata } from "next";
import { RamaPodgladu } from "@/components/wspolpraca-warianty/RamaPodgladu";
import { WariantA } from "@/components/wspolpraca-warianty/WariantA";

// Podgląd do wyboru wariantu sekcji Współpraca (tor E3, 08.12). Poza indeksem i poza mapą strony.
export const metadata: Metadata = {
  title: { absolute: "Podgląd: Współpraca, wariant A" },
  robots: { index: false, follow: false },
};

export default function PodgladWspolpracaA() {
  return (
    <RamaPodgladu>
      <WariantA />
    </RamaPodgladu>
  );
}
