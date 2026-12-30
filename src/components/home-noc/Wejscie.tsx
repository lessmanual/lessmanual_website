import Link from "next/link";
import { preload } from "react-dom";
import { Logo } from "@/components/site/Logo";
import { SiteHeaderLinki } from "@/components/site/SiteHeaderLinki";
import { SiteHeaderMenu } from "@/components/site/SiteHeaderMenu";
import { FILM_HERO, HOME_V4 } from "@/content/home-v4";
import { LINKS } from "@/content/site";
import { NAPISY_NOC } from "@/content/strona-noc";
import { FilmWOknie } from "./FilmWOknie";
import styles from "./strona.module.css";

const PORTRET = {
  src: "/strona/bartek-1280.webp",
  srcSet: "/bartek-2026-12.webp 960w, /strona/bartek-1280.webp 1280w",
  // 80vw, choć zdjęcie ma ok. 104vw: telefon 3x dostaje plik 960 px (dwa razy lżejszy), a różnicy nie widać.
  sizes: "(max-width: 760px) 80vw, 95vh",
};

// Nagłówek leży na zdjęciu, bez własnego tła. Podstrony mają dalej wspólny SiteHeader.
export function Naglowek() {
  const { nav } = HOME_V4;
  return (
    <header className={styles.gora} data-qa="naglowek">
      <Link href="/" className={styles.logo} aria-label="LessManual.ai, strona główna">
        <Logo height={30} variant="dark" />
      </Link>
      <nav className={styles.linki} aria-label="Główna nawigacja">
        <SiteHeaderLinki className={styles.link} />
      </nav>
      <a href={LINKS.form} className={styles.goraCta} data-qa="naglowek-umow">
        {nav.przycisk}
      </a>
      <div className={styles.mobilne}>
        <SiteHeaderMenu
          burger={
            <summary aria-label="Menu" data-qa="menu">
              <span />
              <span />
            </summary>
          }
        >
          <nav aria-label="Menu na telefonie" data-qa="menu-lista">
            <SiteHeaderLinki className={styles.linkMenu} />
          </nav>
        </SiteHeaderMenu>
      </div>
    </header>
  );
}

// Pierwszy ekran: zdjęcie Bartka na całą wysokość i jasny stopień z tytułem. Zdjęcie jest elementem LCP.
export function Wejscie() {
  const { hero } = HOME_V4;
  for (const kroj of ["bigshoulders-700", "outfit-400"]) {
    preload(`/kroje/${kroj}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  preload(PORTRET.src, { as: "image", fetchPriority: "high", imageSrcSet: PORTRET.srcSet, imageSizes: PORTRET.sizes });
  return (
    <section className={styles.wejscie} aria-labelledby="hero-title" data-qa="hero">
      {/* eslint-disable-next-line @next/next/no-img-element -- lekki webp z własnym srcset, bez /_next/image (limit Vercela) */}
      <img {...PORTRET} className={styles.portret} alt={hero.plakatFilmu.alt} width={1280} height={1600} fetchPriority="high" />
      <div className={styles.stopien}>
        <h1 id="hero-title">{hero.h1}</h1>
        <p className={styles.lead}>{hero.podtytul}</p>
        <div className={styles.akcje}>
          <a href={LINKS.form} className={styles.btn} data-qa="hero-umow">
            {hero.przyciskGlowny}
          </a>
          {FILM_HERO ? (
            <FilmWOknie
              pomiar="hero"
              film="hero"
              tytul={NAPISY_NOC.tytulFilmuHero}
              src={FILM_HERO.szeroki.src}
              srcPionowy={FILM_HERO.pionowy.src}
              napisy={FILM_HERO.napisy}
              className={styles.cichy}
              qa="hero-odtworz"
            >
              {hero.zachetaFilmu}
            </FilmWOknie>
          ) : null}
        </div>
      </div>
    </section>
  );
}
