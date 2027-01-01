import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Plus } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import { KalkulatorZwrotu } from "@/components/fala2/KalkulatorZwrotu";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import narzedziaStyles from "@/components/fala2/narzedzia-fala2.module.css";
import { SITE_URL } from "@/content/site";
import { PROG_CENOWY_ZASADA } from "@/content/fala2/kalkulator-logika";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFaqPageSchema,
} from "@/lib/schema";

const SCIEZKA = "/narzedzia/kalkulator-zwrotu";
const URL_STRONY = `${SITE_URL}${SCIEZKA}`;
const DATA_PUBLIKACJI = "2027-01-01";

const H1 = "Kalkulator zwrotu z automatyzacji AI: policz na liczbach swojej firmy";
const PIERWSZE_50_SLOW =
  "Wpisz liczbę godzin tygodniowo spędzanych na ręcznej pracy, liczbę osób, średni koszt godziny zespołu oraz udział poprawek, żeby policzyć orientacyjny koszt ręcznej pracy i zwrot z wdrożenia systemu AI. Kalkulator liczy ostrożny wariant (przejęcie 70-80% powtarzalnej pracy, nie 100%) i pokazuje, przy jakiej skali wdrożenie ma sens ekonomiczny.";

const FAQ = [
  {
    q: "Czy wynik kalkulatora jest gwarancją oszczędności?",
    a: "Nie. To orientacyjny szacunek policzony wyłącznie na liczbach, które wpiszesz w formularzu. Realny zakres i efekt sprawdzamy dopiero po obejrzeniu Twoich dokumentów i programów na 45-minutowej rozmowie.",
  },
  {
    q: "Dlaczego kalkulator zakłada przejęcie 70-80% pracy, a nie 100%?",
    a: "W prawdziwej firmie zawsze trafiają się wyjątki: nieczytelny skan, brak kodu towaru albo nietypowa prośba klienta. System bierze powtarzalną większość, a człowiek zatwierdza wyjątki i kluczowe decyzje.",
  },
  {
    q: "Ile kosztuje wdrożenie pierwszego systemu AI?",
    a: `${PROG_CENOWY_ZASADA} Dokładną kwotę i zakres dostajesz na piśmie przed startem prac, po sprawdzeniu liczby integracji i jakości danych.`,
  },
  {
    q: "Skąd wziąć stawkę godziny pracownika do kalkulatora?",
    a: "Najlepiej wpisać pełny koszt pracodawcy podzielony przez miesięczny czas pracy (z narzutami i kosztem stanowiska). Wartość startowa jest tylko punktem wyjścia do Twojej edycji.",
  },
] as const;

export const metadata: Metadata = pageMetadata({
  title: "Kalkulator zwrotu z automatyzacji AI | LessManual",
  description:
    "Policz miesięczny i roczny koszt ręcznej pracy oraz liczbę godzin do odzyskania. Uczciwy kalkulator z założeniem 70-80% automatyzacji i kontrolą człowieka.",
  path: SCIEZKA,
});

export default function KalkulatorZwrotuPage() {
  const articleSchema = generateArticleSchema({
    headline: H1,
    description: PIERWSZE_50_SLOW,
    url: URL_STRONY,
    datePublished: DATA_PUBLIKACJI,
    dateModified: DATA_PUBLIKACJI,
  });
  const faqSchema = generateFaqPageSchema(FAQ);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Narzędzia", url: `${SITE_URL}/narzedzia` },
    { name: "Kalkulator zwrotu", url: URL_STRONY },
  ]);

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: "Narzędzia", href: "/narzedzia" },
                { label: "Kalkulator zwrotu" },
              ]}
            />
            <p className={narzedziaStyles.heroEtykieta}>
              Pracuje u nas codziennie
            </p>
            <h1 className={styles.h1}>{H1}</h1>
            <p className={narzedziaStyles.heroLead}>{PIERWSZE_50_SLOW}</p>
          </section>
        </div>

        <section className={styles.sekcja} aria-label="Interaktywny kalkulator">
          <div className="lm-container">
            <KalkulatorZwrotu />
          </div>
        </section>

        <section
          className={`${styles.sekcja} ${styles.sekcjaBiala}`}
          aria-labelledby="wzory-h2"
        >
          <div className="lm-container">
            <h2 id="wzory-h2" className={styles.h2}>
              Jak liczymy: jawne wzory bez ukrytych mnożników
            </h2>
            <div className={narzedziaStyles.wzoryLista}>
              <article className={narzedziaStyles.wzorKarta}>
                <h3>1. Czas pracy z poprawkami</h3>
                <p>
                  Mnożymy godziny tygodniowo przez liczbę osób i dodajemy podany
                  przez Ciebie udział czasu na poprawki. Miesiąc liczymy jako
                  4,33 tygodnia, a rok jako 52 tygodnie.
                </p>
              </article>
              <article className={narzedziaStyles.wzorKarta}>
                <h3>2. Ostrożne 70-80% przejęcia</h3>
                <p>
                  Nie obiecujemy 100% automatyzacji. Zakładamy, że system
                  przejmuje 70-80% powtarzalnych kroków, a pozostałe 20-30%
                  zostaje na zatwierdzanie wyjątków przez człowieka.
                </p>
              </article>
              <article className={narzedziaStyles.wzorKarta}>
                <h3>3. Uczciwy próg opłacalności</h3>
                <p>
                  {PROG_CENOWY_ZASADA} Jeśli z Twoich liczb wychodzi mała skala,
                  kalkulator mówi to wprost zamiast namawiać na wdrożenie.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="kalkulator-faq-h2">
          <div className="lm-container">
            <h2 id="kalkulator-faq-h2" className={styles.h2}>
              Najczęstsze pytania o wyliczenia
            </h2>
            <div className={pages.faq}>
              {FAQ.map((item) => (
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
              <Link href="/narzedzia/ocena" className="lm-link">
                Sprawdź ocenę procesu bez maila
              </Link>
              {" · "}
              <Link href="/demo" className="lm-link">
                Zobacz klikalne demo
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
