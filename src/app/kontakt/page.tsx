import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { LeadForm } from "@/components/form/LeadForm";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { PYTANIA } from "@/content/formularz";
import { LINKS } from "@/content/site";
import pages from "@/components/pages/pages.module.css";
import styles from "./kontakt.module.css";

// Liczba pytań z konfiguracji formularza: opis w wynikach wyszukiwania nie może się rozjechać z formularzem
// (w tekście było „10 krótkich pytań” po skróceniu formularza do 6, 01.12).
const OPIS = `Odpowiedz na ${PYTANIA.length} krótkich pytań o firmę i wybierz termin rozmowy z Bartkiem. Formularz zajmuje około 2 minut.`;

export const metadata: Metadata = pageMetadata({
  title: "Umów rozmowę | LessManual",
  description: OPIS,
  path: "/kontakt",
});

export default function KontaktPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className={pages.glowa}>
          <div className={`lm-container ${pages.glowaRamka}`}>
            <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: "Kontakt" }]} />
            <h1 className={styles.naglowek}>Umów rozmowę</h1>
            {/* QA 10.12 runda 2, N3: inne drogi kontaktu nad formularzem, bez nowych obietnic czasu odpowiedzi. */}
            <p className={styles.inne}>
              Wolisz napisać? <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
              <span aria-hidden="true"> · </span>
              <a href={LINKS.googleProfile} target="_blank" rel="noopener">
                Wizytówka w Google
              </a>
              <span aria-hidden="true"> · </span>
              <a href={LINKS.linkedinBartek} target="_blank" rel="noopener">
                LinkedIn
              </a>
            </p>
          </div>
        </div>
        <div className={`lm-container ${styles.formularz}`}>
          <LeadForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
