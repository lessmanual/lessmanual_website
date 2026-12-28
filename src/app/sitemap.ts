import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/supabase";
import { SITE_URL } from "@/content/site";
import { STRONY_INDEKSOWANE } from "@/lib/strony-indeksowane";
import { filmyNaStronie, wideoDoSitemapy } from "@/content/filmy-seo";
import { isNoindexBlogSlug } from "@/lib/blog-noindex";
import { czyPrzekierowanyWpis } from "@/lib/blog-przekierowane";

// Mapa liczy się przy każdym zapytaniu. `revalidate = 60` (24.09.2026) tu nie wystarcza: Next 16.2 oddaje Vercelowi
// taką mapę jako plik statyczny z builda, więc wpisy z bazy czekały na następne wdrożenie (22.12.2026,
// github.com/vercel/next.js/pull/99056). Test na buildzie: `npm run test:mapa`.
export const dynamic = "force-dynamic";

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

  const posts = await getPublishedPosts();
  // Przy błędzie bazy getPublishedPosts zwraca []. Wtedy lepszy jest błąd 500 (Google spróbuje ponownie)
  // niż poprawna mapa bez bloga.
  if (posts.length === 0) throw new Error("sitemap.xml: baza nie zwróciła żadnego wpisu bloga");

  const blogPages: MetadataRoute.Sitemap = posts
    .filter((post) => !isNoindexBlogSlug(post.slug) && !czyPrzekierowanyWpis(post.slug))
    .map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      // Data zmiany treści wpisu (to samo pole trafia do dateModified w danych strukturalnych).
      lastModified: post.updated_at || post.published_at || undefined,
    }));

  return [...staticPages, ...blogPages];
}
