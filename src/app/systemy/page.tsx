import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight } from "@/components/site/Icons";
import { BiezacaStrona } from "@/components/pages/BiezacaStrona";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import { PrzyciskRozmowy } from "@/components/pages/PrzyciskRozmowy";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import { HOME_V4 } from "@/content/home-v4";
import { FINAL_CTA, SITE_URL } from "@/content/site";
import { PANEL_FIRMY, SYSTEMS_INDEX, SYSTEMY_DZIALOW, SYSTEM_PAGES } from "@/content/systemy";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { generateBreadcrumbSchema, generateItemListSchema } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: SYSTEMS_INDEX.metaTitle,
  description: SYSTEMS_INDEX.metaDescription,
  path: "/systemy",
});

type KartaIndeksu = {
  klucz: string;
  /** Nazwa działu (jedno słowo) albo „Panel firmy”. */
  dzial: string;
  tytul: string;
  stan: string | null;
  plakietka: string;
  problem: string;
  rozwiazanie: string;
  efekt: string;
  podstronaHref: string | null;
  /** Link do panelu na stronie głównej; Panel firmy go nie ma. */
  panelHref: string | null;
};

const [PRZED, SYSTEM, EFEKT] = HOME_V4.dzialy.etykiety;
const OBEJRZYJ_FILM = HOME_V4.dzialy.instrukcja.kroki[1];

// Wszystkie systemy ze strony głównej według działów (QA 10.12, wada 2), a pod nimi Panel firmy, który nie ma pokoju.
const KARTY: readonly KartaIndeksu[] = [
  ...SYSTEMY_DZIALOW.map((system) => ({
    klucz: system.dzial,
    dzial: system.nazwa,
    tytul: system.tytul,
    stan: system.stan,
    plakietka: system.plakietka,
    problem: system.problem,
    rozwiazanie: system.rozwiazanie,
    efekt: system.efekt,
    podstronaHref: system.podstronaHref,
    panelHref: system.panelHref,
  })),
  {
    klucz: "panel-firmy",
    dzial: "Panel firmy",
    tytul: PANEL_FIRMY.tytul,
    stan: null,
    plakietka: PANEL_FIRMY.plakietka,
    problem: PANEL_FIRMY.problem,
    rozwiazanie: PANEL_FIRMY.rozwiazanie,
    efekt: PANEL_FIRMY.efekt,
    podstronaHref: PANEL_FIRMY.podstronaHref,
    panelHref: null,
  },
];

export default function SystemyPage() {
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Strona główna", url: SITE_URL },
    { name: "Systemy", url: SYSTEMS_INDEX.url },
  ]);
  const itemList = generateItemListSchema(
    SYSTEM_PAGES.map((page) => ({
      name: page.h1,
      url: page.url,
      description: page.metaDescription,
    })),
  );

  return (
    <>
      <JsonLd data={breadcrumb} />
      <JsonLd data={itemList} />
      <SiteHeader />
      <BiezacaStrona />
      <main className={pages.main}>
        <div className={`lm-container ${styles.glowaSrodek}`}>
          <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: "Systemy" }]} />
          <h1 className={styles.h1}>{SYSTEMS_INDEX.h1}</h1>
          <p className={styles.lead}>{SYSTEMS_INDEX.intro}</p>
          <p className={styles.potwierdzenie}>{HOME_V4.dzialy.potwierdzenie}</p>
        </div>

        <section className={styles.sekcja} aria-labelledby="lista-systemow">
          <div className="lm-container">
            <h2 id="lista-systemow" className={styles.tylkoCzytnik}>
              Systemy według działów
            </h2>
            <div className={styles.dzialy}>
              {KARTY.map((karta) => (
                <section
                  key={karta.klucz}
                  className={styles.dzial}
                  aria-labelledby={`dzial-${karta.klucz}`}
                  data-qa="systemy-dzial"
                  data-dzial={karta.klucz}
                >
                  <header>
                    <h2 id={`dzial-${karta.klucz}`} className={styles.h2}>
                      {karta.dzial}
                    </h2>
                    <p className={styles.plakietka}>{karta.plakietka}</p>
                  </header>
                  <article className={styles.karta}>
                    <div>
                      <h3 className={styles.h3}>{karta.tytul}</h3>
                      {karta.stan ? <p className={styles.stan}>{karta.stan}</p> : null}
                    </div>
                    <dl className={styles.trzy}>
                      <div>
                        <dt>{PRZED}</dt>
                        <dd>{karta.problem}</dd>
                      </div>
                      <div>
                        <dt>{SYSTEM}</dt>
                        <dd>{karta.rozwiazanie}</dd>
                      </div>
                      <div>
                        <dt>{EFEKT}</dt>
                        <dd className={styles.efektDd}>{karta.efekt}</dd>
                      </div>
                    </dl>
                    <div className={styles.akcje}>
                      {karta.podstronaHref ? (
                        <Link href={karta.podstronaHref} className="lm-btn lm-btn--secondary" data-qa="opis-systemu">
                          {HOME_V4.dzialy.panel.opisSystemu}
                          <ArrowRight className="lm-btn__arrow" />
                        </Link>
                      ) : null}
                      {karta.panelHref ? (
                        <a
                          href={karta.panelHref}
                          className={karta.podstronaHref ? "lm-link" : "lm-btn lm-btn--secondary"}
                          data-qa="panel-systemu"
                        >
                          {OBEJRZYJ_FILM}
                          {karta.podstronaHref ? null : <ArrowRight className="lm-btn__arrow" />}
                        </a>
                      ) : null}
                    </div>
                  </article>
                </section>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.sekcja} ${styles.sekcjaBiala}`} aria-labelledby="rozmowa">
          <div className="lm-container">
            <h2 id="rozmowa" className={styles.h2}>
              {twardeSpacje(FINAL_CTA.title)}
            </h2>
            <p className={styles.lead}>{twardeSpacje(FINAL_CTA.body)}</p>
            <div className={styles.goraCta}>
              <PrzyciskRozmowy />
            </div>
            <p className={styles.pokaz}>{twardeSpacje(FINAL_CTA.note)}</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
