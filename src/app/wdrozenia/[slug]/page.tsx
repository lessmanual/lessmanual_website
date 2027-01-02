import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { JsonLd } from "@/components/pages/JsonLd";
import { SzczegolWdrozeniaView } from "@/components/fala2/WidokDowodow";
import { SITE_URL } from "@/content/site";
import {
  CASE_STUDIES,
  DATA_FALA2,
  WDROZENIA_INDEX,
  getCaseStudy,
} from "@/content/fala2/wdrozenia-i-porownania";
import { generateArticleSchema, generateBreadcrumbSchema } from "@/lib/schema";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return CASE_STUDIES.map((item) => ({ slug: item.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getCaseStudy(slug);
  if (!item) return { title: "Nie znaleziono wdrożenia" };

  return pageMetadata({
    title: item.metaTitle,
    description: item.metaDescription,
    path: item.path,
  });
}

export default async function WdrozenieDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const item = getCaseStudy(slug);
  if (!item) notFound();

  const article = generateArticleSchema({
    headline: bezTwardychSpacji(item.h1),
    description: item.metaDescription,
    url: item.url,
    datePublished: DATA_FALA2,
    dateModified: DATA_FALA2,
  });
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: bezTwardychSpacji(WDROZENIA_INDEX.okruszek), url: WDROZENIA_INDEX.url },
    { name: bezTwardychSpacji(item.krotkiTytul), url: item.url },
  ]);

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      <SzczegolWdrozeniaView item={item} />
    </>
  );
}
