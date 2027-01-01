import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowRight } from "@/components/site/Icons";
import { Breadcrumbs } from "@/components/pages/Breadcrumbs";
import { JsonLd } from "@/components/pages/JsonLd";
import { FilmNaMiejscu } from "@/components/pages/FilmNaMiejscu";
import { PrzyciskRozmowy } from "@/components/pages/PrzyciskRozmowy";
import pages from "@/components/pages/pages.module.css";
import styles from "@/components/pages/systemy.module.css";
import { HOME_V4, type DzialId, type KartaFilm } from "@/content/home-v4";
import { FINAL_CTA, SITE_URL } from "@/content/site";
import { PANEL_FIRMY, SYSTEMS_INDEX, SYSTEMY_DZIALOW, SYSTEM_PAGES } from "@/content/systemy";
import { DZIALY_FALA2 } from "@/content/fala2/dzialy-i-moduly";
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
  /** Film panelu i dział do odtwarzacza na miejscu; null dla Panelu firmy. */
  film: KartaFilm | null;
  dzialId: DzialId | null;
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
    film: HOME_V4.dzialy.lista[system.dzial].karty[0],
    dzialId: system.dzial,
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
    film: null,
    dzialId: null,
  },
];

const PANEL_KLUCZ = "panel-firmy";
function znajdzPanel(): KartaIndeksu {
  const panel = KARTY.find((karta) => karta.klucz === PANEL_KLUCZ);
  if (!panel) throw new Error("Brak Panelu firmy w KARTY");
  return panel;
}
const PANEL = znajdzPanel();
const DZIALY_INDEKSU = KARTY.filter((karta) => karta.klucz !== PANEL_KLUCZ);
// Jedna plakietka „Działa u klientów, dane przykładowe” nad działami, które tak działają; Recepcja i Operacje (oddane,
// ale klient jeszcze na nich nie pracuje) i inne wyjątki mają własną plakietkę przy swoim wierszu (QA 10.12 runda 2, N8).
const DZIALAJACE = DZIALY_INDEKSU.filter((karta) => karta.plakietka === HOME_V4.dzialy.plakietkaPokazu);
const PRZYKLADY = DZIALY_INDEKSU.filter((karta) => karta.plakietka !== HOME_V4.dzialy.plakietkaPokazu);

function KartaDzialu({ karta }: { karta: KartaIndeksu }) {
  return (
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
      {karta.podstronaHref ? (
        <div className={styles.akcje}>
          <Link href={karta.podstronaHref} className="lm-btn lm-btn--secondary" data-qa="opis-systemu">
            {HOME_V4.dzialy.panel.opisSystemu}
            <ArrowRight className="lm-btn__arrow" />
          </Link>
          {karta.panelHref ? (
            <a href={karta.panelHref} className="lm-link" data-qa="panel-systemu">
              {OBEJRZYJ_FILM}
            </a>
          ) : null}
        </div>
      ) : karta.film && karta.dzialId ? (
        // Recepcja i Operacje nie mają podstrony: film otwiera się na miejscu zamiast odsyłać na główną.
        <FilmNaMiejscu karta={karta.film} dzial={karta.dzialId} etykieta={OBEJRZYJ_FILM} />
      ) : null}
    </article>
  );
}

function WierszDzialu({ karta, zPlakietka = false }: { karta: KartaIndeksu; zPlakietka?: boolean }) {
  return (
    <section
      className={styles.dzial}
      aria-labelledby={`dzial-${karta.klucz}`}
      data-qa="systemy-dzial"
      data-dzial={karta.klucz}
    >
      <header>
        <h2 id={`dzial-${karta.klucz}`} className={styles.h2}>
          {karta.dzial}
        </h2>
        {zPlakietka ? <p className={styles.plakietka}>{karta.plakietka}</p> : null}
      </header>
      <KartaDzialu karta={karta} />
    </section>
  );
}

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
      <main className={pages.main}>
        <div className={pages.glowa}>
          <div className={`lm-container ${styles.glowaSrodek}`}>
            <Breadcrumbs items={[{ label: "Strona główna", href: "/" }, { label: "Systemy" }]} />
            <h1 className={styles.h1}>{SYSTEMS_INDEX.h1}</h1>
            <p className={styles.lead}>{SYSTEMS_INDEX.intro}</p>
            <p className={styles.potwierdzenie}>{HOME_V4.dzialy.potwierdzenie}</p>
          </div>
        </div>

        <section className={styles.sekcja} aria-labelledby="lista-systemow">
          <div className="lm-container">
            <h2 id="lista-systemow" className={styles.tylkoCzytnik}>
              Systemy według działów
            </h2>
            <p className={`${styles.plakietka} ${styles.grupaPlakietka}`} data-qa="plakietka-grupy">
              {HOME_V4.dzialy.plakietkaPokazu}
            </p>
            <div className={styles.dzialy}>
              {DZIALAJACE.map((karta) => (
                <WierszDzialu key={karta.klucz} karta={karta} />
              ))}
              {PRZYKLADY.map((karta) => (
                <WierszDzialu key={karta.klucz} karta={karta} zPlakietka />
              ))}
            </div>
            <section
              className={styles.dlaCalejFirmy}
              aria-labelledby={`dzial-${PANEL.klucz}`}
              data-qa="systemy-dzial"
              data-dzial={PANEL.klucz}
            >
              <header>
                <h2 id={`dzial-${PANEL.klucz}`} className={styles.h2}>
                  {SYSTEMS_INDEX.dlaCalejFirmy}
                </h2>
                <p className={styles.plakietka}>{PANEL.plakietka}</p>
              </header>
              <KartaDzialu karta={PANEL} />
            </section>
          </div>
        </section>

        <section className={styles.sekcja} aria-labelledby="katalog-dzialow-fala2">
          <div className="lm-container">
            <h2 id="katalog-dzialow-fala2" className={styles.h2}>
              Działy, wdrożenia i narzędzia
            </h2>
            <ul className={styles.inne}>
              {DZIALY_FALA2.map((dzial) => (
                <li key={dzial.slug}>
                  <Link href={dzial.path} className={styles.inneLink}>
                    Dział: {dzial.nazwa}
                    <ArrowRight />
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/wdrozenia" className={styles.inneLink}>
                  Wdrożenia i liczby z produkcji
                  <ArrowRight />
                </Link>
              </li>
              <li>
                <Link href="/porownanie" className={styles.inneLink}>
                  Uczciwe porównania rozwiązań
                  <ArrowRight />
                </Link>
              </li>
              <li>
                <Link href="/ile-kosztuje-system-ai" className={styles.inneLink}>
                  Ile kosztuje system AI
                  <ArrowRight />
                </Link>
              </li>
              <li>
                <Link href="/narzedzia/kalkulator-zwrotu" className={styles.inneLink}>
                  Kalkulator zwrotu
                  <ArrowRight />
                </Link>
              </li>
              <li>
                <Link href="/demo" className={styles.inneLink}>
                  Klikalne demo systemów
                  <ArrowRight />
                </Link>
              </li>
              <li>
                <Link href="/ai-os-jak-pracujemy-codziennie" className={styles.inneLink}>
                  Jak działa nasz AI-OS codziennie
                  <ArrowRight />
                </Link>
              </li>
            </ul>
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
