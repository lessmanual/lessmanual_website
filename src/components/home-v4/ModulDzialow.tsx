import { HOME_V4 } from "@/content/home-v4";
import { RzutFirmy } from "./RzutFirmy";
import styles from "./ModulDzialow.module.css";

// Sekcja Działy: H2, lead i rzut firmy, w którym otwiera się panel działu (uwaga Bartka 01.12: jedno miejsce, jeden
// sposób nawigacji). Panele wszystkich działów są w HTML po SSR (indeksowanie), ukryte do czasu wyboru działu.
export function ModulDzialow() {
  const { dzialy } = HOME_V4;
  return (
    <section id="dzialy" className={styles.sekcja} aria-labelledby="dzialy-title">
      <div className="lm-container">
        <h2 id="dzialy-title" className={styles.h2}>
          {dzialy.h2}
        </h2>
        <p className={`lm-lead ${styles.lead}`}>{dzialy.lead}</p>
        <RzutFirmy />
      </div>
    </section>
  );
}
