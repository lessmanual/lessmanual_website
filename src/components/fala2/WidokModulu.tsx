import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight, Plus } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "./fala2.module.css";
import { SITE_URL } from "@/content/site";
import {
  FALA2_ETYKIETY_UI as UI,
  getModulyDzialu,
  type EtykietaPrawdy,
  type ModulFala2,
} from "@/content/fala2/dzialy-i-moduly";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import {
  generateBreadcrumbSchema,
  generateFaqPageSchema,
  generateServiceSchema,
} from "@/lib/schema";

function klasaEtykiety(etykieta: EtykietaPrawdy): string {
  switch (etykieta) {
    case "Działa u klientów":
      return `${styles.etykieta} ${styles.etykietaKlienci}`;
    case "Pracuje u nas codziennie":
      return `${styles.etykieta} ${styles.etykietaCodziennie}`;
    case "Zbudujemy na Twoich danych":
      return `${styles.etykieta} ${styles.etykietaZbudujemy}`;
  }
}

export function WidokModulu({ modul }: { modul: ModulFala2 }) {
  const dzialPath = `/systemy/${modul.dzialSlug}`;
  const dzialUrl = `${SITE_URL}${dzialPath}`;
  const inneWDziale = getModulyDzialu(modul.dzialSlug).filter((item) => item.slug !== modul.slug);

  const serviceSchema = generateServiceSchema({
    name: bezTwardychSpacji(modul.h1),
    description: modul.metaDescription,
    url: modul.url,
  });
  const faqSchema = generateFaqPageSchema(
    modul.faq.map((item) => ({
      q: bezTwardychSpacji(item.q),
      a: bezTwardychSpacji(item.a),
    })),
  );
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Systemy", url: `${SITE_URL}/systemy` },
    { name: modul.dzialNazwa, url: dzialUrl },
    { name: bezTwardychSpacji(modul.nazwaKrotka), url: modul.url },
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
                { label: "Systemy", href: "/systemy" },
                { label: modul.dzialNazwa, href: dzialPath },
                { label: modul.nazwaKrotka },
              ]}
            />
            <div className={styles.goraUklad}>
              <div className={styles.goraTekst}>
                <div className={styles.etykietaWiersz}>
                  <span className={klasaEtykiety(modul.etykietaPrawdy)}>{modul.etykietaPrawdy}</span>
                  <p className={styles.etykietaDopisek}>{modul.etykietaDopisek}</p>
                </div>
                <h1 className={styles.h1}>{modul.h1}</h1>
                <p className={styles.pierwsze50}>{modul.pierwsze50Slow}</p>
                <div className={styles.goraCta}>
                  <a href={modul.ctaHref} className="lm-btn lm-btn--primary">
                    {modul.ctaTekst}
                    <ArrowRight className="lm-btn__arrow" />
                  </a>
                  <Link href="/ile-kosztuje-system-ai" className={styles.goraLink}>
                    Ile kosztuje system AI?
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              <aside className={styles.kartaGora} aria-label="Stan i najważniejsze fakty">
                {modul.dowody.length > 0 ? (
                  <>
                    <p className={styles.kartaGoraNadtytul}>{modul.etykietaPrawdy}</p>
                    <ul className={styles.kartaGoraLista}>
                      {modul.dowody.map((dowod) => (
                        <li key={`${dowod.liczba}-${dowod.okres}`}>
                          <strong>{dowod.liczba}</strong>
                          {dowod.opis} ({dowod.okres})
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    <p className={styles.kartaGoraNadtytul}>{modul.etykietaPrawdy}</p>
                    <p className={styles.kartaGoraTresc}>
                      Każdą integrację budujemy pod konkretny układ danych, kartotek i reguł Twojej firmy. Bez udawania cudzych liczb z produkcji.
                    </p>
                  </>
                )}
              </aside>
            </div>
          </section>
        </div>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="jak-dziala">
          <div className="lm-container">
            <div className={styles.dwieKolumny}>
              <div>
                <h2 id="problem" className={styles.h2}>
                  {UI.problem}
                </h2>
                <p className={styles.akapit}>{modul.problem}</p>
              </div>
              <div>
                <h2 id="jak-dziala" className={styles.h2}>
                  {UI.jakDziala}
                </h2>
                <ol className={styles.kroki}>
                  {modul.jakDziala.map((krok) => (
                    <li key={krok}>{krok}</li>
                  ))}
                </ol>
                {modul.poKrokach ? <p className={styles.poKrokach}>{modul.poKrokach}</p> : null}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="integracje-ograniczenia">
          <div className="lm-container">
            <h2 id="integracje-ograniczenia" className={styles.h2}>
              Integracje, ograniczenia i granice systemu
            </h2>
            <div className={styles.przedPoSiatka}>
              <article className={styles.karta}>
                <h3 className={styles.h3}>{UI.integracje}</h3>
                <ul className={styles.listaPunktow}>
                  {modul.integracje.map((punkt) => (
                    <li key={punkt}>{punkt}</li>
                  ))}
                </ul>
              </article>
              <article className={styles.karta}>
                <h3 className={styles.h3}>{UI.ograniczenia}</h3>
                <ul className={styles.listaPunktow}>
                  {modul.ograniczenia.map((punkt) => (
                    <li key={punkt}>{punkt}</li>
                  ))}
                </ul>
              </article>
            </div>

            <div className={styles.granicaBox}>
              <h3 className={styles.granicaTytul}>{UI.czegoNieZrobi}</h3>
              <ul className={styles.listaPunktow}>
                {modul.czegoNieZrobi.map((punkt) => (
                  <li key={punkt}>{punkt}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {modul.dowody.length > 0 ? (
          <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="dowody-modulu">
            <div className="lm-container">
              <h2 id="dowody-modulu" className={styles.h2}>
                {UI.dowody}
              </h2>
              <ul className={styles.siatka3}>
                {modul.dowody.map((dowod) => (
                  <li key={`${dowod.liczba}-${dowod.branza}`} className={`${styles.karta} ${styles.kartaNaBialym}`}>
                    <p className={styles.dowodLiczba}>{dowod.liczba}</p>
                    <p className={styles.kartaOpis}>{dowod.opis}</p>
                    <p className={styles.dowodMeta}>
                      {dowod.branza} · {dowod.okres}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {modul.caseStudy ? (
          <section className={styles.sekcja} aria-labelledby="case-study">
            <div className="lm-container">
              <h2 id="case-study" className={styles.h2}>
                Zobacz w praktyce
              </h2>
              <article className={styles.karta}>
                {modul.caseStudy.etykieta ? <p className={styles.nadtytul}>{modul.caseStudy.etykieta}</p> : null}
                <h3 className={styles.h3}>{modul.caseStudy.tytul}</h3>
                <p className={styles.kartaOpis}>{modul.caseStudy.opis}</p>
                <Link href={modul.caseStudy.href} className={styles.kartaLink}>
                  Przejdź do materiału
                  <ArrowRight size={16} />
                </Link>
              </article>
            </div>
          </section>
        ) : null}

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="faq-modulu">
          <div className="lm-container">
            <h2 id="faq-modulu" className={styles.h2}>
              {UI.faq}
            </h2>
            <div className={pages.faq}>
              {modul.faq.map((item) => (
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

        <section className={`${styles.sekcja} ${styles.sekcjaCiemna}`} aria-labelledby="cta-modulu">
          <div className="lm-container">
            <h2 id="cta-modulu" className={styles.h2}>
              {UI.startTytul}
            </h2>
            <p className={styles.wstep}>{UI.kosztWskazowka}</p>
            <div className={styles.ctaBlok}>
              <a href={modul.ctaHref} className="lm-btn lm-btn--primary">
                {modul.ctaTekst}
                <ArrowRight className="lm-btn__arrow" />
              </a>
              <p className={styles.ctaUwaga}>{modul.ctaUwaga}</p>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="inne-w-dziale">
          <div className="lm-container">
            {inneWDziale.length > 0 ? (
              <>
                <h2 id="inne-w-dziale" className={styles.h2}>
                  {UI.inneWDziale}: {modul.dzialNazwa}
                </h2>
                <ul className={styles.linkiDolne}>
                  {inneWDziale.map((item) => (
                    <li key={item.slug}>
                      <Link href={item.path} className={styles.linkKafel}>
                        {item.nazwaKrotka}
                        <ArrowRight />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <h2 id="inne-w-dziale" className={styles.h2}>
                Wróć do działu {modul.dzialNazwa}
              </h2>
            )}
            <p className={styles.powrot}>
              <Link href={dzialPath} className="lm-link">
                {UI.wrocDoDzialu} {modul.dzialNazwa}
              </Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
