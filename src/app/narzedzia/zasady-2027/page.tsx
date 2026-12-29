import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { NarzedzieZBlokami } from "@/components/pages/NarzedzieZBlokami";
import { ZASADY_2027 as T, SCIEZKA_ZASADY_2027 } from "@/content/zasady-2027";

export const metadata: Metadata = {
  ...pageMetadata({
    title: T.metaTitle,
    description: T.metaDescription,
    path: SCIEZKA_ZASADY_2027,
    // Strona dla osób spod materiału o zasadach na 2027, link idzie w wiadomości.
    // Bez indeksu i bez mapy witryny, zgodnie z magnesy/README.md.
    noindex: true,
  }),
  robots: { index: false, follow: false },
};

export default function NarzedzieZasady2027Page() {
  return <NarzedzieZBlokami tresc={T} />;
}
