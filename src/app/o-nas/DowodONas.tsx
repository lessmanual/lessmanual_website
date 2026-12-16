import { KartaOpinia } from "@/components/home-v4/KartaOpinia";
import liczby from "@/components/home-v4/DowodLiczby.module.css";
import { HOME_V4, LICZBY_HERO } from "@/content/home-v4";
import styles from "./o-nas.module.css";
import { twardeSpacje } from "@/lib/twarde-spacje";

// Dowód na /o-nas (QA 10.12: strona miała jeden blok tekstu i zdjęcie): te same trzy liczby i pierwsze dwie opinie co
// na stronie głównej (Marcin pierwszy). Nie ma tu żadnego nowego tekstu; nagłówek opinii to nagłówek z głównej.
export function DowodONas() {
  const { opinie } = HOME_V4;
  return (
    <div className={`lm-container ${styles.dowod}`} data-qa="o-nas-dowod">
      <section className={`${liczby.pas} ${styles.liczbyBlok}`} aria-label={HOME_V4.hero.paskLiczb} data-qa="o-nas-liczby">
        <ul className={liczby.liczby}>
          {LICZBY_HERO.map((l) => (
            <li key={l.podpis} className={liczby.liczba}>
              <span className={liczby.wartosc}>{l.wartosc}</span> <span className={liczby.podpis}>{twardeSpacje(l.podpis)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="o-nas-opinie-title" data-qa="o-nas-opinie">
        <h2 id="o-nas-opinie-title" className={`lm-h2 ${styles.opinieNaglowek}`}>
          {opinie.h2}
        </h2>
        <ul className={styles.opinie}>
          {opinie.karty.slice(0, 2).map((opinia) => (
            <li key={opinia.podpis} className={styles.karta}>
              <KartaOpinia opinia={opinia} dzial="opinie" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
