import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Image from "next/image";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { JsonLd } from "@/components/pages/JsonLd";
import styles from "@/components/pages/pages.module.css";
import naStronie from "./o-nas.module.css";
import { DowodONas } from "./DowodONas";
import { ABOUT, LINKS, SITE_URL } from "@/content/site";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { generateAboutPageSchema, generateBreadcrumbSchema } from "@/lib/schema";

const PAGE_URL = `${SITE_URL}/o-nas`;
const DESCRIPTION =
  "Partner technologiczny dla firm prowadzonych przez właściciela. Firmę prowadzi Bartłomiej Chudzik. Budujemy systemy AI i opiekujemy się nimi po wdrożeniu.";

export const metadata: Metadata = pageMetadata({
  title: "Bartłomiej Chudzik i LessManual: kim jesteśmy",
  description: DESCRIPTION,
  path: "/o-nas",
});

export default function ONasPage() {
  const aboutSchema = generateAboutPageSchema({
    name: ABOUT.title,
    description: DESCRIPTION,
    url: PAGE_URL,
  });
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: ABOUT.title, url: PAGE_URL },
  ]);

  return (
    <>
      <JsonLd data={aboutSchema} />
      <JsonLd data={breadcrumb} />
      <SiteHeader />
      <main className={styles.main}>
        <div className={styles.glowa}>
          <div className={`lm-container ${styles.head}`}>
            <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: ABOUT.title }]} />
            <h1 className={styles.title}>{ABOUT.title}</h1>
            <div className={styles.about}>
              <div className={styles.aboutText}>
                {ABOUT.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="lm-lead">
                    {twardeSpacje(paragraph)}
                  </p>
                ))}
                <p>
                  <a
                    href={LINKS.linkedinBartek}
                    className={`lm-link ${naStronie.linkDotyk}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Bartłomiej Chudzik na LinkedIn
                  </a>
                </p>
                <FormCta />
              </div>
              <figure className={`${styles.photo} ${naStronie.zdjeciePierwsze}`}>
                <Image
                  src="/bartek-2026-12.webp"
                  unoptimized
                  alt="Bartłomiej Chudzik, założyciel LessManual"
                  width={640}
                  height={800}
                  sizes="(min-width: 900px) 320px, 100vw"
                  priority
                />
              </figure>
            </div>
          </div>
        </div>
        <DowodONas />
      </main>
      <SiteFooter />
    </>
  );
}
