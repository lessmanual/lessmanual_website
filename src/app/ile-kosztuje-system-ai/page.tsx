import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, Plus } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/fala2/fala2.module.css";
import { SITE_URL } from "@/content/site";
import {
  FALA2_ETYKIETY_UI as UI,
  STRONA_KOSZTOWA_FALA2 as T,
} from "@/content/fala2/dzialy-i-moduly";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import {
  generateBreadcrumbSchema,
  generateFaqPageSchema,
  generateServiceSchema,
} from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: T.path,
});

export default function IleKosztujeSystemAiPage() {
  const serviceSchema = generateServiceSchema({
    name: bezTwardychSpacji(T.h1),
    description: T.metaDescription,
    url: T.url,
  });
  const faqSchema = generateFaqPageSchema(
    T.faq.map((item) => ({
      q: bezTwardychSpacji(item.q),
      a: bezTwardychSpacji(item.a),
    })),
  );
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Ile kosztuje system AI", url: T.url },
  ]);

  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: "Ile kosztuje system AI" },
              ]}
            />
            <div className={styles.goraUklad}>
              <div className={styles.goraTekst}>
                <div className={styles.etykietaWiersz}>
                  <span className={`${styles.etykieta} ${styles.etykietaKlienci}`}>{T.etykietaPrawdy}</span>
                  <p className={styles.etykietaDopisek}>{T.etykietaDopisek}</p>
                </div>
                <h1 className={styles.h1}>{T.h1}</h1>
                <p className={styles.pierwsze50}>{T.pierwsze50Slow}</p>
                <div className={styles.goraCta}>
                  <a href={T.ctaHref} className="lm-btn lm-btn--primary">
                    {T.ctaTekst}
                    <ArrowRight className="lm-btn__arrow" />
                  </a>
                  <Link href="/narzedzia/kalkulator-zwrotu" className={styles.goraLink}>
                    Policz zwrot w kalkulatorze
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              <aside className={styles.kartaGora} aria-label="Punkt odniesienia dla wyceny">
                <p className={styles.kartaGoraNadtytul}>{UI.cenaWskaznik}</p>
                <p className={styles.kartaGoraTresc}>{T.zdanieKosztowe}</p>
                <ul className={styles.kartaGoraLista}>
                  <li>
                    <strong>35 / 35 / 30</strong>
                    Rozliczenie etapami: przy zamówieniu, po działającej demonstracji i po odbiorze.
                  </li>
                  <li>
                    <strong>Do 3 systemów</strong>
                    Jedna miesięczna opieka obejmuje do trzech działających systemów w firmie.
                  </li>
                </ul>
              </aside>
            </div>
          </section>
        </div>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="czynniki-ceny">
          <div className="lm-container">
            <h2 id="czynniki-ceny" className={styles.h2}>
              {UI.czynnikiTytul}
            </h2>
            <p className={styles.wstep}>{T.wyjasnienieKwoty}</p>
            <ul className={styles.siatka2}>
              {T.czynnikiCeny.map((czynnik) => (
                <li key={czynnik.tytul} className={`${styles.karta} ${styles.kartaNaBialym}`}>
                  <h3 className={styles.h3}>{czynnik.tytul}</h3>
                  <p className={styles.kartaOpis}>{czynnik.opis}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="rozliczenie">
          <div className="lm-container">
            <h2 id="rozliczenie" className={styles.h2}>
              {T.rozliczenie.tytul}
            </h2>
            <p className={styles.wstep}>{T.rozliczenie.wstep}</p>
            <ul className={styles.siatka3}>
              {T.rozliczenie.transze.map((transza) => (
                <li key={transza.moment} className={styles.karta}>
                  <p className={styles.procent}>{transza.procent}</p>
                  <h3 className={styles.h3}>{transza.moment}</h3>
                  <p className={styles.kartaOpis}>{transza.opis}</p>
                </li>
              ))}
            </ul>
            <div className={styles.granicaBox}>
              <p className={styles.granicaTytul}>Stała cena etapu przed startem</p>
              <p className={styles.granicaTekst}>{T.rozliczenie.uwaga}</p>
            </div>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="bezpieczny-start">
          <div className="lm-container">
            <h2 id="bezpieczny-start" className={styles.h2}>
              {T.bezpiecznyStart.tytul}
            </h2>
            <p className={styles.wstep}>{T.bezpiecznyStart.wstep}</p>
            <ul className={styles.siatka2}>
              {T.bezpiecznyStart.opcje.map((opcja) => (
                <li key={opcja.tytul} className={`${styles.karta} ${styles.kartaNaBialym}`}>
                  <p className={styles.nadtytul}>{opcja.czas}</p>
                  <h3 className={styles.h3}>{opcja.tytul}</h3>
                  <p className={styles.kartaOpis}>{opcja.opis}</p>
                  <p className={styles.kartaOpis}>{opcja.korzysc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="opieka">
          <div className="lm-container">
            <h2 id="opieka" className={styles.h2}>
              {T.opieka.tytul}
            </h2>
            <p className={styles.wstep}>{T.opieka.wstep}</p>
            <article className={styles.karta}>
              <ul className={styles.listaPunktow}>
                {T.opieka.zasady.map((zasada) => (
                  <li key={zasada}>{zasada}</li>
                ))}
              </ul>
            </article>
            <div className={styles.granicaBox}>
              <p className={styles.granicaTytul}>Koszty zewnętrznych modeli i chmury</p>
              <p className={styles.granicaTekst}>{T.opieka.uwagaModele}</p>
            </div>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="narzedzia">
          <div className="lm-container">
            <h2 id="narzedzia" className={styles.h2}>
              {UI.narzedziaTytul}
            </h2>
            <ul className={styles.siatka2}>
              {T.narzedzia.map((narzedzie) => (
                <li key={narzedzie.href} className={`${styles.karta} ${styles.kartaNaBialym}`}>
                  {narzedzie.etykieta ? <p className={styles.nadtytul}>{narzedzie.etykieta}</p> : null}
                  <h3 className={styles.h3}>{narzedzie.tytul}</h3>
                  <p className={styles.kartaOpis}>{narzedzie.opis}</p>
                  <Link href={narzedzie.href} className={styles.kartaLink}>
                    Otwórz narzędzie
                    <ArrowRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="faq-koszt">
          <div className="lm-container">
            <h2 id="faq-koszt" className={styles.h2}>
              {UI.faq}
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
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaCiemna}`} aria-labelledby="cta-koszt">
          <div className="lm-container">
            <h2 id="cta-koszt" className={styles.h2}>
              {UI.startTytul}
            </h2>
            <p className={styles.wstep}>{T.zdanieKosztowe}</p>
            <div className={styles.ctaBlok}>
              <a href={T.ctaHref} className="lm-btn lm-btn--primary">
                {T.ctaTekst}
                <ArrowRight className="lm-btn__arrow" />
              </a>
              <p className={styles.ctaUwaga}>{T.ctaUwaga}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
