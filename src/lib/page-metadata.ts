import type { Metadata } from "next";
import { SITE_URL } from "@/content/site";

type PageMetadataInput = {
  /** Pełny tytuł tak, jak ma stać w <title> (z końcówką „| LessManual”, jeśli ma być). */
  title: string;
  description: string;
  /** Ścieżka od korzenia, np. "/faq". Pusta ścieżka "" oznacza stronę główną. */
  path: string;
  /** Strony prawne i techniczne: nie chcemy ich w wynikach, ale link do nich ma działać. */
  noindex?: boolean;
};

/** Grafika marki 1200x630 z src/app/opengraph-image.tsx: domyślny podgląd linku, gdy strona albo wpis nie ma własnej. */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "LessManual.ai: systemy AI, które ograniczają ręczną pracę w firmie",
} as const;

export function blogSocialImage(post: { featured_image: string | null; title_pl: string }) {
  return post.featured_image
    ? { url: post.featured_image, width: 1200, height: 630, alt: post.title_pl }
    : OG_IMAGE;
}

/**
 * Jedno miejsce na canonical, Open Graph i Twitter dla podstron. Powód: Next podmienia
 * `openGraph` strony w całości, ale `twitter` dziedziczy z layoutu. Wcześniej podstrony miały
 * w twitter:title tytuł strony głównej, a strony prawne dziedziczyły też og:title i nie miały og:url.
 */
export function pageMetadata({ title, description, path, noindex }: PageMetadataInput): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "LessManual.ai",
      locale: "pl_PL",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
