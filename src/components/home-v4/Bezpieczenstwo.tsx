import { BellRing, FileText, KeyRound, Server } from "lucide-react";
import { HOME_V4 } from "@/content/home-v4";
import styles from "./Bezpieczenstwo.module.css";

// Kolejność ikon odpowiada kolejności kafli w tekstach v4 (czwarty, alarmy, tylko przy włączonej fladze).
const IKONY = [Server, FileText, KeyRound, BellRing] as const;

// Sekcja Bezpieczeństwo po uwagach 01.12: nagłówek, kafle z ikoną (tytuł i jedno zdanie) i jedna linijka o chmurze.
// Wcześniej trzy akapity i kafle mówiły to samo. Dostawcy napisami, bez logotypów.
export function Bezpieczenstwo() {
  const b = HOME_V4.bezpieczenstwo;
  return (
    <section
      id="bezpieczenstwo"
      data-qa="bezpieczenstwo"
      className={styles.sekcja}
      aria-labelledby="bezpieczenstwo-title"
    >
      <div className="lm-container">
        <h2 id="bezpieczenstwo-title" className={styles.h2}>
          {b.h2}
        </h2>
        <ul className={styles.kafle} data-qa="bezpieczenstwo-kafle" role="list">
          {b.kafle.map((kafel, i) => {
            const Ikona = IKONY[i];
            return (
              <li key={kafel.tytul} className={styles.kafel} data-qa="kafel-bezpieczenstwa">
                <span className={styles.ikona} aria-hidden="true">
                  <Ikona size={24} strokeWidth={1.75} />
                </span>
                <h3 className={styles.tytul}>{kafel.tytul}</h3>
                <p className={styles.tekst}>{kafel.tekst}</p>
              </li>
            );
          })}
        </ul>
        <p className={styles.chmura} data-qa="bezpieczenstwo-chmura">
          {b.chmura}
        </p>
      </div>
    </section>
  );
}
