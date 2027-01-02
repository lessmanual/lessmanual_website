import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { JsonLd } from "@/components/pages/JsonLd";
import { AiOsView } from "@/components/fala2/WidokDowodow";
import { SITE_URL } from "@/content/site";
import { AI_OS_PAGE, DATA_FALA2 } from "@/content/fala2/wdrozenia-i-porownania";
import { generateArticleSchema, generateBreadcrumbSchema } from "@/lib/schema";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

export const metadata: Metadata = pageMetadata({
  title: AI_OS_PAGE.metaTitle,
  description: AI_OS_PAGE.metaDescription,
  path: AI_OS_PAGE.path,
});

export default function AiOsPage() {
  const article = generateArticleSchema({
    headline: bezTwardychSpacji(AI_OS_PAGE.h1),
    description: AI_OS_PAGE.metaDescription,
    url: AI_OS_PAGE.url,
    datePublished: DATA_FALA2,
    dateModified: DATA_FALA2,
  });
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: bezTwardychSpacji(AI_OS_PAGE.okruszek), url: AI_OS_PAGE.url },
  ]);

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      <AiOsView page={AI_OS_PAGE} />
    </>
  );
}
