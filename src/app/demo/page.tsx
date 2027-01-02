import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import { KlikalneDemo } from "@/components/fala2/KlikalneDemo";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import narzedziaStyles from "@/components/fala2/narzedzia-fala2.module.css";
import { SITE_URL } from "@/content/site";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
} from "@/lib/schema";

const SCIEZKA = "/demo";
const URL_STRONY = `${SITE_URL}${SCIEZKA}`;
const DATA_PUBLIKACJI = "2027-01-01";

const H1 = "Klikalne demo systemów AI na danych przykładowych";
const LEAD =
  "Przetestuj w przeglądarce trzy scenariusze działania systemów AI: odczyt dokumentów PZ i faktur z kontrolą błędów, panel okazji sprzedażowych ze szkicem maila oraz agenta głosowego w recepcji. Wszystkie firmy i dokumenty są fikcyjne (dane przykładowe), a ostateczną decyzję zawsze podejmuje człowiek.";

export const metadata: Metadata = pageMetadata({
  title: "Klikalne demo systemów AI (dane przykładowe) | LessManual",
  description:
    "Sprawdź w przeglądarce, jak działają systemy AI LessManual: odczyt dokumentów PZ i faktur, panel okazji dla handlowców i agent głosowy w recepcji.",
  path: SCIEZKA,
});

export default function DemoPage() {
  const articleSchema = generateArticleSchema({
    headline: H1,
    description: LEAD,
    url: URL_STRONY,
    datePublished: DATA_PUBLIKACJI,
    dateModified: DATA_PUBLIKACJI,
  });
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Klikalne demo", url: URL_STRONY },
  ]);

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: "Klikalne demo" },
              ]}
            />
            <p className={narzedziaStyles.heroEtykieta}>
              Dane przykładowe (demo)
            </p>
            <h1 className={styles.h1}>{H1}</h1>
            <p className={narzedziaStyles.heroLead}>{LEAD}</p>
          </section>
        </div>

        <section className={styles.sekcja} aria-label="Interaktywne demo">
          <div className="lm-container">
            <KlikalneDemo />
            <p className={styles.wszystkie}>
              <Link href="/narzedzia/kalkulator-zwrotu" className="lm-link">
                Policz zwrot w kalkulatorze
              </Link>
              {" · "}
              <Link href="/narzedzia/ocena" className="lm-link">
                Sprawdź swój proces bez maila
              </Link>
              {" · "}
              <Link href="/systemy" className="lm-link">
                Zobacz wszystkie systemy
              </Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
