import { HOME_V4, LICZBY_HERO } from "@/content/home-v4";
import styles from "./DowodLiczby.module.css";

// Drugi ekran strony: niski pas z trzema liczbami (24+ firm, 31 wdrożeń, 5,0 w Google). Wcześniej liczby stały pod
// cytatem w hero; rozbicie hero na trzy sekcje (uwaga Bartka 09.12) daje im własne, spokojne miejsce.
export function DowodLiczby() {
  return (
    <section className={styles.pas} aria-label={HOME_V4.hero.paskLiczb} data-qa="dowod-liczby">
      <ul className={`lm-container ${styles.liczby}`} data-qa="hero-liczby">
        {LICZBY_HERO.map((l) => (
          <li key={l.podpis} className={styles.liczba}>
            <span className={styles.wartosc}>{l.wartosc}</span> <span className={styles.podpis}>{l.podpis}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
