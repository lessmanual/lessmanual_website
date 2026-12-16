import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/supabase";
import { SITE_URL } from "@/content/site";
import { STRONY_INDEKSOWANE } from "@/lib/strony-indeksowane";
import { filmyNaStronie, wideoDoSitemapy } from "@/content/filmy-seo";
import { isNoindexBlogSlug } from "@/lib/blog-noindex";

// Bez tego Next buduje sitemapę raz przy deployu (Route Handler jest cache'owany
// domyślnie), więc post opublikowany z bazy nie trafiał do sitemap.xml aż do
// następnego wdrożenia strony. 60 s jak na /blog i /blog/[slug] (24.09.2026).
export const revalidate = 60;

// Bez changeFrequency i priority: Google ich nie używa, a stare wartości („weekly”, „daily”)
// przy stałej dacie mówiły nieprawdę. Zostają adres i data realnej zmiany.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = STRONY_INDEKSOWANE.map((page) => {
    // Wpis wideo dostaje strona, na której film naprawdę stoi: główna (wszystkie) i podstrona systemu (film jej działu).
    const filmy = filmyNaStronie(page.path);
    return {
      url: `${SITE_URL}${page.path}`,
      ...(page.lastModified ? { lastModified: page.lastModified } : {}),
      ...(filmy.length > 0 ? { videos: filmy.map(wideoDoSitemapy) } : {}),
    };
  });

  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const posts = await getPublishedPosts();
    blogPages = posts
      .filter((post) => !isNoindexBlogSlug(post.slug))
      .map((post) => ({
        url: `${SITE_URL}/blog/${post.slug}`,
        // Data zmiany treści wpisu (to samo pole trafia do dateModified w danych strukturalnych).
        lastModified: post.updated_at || post.published_at || undefined,
      }));
  } catch {
    // Supabase unavailable at build time — skip blog posts
  }

  return [...staticPages, ...blogPages];
}
