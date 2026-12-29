import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { NarzedzieZBlokami } from "@/components/pages/NarzedzieZBlokami";
import { ROLKI_BEZ_KAMERY as T, SCIEZKA_ROLKI_BEZ_KAMERY } from "@/content/rolki-bez-kamery";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_ROLKI_BEZ_KAMERY,
  // Strona dla osób spod karuzeli WIDEO (02.01.2027), link idzie w wiadomości. Bez indeksu i bez mapy witryny
  // (magnesy/README.md, zasada 2); meta robots `noindex, follow` zgodnie z STRONA.md tej strony.
  noindex: true,
});

export default function NarzedzieRolkiBezKameryPage() {
  return <NarzedzieZBlokami tresc={T} />;
}
