import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { JsonLd } from "@/components/pages/JsonLd";
import { IndeksPorownanView } from "@/components/fala2/WidokDowodow";
import { SITE_URL } from "@/content/site";
import { POROWNANIA, POROWNANIE_INDEX } from "@/content/fala2/wdrozenia-i-porownania";
import { generateBreadcrumbSchema, generateItemListSchema } from "@/lib/schema";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

export const metadata: Metadata = pageMetadata({
  title: POROWNANIE_INDEX.metaTitle,
  description: POROWNANIE_INDEX.metaDescription,
  path: POROWNANIE_INDEX.path,
});

export default function PorownanieIndexPage() {
  const itemList = generateItemListSchema(
    POROWNANIA.map((item) => ({
      name: bezTwardychSpacji(item.h1),
      url: item.url,
      description: item.metaDescription,
    })),
  );
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: bezTwardychSpacji(POROWNANIE_INDEX.okruszek), url: POROWNANIE_INDEX.url },
  ]);

  return (
    <>
      <JsonLd data={itemList} />
      <JsonLd data={breadcrumb} />
      <IndeksPorownanView />
    </>
  );
}
