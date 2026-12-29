import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { NarzedzieZBlokami } from "@/components/pages/NarzedzieZBlokami";
import { ROLKI_BEZ_KAMERY as T, SCIEZKA_ROLKI_BEZ_KAMERY } from "@/content/rolki-bez-kamery";

export const metadata: Metadata = {
  ...pageMetadata({
    title: T.metaTitle,
    description: T.metaDescription,
    path: SCIEZKA_ROLKI_BEZ_KAMERY,
    // Strona dla osób spod materiału o rolkach bez kamery, link idzie w wiadomości.
    // Bez indeksu i bez mapy witryny, zgodnie z magnesy/README.md.
    noindex: true,
  }),
  robots: { index: false, follow: false },
};

export default function NarzedzieRolkiBezKameryPage() {
  return <NarzedzieZBlokami tresc={T} />;
}
