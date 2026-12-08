import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { LegalPageContent } from "@/components/legal/LegalPageContent";

export const metadata: Metadata = pageMetadata({
  title: "Informacja dla osób, z którymi kontaktujemy się w sprawach B2B | LessManual",
  description:
    "Informacja z art. 14 RODO: kto jest administratorem danych, skąd mamy dane służbowe, w jakim celu je przetwarzamy i jak zgłosić sprzeciw.",
  path: "/informacja-kontakt-b2b",
  // Informacja z art. 14 RODO jest dla adresatów maili B2B, nie dla wyszukiwarki (decyzja Bartka 08.12): bez indeksu i bez mapy witryny.
  noindex: true,
});

export default function InformacjaKontaktB2BPage() {
  return (
    <LegalPageContent
      title="Informacja dla osób, z którymi kontaktujemy się w sprawach B2B"
      filename="informacja-kontakt-b2b.md"
    />
  );
}
