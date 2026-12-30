import type { Metadata } from "next";
import { CloudCog, Server } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { FormCta } from "@/components/pages/FormCta";
import { JsonLd } from "@/components/pages/JsonLd";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import naStronie from "./jak-pracujemy.module.css";
import { SITE_URL } from "@/content/site";
import { DATA_JAK_PRACUJEMY, JAK_PRACUJEMY as T, SCIEZKA_JAK_PRACUJEMY } from "@/content/jak-pracujemy";
import { DATA_ZMIANY_TEKSTOW } from "@/lib/strony-indeksowane";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import { generateArticleSchema, generateBreadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: T.metaTitle,
  description: T.metaDescription,
  path: SCIEZKA_JAK_PRACUJEMY,
});

export default function JakPracujemyPage() {
  const article = generateArticleSchema({
    headline: bezTwardychSpacji(T.h1),
    description: T.metaDescription,
    url: T.url,
    datePublished: DATA_JAK_PRACUJEMY,
    dateModified: DATA_ZMIANY_TEKSTOW,
  });
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: T.okruszek, url: T.url },
  ]);

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
      <SiteHeader />
      <main className={pages.main}>
        <div className={pages.glowa}>
          <section className={`lm-container ${styles.gora}`}>
            <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: T.okruszek }]} />
            <div className={naStronie.goraUklad}>
              <div>
                {/* „model AI” w jednym wierszu tylko tutaj: linki na głównej i /faq porównują tekst z H1 co do znaku. */}
                <h1 className={styles.h1}>{T.h1.replace("model AI", "model\u00a0AI")}</h1>
                <p className={styles.lead}>{T.lead}</p>
              </div>
              <nav className={`${naStronie.skrot} ${pages.jasna}`} aria-labelledby="w-skrocie">
                <p id="w-skrocie" className={styles.etykieta}>
                  {T.skrot.naglowek}
                </p>
                <ul role="list">
                  {T.skrot.punkty.map((p) => (
                    <li key={p.id}>
                      <a href={`#${p.id}`}>{p.haslo}</a>
                      <span>{p.tekst}</span>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>
        </div>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="czas">
          <div className="lm-container">
            <h2 id="czas" className={styles.h2}>
              {T.czas.h2}
            </h2>
            <p className={naStronie.akapit}>{T.czas.wstep}</p>
            <ol className={naStronie.os} role="list">
              {T.czas.os.map((punkt) => (
                <li key={punkt.dzien}>
                  <strong>{punkt.dzien}</strong>
                  <span>{punkt.tekst}</span>
                </li>
              ))}
            </ol>
            <div className={naStronie.dwieKolumny}>
              {T.czas.akapity.map((akapit) => (
                <p key={akapit} className={naStronie.akapit}>
                  {akapit}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="model-ai">
          <div className="lm-container">
            <h2 id="model-ai" className={styles.h2}>
              {T.modelAi.h2}
            </h2>
            <ol className={`${naStronie.siatka} ${naStronie.trzy}`} role="list">
              {T.modelAi.kroki.map((krok, i) => (
                <li key={krok.tytul} className={naStronie.karta}>
                  <span className="lm-ikona-kafla" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className={styles.h3}>{krok.tytul}</h3>
                  <p>{krok.tekst}</p>
                </li>
              ))}
            </ol>
            <p className={`${naStronie.akapit} ${naStronie.podSiatka}`}>{T.modelAi.akapit}</p>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="dane">
          <div className="lm-container">
            <h2 id="dane" className={styles.h2}>
              {T.dane.h2}
            </h2>
            <ul className={`${naStronie.siatka} ${naStronie.dwie}`} role="list">
              {T.dane.miejsca.map((miejsce, i) => {
                const Ikona = i === 0 ? Server : CloudCog;
                return (
                  <li key={miejsce.etykieta} className={`${naStronie.karta} ${naStronie.kartaNaBialym}`}>
                    <span className="lm-ikona-kafla" aria-hidden="true">
                      <Ikona size={26} strokeWidth={1.75} />
                    </span>
                    <p className={naStronie.nadtytul}>{miejsce.etykieta}</p>
                    <h3 className={styles.h3}>{miejsce.tytul}</h3>
                    <p>{miejsce.tekst}</p>
                  </li>
                );
              })}
            </ul>
            <h3 className={`${styles.h3} ${naStronie.podSiatka}`}>{T.dane.zasadyNaglowek}</h3>
            <dl className={naStronie.zasady}>
              {T.dane.zasady.map((zasada) => (
                <div key={zasada.tytul}>
                  <dt>{zasada.tytul}</dt>
                  <dd>{zasada.tekst}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="programy">
          <div className="lm-container">
            <h2 id="programy" className={styles.h2}>
              {T.programy.h2}
            </h2>
            <p className={naStronie.akapit}>{T.programy.wstep}</p>
            <ul className={`${naStronie.siatka} ${naStronie.cztery}`} role="list">
              {T.programy.karty.map((karta) => (
                <li key={karta.nazwa} className={naStronie.karta}>
                  <h3 className={styles.h3}>{karta.nazwa}</h3>
                  {karta.rodzaj ? <p className={naStronie.rodzaj}>{karta.rodzaj}</p> : null}
                  <p>{karta.tekst}</p>
                  <p className={karta.dziala ? naStronie.stan : `${naStronie.stan} ${naStronie.stanCzeka}`}>{karta.stan}</p>
                </li>
              ))}
            </ul>
            <p className={`${naStronie.akapit} ${naStronie.podSiatka}`}>{T.programy.akapit}</p>
            <FormCta />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
