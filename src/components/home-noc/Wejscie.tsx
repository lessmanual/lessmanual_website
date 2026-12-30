import { preload } from "react-dom";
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

// Pierwszy ekran: zdjęcie Bartka na całą wysokość i jasny stopień z tytułem. Zdjęcie jest elementem LCP.
export function Wejscie() {
  const { hero } = HOME_V4;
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
