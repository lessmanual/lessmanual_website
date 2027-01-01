import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { WidokModulu } from "@/components/fala2/WidokModulu";
import { MODULY_FALA2, getModulFala2 } from "@/content/fala2/dzialy-i-moduly";

type Params = { slug: string; modul: string };

export function generateStaticParams(): Params[] {
  return MODULY_FALA2.map((item) => ({
    slug: item.dzialSlug,
    modul: item.slug,
  }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug, modul } = await params;
  const strona = getModulFala2(slug, modul);
  if (!strona) return { title: "Nie znaleziono strony" };

  return pageMetadata({
    title: strona.metaTitle,
    description: strona.metaDescription,
    path: strona.path,
  });
}

export default async function ModulSystemuPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug, modul } = await params;
  const strona = getModulFala2(slug, modul);
  if (!strona) notFound();

  return <WidokModulu modul={strona} />;
}
