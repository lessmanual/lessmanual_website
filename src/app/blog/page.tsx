import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { JsonLd } from "@/components/pages/JsonLd";
import styles from "@/components/pages/pages.module.css";
import { BlogCard } from "@/components/sections/blog/BlogCard";
import { generateBreadcrumbSchema } from "@/lib/schema";
import { isNoindexBlogSlug } from "@/lib/blog-noindex";
import { czyPrzekierowanyWpis } from "@/lib/blog-przekierowane";
import { getPublishedPosts } from "@/lib/supabase";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Praktyczna wiedza o automatyzacji biznesu z AI. Poradniki, case studies i strategie wdrażania systemów AI w firmach B2B.",
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Blog | LessManual.ai",
    description:
      "Praktyczna wiedza o automatyzacji biznesu z AI. Poradniki, case studies i strategie wdrażania systemów AI w firmach B2B.",
    url: "https://www.lessmanual.ai/blog",
    siteName: "LessManual.ai",
    locale: "pl_PL",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | LessManual.ai",
    description:
      "Praktyczna wiedza o automatyzacji biznesu z AI. Poradniki, case studies i strategie wdrażania systemów AI w firmach B2B.",
  },
  alternates: {
    canonical: "https://www.lessmanual.ai/blog",
  },
};

export default async function BlogPage() {
  // Wpisy o starych produktach (noindex, lista CMO 11.11) zostają pod swoimi adresami, ale nie stoją na liście:
  // przeczyły nowej ofercie (przegląd przed startem 16.12). Wpisy z 301 też nie, bo karta prowadziłaby do innego wpisu.
  const posts = (await getPublishedPosts()).filter(
    (post) => !isNoindexBlogSlug(post.slug) && !czyPrzekierowanyWpis(post.slug),
  );

  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Strona główna", url: "https://www.lessmanual.ai" },
          { name: "Blog", url: "https://www.lessmanual.ai/blog" },
        ])}
      />
      <SiteHeader />
      <main className={styles.main}>
        <div className={styles.glowa}>
          <div className={`lm-container ${styles.head}`}>
            <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: "Blog" }]} />
            <h1 className={styles.title}>Blog</h1>
            <p className="lm-lead">
              Praktyczna wiedza o automatyzacji biznesu z AI. Bez teorii, same
              konkretne rozwiązania.
            </p>
          </div>
        </div>

        <section className={`lm-section ${styles.section}`}>
          <div className="lm-container">
            {posts.length > 0 ? (
              <div className={styles.postGrid}>
                {posts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <p className="lm-lead">Wkrótce pojawią się artykuły.</p>
            )}
            <FormCta />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
