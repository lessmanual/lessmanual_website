import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { LeadForm } from "@/components/form/LeadForm";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import styles from "./kontakt.module.css";

const OPIS =
  "Odpowiedz na 10 krótkich pytań o firmę i wybierz termin rozmowy z Bartkiem. Formularz zajmuje około 2 minut.";

export const metadata: Metadata = pageMetadata({
  title: "Umów rozmowę | LessManual",
  description: OPIS,
  path: "/kontakt",
});

export default function KontaktPage() {
  return (
    <>
      <SiteHeader />
      <main className={`lm-container ${styles.strona}`}>
        <h1 className={styles.naglowek}>Umów rozmowę</h1>
        <LeadForm />
      </main>
      <SiteFooter />
    </>
  );
}
