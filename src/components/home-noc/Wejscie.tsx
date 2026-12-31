import { preload } from "react-dom";
import { FILM_HERO, HOME_V4 } from "@/content/home-v4";
import { LINKS } from "@/content/site";
import { NAPISY_NOC } from "@/content/strona-noc";
import { FilmWOknie } from "./FilmWOknie";
import styles from "./strona.module.css";

const PORTRET = {
  src: "/strona/bartek-1280.webp",
  srcSet: "/strona/bartek-640.webp 640w, /bartek-2026-12.webp 960w, /strona/bartek-1280.webp 1280w",
  sizes: "(max-width: 760px) 212px, 54vw",
};

// Pierwszy ekran: jasny stopień z tytułem na pierwszym planie, zdjęcie Bartka za nim, do krawędzi ekranu.
export function Wejscie() {
  const { hero } = HOME_V4;
  preload(PORTRET.src, { as: "image", fetchPriority: "high", imageSrcSet: PORTRET.srcSet, imageSizes: PORTRET.sizes });
  return (
    <section className={styles.wejscie} aria-labelledby="hero-title" data-qa="hero">
      {/* eslint-disable-next-line @next/next/no-img-element -- lekki webp z własnym srcset, bez /_next/image (limit Vercela) */}
      <img {...PORTRET} className={styles.portret} alt={hero.plakatFilmu.alt} width={1280} height={1600} fetchPriority="high" />
      <div className={styles.stopien}>
        <p className={styles.nadtytul}>{hero.nadtytul}</p>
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
        <p className={styles.dowodHero} data-qa="hero-dowod">
          {hero.pasekDowodu}
        </p>
        {/* Przegląd CSO 30.12: darmowa rozmowa i obietnica efektu wracają na pierwszy ekran (były tylko w treści, bez widoku). */}
        <ul className={styles.obietnice} data-qa="hero-obietnice">
          <li>{hero.liniaPodPrzyciskiem}</li>
          <li>{hero.obietnicaEfektu}</li>
        </ul>
      </div>
    </section>
  );
}
