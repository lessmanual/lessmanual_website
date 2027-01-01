import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, Plus } from "@/components/site/Icons";
import { PrzyciskRozmowy } from "@/components/pages/PrzyciskRozmowy";
import { FilmSystemu, TrzyObrazki, WarunkiSystemu } from "@/components/home-v4/KartaSystem";
import { FormCta } from "@/components/pages/FormCta";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import { SITE_URL } from "@/content/site";
import { filmSeo, videoObjectSchema } from "@/content/filmy-seo";
import {
  DZIALY_FALA2,
  getDzialFala2,
} from "@/content/fala2/dzialy-i-moduly";
import { WidokDzialu } from "@/components/fala2/WidokDzialu";
import {
  SYSTEM_PAGES,
  SYSTEM_PAGE_LABELS,
  SYSTEMS_INDEX,
  WYJASNIENIE_MAPY,
  getSystemPage,
} from "@/content/systemy";
import {
  generateBreadcrumbSchema,
  generateFaqPageSchema,
  generateServiceSchema,
} from "@/lib/schema";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return [
    ...DZIALY_FALA2.map((d) => ({ slug: d.slug })),
    ...SYSTEM_PAGES.map((page) => ({ slug: page.slug })),
  ];
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dzial = getDzialFala2(slug);
  if (dzial) {
    return pageMetadata({
      title: dzial.metaTitle,
      description: dzial.metaDescription,
      path: dzial.path,
    });
  }
  const page = getSystemPage(slug);
  if (!page) return { title: "Nie znaleziono strony" };

  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: page.path,
  });
}

export default async function SystemPageRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const dzial = getDzialFala2(slug);
  if (dzial) return <WidokDzialu dzial={dzial} />;

  const page = getSystemPage(slug);
  if (!page) notFound();

  const service = generateServiceSchema({
    name: page.h1,
    description: page.metaDescription,
    url: page.url,
  });
  const faqSchema = generateFaqPageSchema(page.faq);
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Systemy", url: SYSTEMS_INDEX.url },
    { name: page.h1, url: page.url },
  ]);
  // Film działu stoi też na tej podstronie (FilmSystemu), więc ma tu własny VideoObject; bez niego Google nie połączy filmu ze stroną.
  const film = page.dzial ? filmSeo(page.dzial) : null;
  const others = SYSTEM_PAGES.filter((item) => item.slug !== page.slug);
  const labels = SYSTEM_PAGE_LABELS;

  return (
    <>
      <JsonLd data={service} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumb} />
      {film ? <JsonLd data={videoObjectSchema(film)} /> : null}
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <div className={styles.goraUklad}>
              <div className={styles.goraTekst}>
                <Breadcrumbs
                  items={[
                    { label: "Strona główna", href: "/" },
                    { label: "Systemy", href: "/systemy" },
                    { label: page.h1 },
                  ]}
                />
                <p className={styles.stan}>{page.plakietka}</p>
                <h1 className={styles.h1}>{page.h1}</h1>
                <p className={styles.lead}>{page.lead}</p>
                <div className={styles.goraCta}>
                  <PrzyciskRozmowy />
                </div>
              </div>
              {page.karta && page.dzial ? (
                <div className={styles.film}>
                  <FilmSystemu karta={page.karta} dzial={page.dzial} naGorze />
                </div>
              ) : (
                <div className={`${styles.efektGora} ${pages.jasna}`}>
                  <p className={styles.etykieta}>{labels.effect}</p>
                  <p className={styles.efektTekst}>{page.effect}</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {page.karta && page.dzial ? (
          <section className={styles.sekcja} aria-label="Przed, system, efekt i czego system nie zrobi">
            <div className="lm-container">
              <div className={styles.obrazki}>
                <TrzyObrazki karta={page.karta} dzial={page.dzial} />
                <WarunkiSystemu karta={page.karta} />
              </div>
            </div>
          </section>
        ) : null}

        <section className={styles.sekcja} aria-labelledby="problem">
          <div className="lm-container">
            <div className={styles.dwie}>
              <div>
                <h2 id="problem" className={styles.h2}>
                  {labels.problem}
                </h2>
                <p className={styles.akapit}>{page.problem}</p>
              </div>
              <div>
                <h2 id="jak-dziala" className={styles.h2}>
                  {labels.howItWorks}
                </h2>
                <ol className={styles.kroki}>
                  {page.howItWorks.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                {page.afterList ? <p className={styles.poLiscie}>{page.afterList}</p> : null}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="pytania">
          <div className="lm-container">
            <h2 id="pytania" className={styles.h2}>
              {labels.faqTitle}
            </h2>
            <div className={pages.faq}>
              {page.faq.map((item) => (
                <details key={item.q} className={pages.faqItem}>
                  <summary>
                    <span>{item.q}</span>
                    <Plus className={pages.faqIcon} />
                  </summary>
                  <p className={pages.faqAnswer}>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="start">
          <div className="lm-container">
            <h2 id="start" className={styles.h2}>
              {labels.startTitle}
            </h2>
            <FormCta note={labels.startNote} />
            <dl className={styles.wyjasnienie}>
              <div>
                <dt>{WYJASNIENIE_MAPY.pytanie}</dt>
                <dd>{WYJASNIENIE_MAPY.odpowiedz}</dd>
              </div>
              <div>
                <dd>{WYJASNIENIE_MAPY.pilot}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="inne">
          <div className="lm-container">
            <h2 id="inne" className={styles.h2}>
              {labels.otherTitle}
            </h2>
            <ul className={styles.inne}>
              {others.map((item) => (
                <li key={item.slug}>
                  <Link href={item.path} className={styles.inneLink}>
                    {item.h1}
                    <ArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
            <p className={styles.wszystkie}>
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
