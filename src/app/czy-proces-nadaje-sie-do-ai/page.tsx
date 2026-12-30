import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, Plus } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronie from "./ocena.module.css";
import { adresOceny } from "@/content/wejscia-oceny";
import { LINKS, SITE_URL } from "@/content/site";
import {
  DATA_STRONY_OCENY,
  OCENA_PROCESU as T,
  SCIEZKA_OCENY_PROCESU,
} from "@/content/ocena-procesu";
import { generateArticleSchema, generateBreadcrumbSchema, generateFaqPageSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_OCENY_PROCESU,
});

// Strona tekstowa pod intencję „czy mój proces nadaje się do AI”: odpowiedź w pierwszych 50 słowach (lead),
// przykłady z /systemy i przycisk do oceny na ocena.lessmanual.ai (plan GEO CMO 18.12, sekcja 4.4).
export default function OcenaProcesuPage() {
  const article = generateArticleSchema({
    headline: T.h1,
    description: T.metaDescription,
    url: T.url,
    datePublished: DATA_STRONY_OCENY,
    dateModified: DATA_STRONY_OCENY,
  });
  const faqSchema = generateFaqPageSchema(T.faq);
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: T.h1, url: T.url },
  ]);

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumb} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: T.h1 }]} />
            <h1 className={styles.h1}>{T.h1}</h1>
            <div className={naStronie.tekst}>
              <p className={styles.lead}>{T.lead}</p>
              <p>{T.werdyktyWstep}</p>
              <ul className={naStronie.lista}>
                {T.werdykty.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
            <div className={naStronie.ocenaAkcje}>
              <a href={adresOceny("geo")} className="lm-btn lm-btn--primary" data-qa="ocena-gora">
                {T.ocenaPrzycisk}
                <ArrowRight className="lm-btn__arrow" />
              </a>
            </div>
          </section>
        </div>

        <section className={styles.sekcja} aria-labelledby="pytania-cztery">
          <div className="lm-container">
            <h2 id="pytania-cztery" className={styles.h2}>
              {T.pytaniaH2}
            </h2>
            <div className={naStronie.pytania}>
              {T.pytania.map((p) => (
                <article key={p.id} id={`pytanie-${p.id}`} className={styles.karta}>
                  <h3 className={styles.h3}>{p.h3}</h3>
                  {p.akapity.map((a) => (
                    <p key={a}>{a}</p>
                  ))}
                </article>
              ))}
            </div>
            <p className={naStronie.wyliczenie}>{T.przykladWyliczenia.tekst}</p>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="nie-warto">
          <div className="lm-container">
            <h2 id="nie-warto" className={styles.h2}>
              {T.nieWartoH2}
            </h2>
            <div className={naStronie.tekst}>
              <ul className={naStronie.lista}>
                {T.nieWarto.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p>{T.nieWartoPo}</p>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="przyklady">
          <div className="lm-container">
            <h2 id="przyklady" className={styles.h2}>
              {T.przykladyH2}
            </h2>
            <div className={naStronie.tekst}>
              <p>{T.przykladyWstep}</p>
            </div>
            <div className={naStronie.przyklady}>
              {T.przyklady.map((p) => (
                <article key={p.href} className={styles.karta}>
                  <div className={naStronie.przykladGlowa}>
                    <h3 className={styles.h3}>{p.nazwa}</h3>
                    <Link href={p.href} className="lm-link">
                      Zobacz opis systemu
                    </Link>
                  </div>
                  <dl className={styles.trzy}>
                    <div>
                      <dt>{T.etykiety.programy}</dt>
                      <dd>{p.programy}</dd>
                    </div>
                    <div>
                      <dt>{T.etykiety.czlowiek}</dt>
                      <dd>{p.czlowiek}</dd>
                    </div>
                    <div>
                      <dt>{T.etykiety.efekt}</dt>
                      <dd className={styles.efektDd}>{p.efekt}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="sprawdz">
          <div className="lm-container">
            <h2 id="sprawdz" className={styles.h2}>
              {T.ocenaH2}
            </h2>
            <div className={naStronie.tekst}>
              <p>{T.ocenaTekst}</p>
            </div>
            <div className={naStronie.ocenaAkcje}>
              <a href={adresOceny("geo")} className="lm-btn lm-btn--primary" data-qa="ocena-dol">
                {T.ocenaPrzycisk}
                <ArrowRight className="lm-btn__arrow" />
              </a>
            </div>
            <div className={naStronie.tekst}>
              <p>{T.ocenaDopisek}</p>
              <p>{T.koszt}</p>
              <p>{T.rozmowaTekst}</p>
            </div>
            <FormCta />
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="pytania">
          <div className="lm-container">
            <h2 id="pytania" className={styles.h2}>
              {T.faqH2}
            </h2>
            <div className={pages.faq}>
              {T.faq.map((item) => (
                <details key={item.q} className={pages.faqItem}>
                  <summary>
                    <span>{item.q}</span>
                    <Plus className={pages.faqIcon} />
                  </summary>
                  <p className={pages.faqAnswer}>{item.a}</p>
                </details>
              ))}
            </div>
            <p className={styles.wszystkie}>
              <Link href={LINKS.privacy} className="lm-link">
                Polityka prywatności
              </Link>
              {" · "}
              <Link href="/systemy" className="lm-link">
                Wszystkie systemy
              </Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
