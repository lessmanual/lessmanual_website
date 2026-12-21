import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronie from "./jak-pracujemy.module.css";
import { SITE_URL } from "@/content/site";
import { DATA_JAK_PRACUJEMY, JAK_PRACUJEMY as T, SCIEZKA_JAK_PRACUJEMY } from "@/content/jak-pracujemy";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import { generateArticleSchema, generateBreadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_JAK_PRACUJEMY,
});

export default function JakPracujemyPage() {
  const article = generateArticleSchema({
    headline: bezTwardychSpacji(T.h1),
    description: T.metaDescription,
    url: T.url,
    datePublished: DATA_JAK_PRACUJEMY,
    dateModified: DATA_JAK_PRACUJEMY,
  });
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: T.okruszek, url: T.url },
  ]);
  const ostatnia = T.sekcje.length - 1;

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      <SiteHeader />
      <main className={pages.main}>
        <section className={`lm-container ${styles.gora}`}>
          <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: T.okruszek }]} />
          <h1 className={styles.h1}>{T.h1}</h1>
          <div className={naStronie.tekst}>
            <p className={styles.lead}>{T.lead}</p>
          </div>
        </section>

        {T.sekcje.map((sekcja, i) => (
          <section
            key={sekcja.id}
            className={i % 2 === 0 ? `${styles.sekcja} ${styles.sekcjaBiala}` : styles.sekcja}
            aria-labelledby={sekcja.id}
          >
            <div className={`lm-container ${naStronie.uklad}`}>
              <h2 id={sekcja.id} className={styles.h2}>
                {sekcja.h2}
              </h2>
              <div>
                <div className={naStronie.tekst}>
                  {sekcja.akapity.map((akapit) => (
                    <p key={akapit}>{akapit}</p>
                  ))}
                  {sekcja.lista ? (
                    <ul className={naStronie.lista}>
                      {sekcja.lista.map((punkt) => (
                        <li key={punkt}>{punkt}</li>
                      ))}
                    </ul>
                  ) : null}
                  {sekcja.poLiscie ? <p>{sekcja.poLiscie}</p> : null}
                </div>
                {i === ostatnia ? <FormCta /> : null}
              </div>
            </div>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
