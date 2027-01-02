import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { JsonLd } from "@/components/pages/JsonLd";
import { IndeksWdrozenView } from "@/components/fala2/WidokDowodow";
import { SITE_URL } from "@/content/site";
import { CASE_STUDIES, WDROZENIA_INDEX } from "@/content/fala2/wdrozenia-i-porownania";
import { generateBreadcrumbSchema, generateItemListSchema } from "@/lib/schema";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

export const metadata: Metadata = pageMetadata({
  title: WDROZENIA_INDEX.metaTitle,
  description: WDROZENIA_INDEX.metaDescription,
  path: WDROZENIA_INDEX.path,
});

export default function WdrozeniaIndexPage() {
  const itemList = generateItemListSchema(
    CASE_STUDIES.map((item) => ({
      name: bezTwardychSpacji(item.h1),
      url: item.url,
      description: item.metaDescription,
    })),
  );
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: bezTwardychSpacji(WDROZENIA_INDEX.okruszek), url: WDROZENIA_INDEX.url },
  ]);

  return (
    <>
      <JsonLd data={itemList} />
      <JsonLd data={breadcrumb} />
      <IndeksWdrozenView />
    </>
  );
}
