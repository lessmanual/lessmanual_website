import Image from "next/image";
import { HOME_V4, LICZBY_HERO } from "@/content/home-v4";
import styles from "./DowodLiczby.module.css";

// Drugi ekran strony: niski pas z trzema liczbami (24+ firm, 31 wdrożeń, 5,0 w Google). Wcześniej liczby stały pod
// cytatem w hero; rozbicie hero na trzy sekcje (uwaga Bartka 09.12) daje im własne, spokojne miejsce.
// Pod liczbami jedno zdanie Marcina (uwaga Bartka 10.12): liczby mówią „ile”, a zdanie klienta mówi „co to dało”.
export function DowodLiczby() {
  const { opinia } = HOME_V4.hero;
  return (
    <section className={styles.pas} aria-label={HOME_V4.hero.paskLiczb} data-qa="dowod-liczby">
      <div className="lm-container">
        <ul className={styles.liczby} data-qa="hero-liczby">
          {LICZBY_HERO.map((l) => (
            <li key={l.podpis} className={styles.liczba}>
              <span className={styles.wartosc}>{l.wartosc}</span> <span className={styles.podpis}>{l.podpis}</span>
            </li>
          ))}
        </ul>
        <figure className={styles.opinia} data-qa="opinia-pod-liczbami">
          <blockquote className={styles.cytat}>
            <p>„{opinia.tekst}”</p>
          </blockquote>
          <figcaption className={styles.autor}>
            <Image src={opinia.zdjecie.src} alt={opinia.zdjecie.alt} width={32} height={32} unoptimized className={styles.zdjecie} />
            <span>
              <span className={styles.gwiazdki} role="img" aria-label={opinia.gwiazdki}>
                ★★★★★
              </span>{" "}
              {opinia.autor}, {opinia.zrodlo}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
