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
  DZIALY_FALA2,
  FALA2_ETYKIETY_UI as UI,
  getModulyDzialu,
  type DzialFala2,
  type EtykietaPrawdy,
} from "@/content/fala2/dzialy-i-moduly";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import {
  generateBreadcrumbSchema,
  generateFaqPageSchema,
  generateItemListSchema,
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

export function WidokDzialu({ dzial }: { dzial: DzialFala2 }) {
  const moduly = getModulyDzialu(dzial.slug);
  const inneDzialy = DZIALY_FALA2.filter((item) => item.slug !== dzial.slug);

  const serviceSchema = generateServiceSchema({
    name: bezTwardychSpacji(dzial.h1),
    description: dzial.metaDescription,
    url: dzial.url,
  });
  const faqSchema = generateFaqPageSchema(
    dzial.faq.map((item) => ({
      q: bezTwardychSpacji(item.q),
      a: bezTwardychSpacji(item.a),
    })),
  );
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Systemy", url: `${SITE_URL}/systemy` },
    { name: dzial.nazwa, url: dzial.url },
  ]);
  const itemListSchema = generateItemListSchema(
    moduly.map((modul) => ({
      name: bezTwardychSpacji(modul.h1),
      url: modul.url,
      description: modul.metaDescription,
    })),
  );

  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={itemListSchema} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs
              items={[
                { label: "Strona główna", href: "/" },
                { label: "Systemy", href: "/systemy" },
                { label: dzial.nazwa },
              ]}
            />
            <div className={styles.goraUklad}>
              <div className={styles.goraTekst}>
                <div className={styles.etykietaWiersz}>
                  <span className={klasaEtykiety(dzial.etykietaPrawdy)}>{dzial.etykietaPrawdy}</span>
                  <p className={styles.etykietaDopisek}>{dzial.etykietaDopisek}</p>
                </div>
                <h1 className={styles.h1}>{dzial.h1}</h1>
                <p className={styles.pierwsze50}>{dzial.pierwsze50Slow}</p>
                <div className={styles.goraCta}>
                  <a href={dzial.ctaHref} className="lm-btn lm-btn--primary">
                    {dzial.ctaTekst}
                    <ArrowRight className="lm-btn__arrow" />
                  </a>
                  <Link href="/ile-kosztuje-system-ai" className={styles.goraLink}>
                    Ile kosztuje system AI?
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              <aside className={styles.kartaGora} aria-label="Najważniejsze liczby i zakres działu">
                {dzial.dowody.length > 0 ? (
                  <>
                    <p className={styles.kartaGoraNadtytul}>{UI.dowody}</p>
                    <ul className={styles.kartaGoraLista}>
                      {dzial.dowody.map((dowod) => (
                        <li key={dowod.liczba}>
                          <strong>{dowod.liczba}</strong>
                          {dowod.opis} ({dowod.okres})
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    <p className={styles.kartaGoraNadtytul}>{dzial.etykietaPrawdy}</p>
                    <p className={styles.kartaGoraTresc}>{dzial.uczciwaUwaga}</p>
                  </>
                )}
              </aside>
            </div>
          </section>
        </div>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="przed-po">
          <div className="lm-container">
            <h2 id="przed-po" className={styles.h2}>
              Jak zmienia się praca w dziale {dzial.nazwa}
            </h2>
            <div className={styles.przedPoSiatka}>
              <article className={`${styles.przedPoKarta} ${styles.przedPoKartaNaBialym}`}>
                <h3 className={styles.przedPoNaglowek}>{UI.przed}</h3>
                <ul className={styles.listaPunktow}>
                  {dzial.przedPo.przed.map((punkt) => (
                    <li key={punkt}>{punkt}</li>
                  ))}
                </ul>
              </article>
              <article className={`${styles.przedPoKarta} ${styles.przedPoKartaNaBialym} ${styles.przedPoKartaPo}`}>
                <h3 className={styles.przedPoNaglowek}>{UI.po}</h3>
                <ul className={styles.listaPunktow}>
                  {dzial.przedPo.po.map((punkt) => (
                    <li key={punkt}>{punkt}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="moduly-dzialu">
          <div className="lm-container">
            <h2 id="moduly-dzialu" className={styles.h2}>
              {UI.modulyDzialu}
            </h2>
            <ul className={styles.siatka2}>
              {moduly.map((modul) => (
                <li key={modul.slug} className={styles.karta}>
                  <div>
                    <span className={klasaEtykiety(modul.etykietaPrawdy)}>{modul.etykietaPrawdy}</span>
                  </div>
                  <h3 className={styles.h3}>{modul.nazwaKrotka}</h3>
                  <p className={styles.kartaOpis}>{modul.krotkiOpis}</p>
                  <Link href={modul.path} className={styles.kartaLink}>
                    {UI.przejdzDoModulu}
                    <ArrowRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {dzial.dowody.length > 0 ? (
          <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="dowody-dzialu">
            <div className="lm-container">
              <h2 id="dowody-dzialu" className={styles.h2}>
                {UI.dowody}
              </h2>
              <ul className={styles.siatka3}>
                {dzial.dowody.map((dowod) => (
                  <li key={`${dowod.liczba}-${dowod.okres}`} className={`${styles.karta} ${styles.kartaNaBialym}`}>
                    <p className={styles.dowodLiczba}>{dowod.liczba}</p>
                    <p className={styles.kartaOpis}>{dowod.opis}</p>
                    <p className={styles.dowodMeta}>
                      {dowod.branza} · {dowod.okres}
                    </p>
                  </li>
                ))}
              </ul>
              <div className={`${styles.granicaBox} ${styles.granicaBoxNaBialym}`}>
                <p className={styles.granicaTytul}>{UI.uczciwaGranica}</p>
                <p className={styles.granicaTekst}>{dzial.uczciwaUwaga}</p>
              </div>
            </div>
          </section>
        ) : null}

        {dzial.powiazaneWdrozenia.length > 0 ? (
          <section className={styles.sekcja} aria-labelledby="powiazane">
            <div className="lm-container">
              <h2 id="powiazane" className={styles.h2}>
                {UI.powiazane}
              </h2>
              <ul className={styles.siatka2}>
                {dzial.powiazaneWdrozenia.map((link) => (
                  <li key={link.href} className={styles.karta}>
                    {link.etykieta ? <p className={styles.nadtytul}>{link.etykieta}</p> : null}
                    <h3 className={styles.h3}>{link.tytul}</h3>
                    <p className={styles.kartaOpis}>{link.opis}</p>
                    <Link href={link.href} className={styles.kartaLink}>
                      Przeczytaj materiał
                      <ArrowRight size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="faq-dzialu">
          <div className="lm-container">
            <h2 id="faq-dzialu" className={styles.h2}>
              {UI.faq}
            </h2>
            <div className={pages.faq}>
              {dzial.faq.map((item) => (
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

        <section className={`${styles.sekcja} ${styles.sekcjaCiemna}`} aria-labelledby="cta-dzialu">
          <div className="lm-container">
            <h2 id="cta-dzialu" className={styles.h2}>
              {UI.startTytul}
            </h2>
            <p className={styles.wstep}>{UI.kosztWskazowka}</p>
            <div className={styles.ctaBlok}>
              <a href={dzial.ctaHref} className="lm-btn lm-btn--primary">
                {dzial.ctaTekst}
                <ArrowRight className="lm-btn__arrow" />
              </a>
              <p className={styles.ctaUwaga}>{dzial.ctaUwaga}</p>
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="inne-dzialy">
          <div className="lm-container">
            <h2 id="inne-dzialy" className={styles.h2}>
              {UI.wszystkieDzialy}
            </h2>
            <ul className={styles.linkiDolne}>
              {inneDzialy.map((item) => (
                <li key={item.slug}>
                  <Link href={item.path} className={styles.linkKafel}>
                    {item.nazwa}
                    <ArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
            <p className={styles.powrot}>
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
