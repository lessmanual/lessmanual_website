import { HOME_V4, type KartaPomysly as DaneKarty } from "@/content/home-v4";
import styles from "./Karty.module.css";

// Zakładka Pomysły: co możemy zbudować u czytelnika. Nagłówek, plakietka i linia są wspólne dla działów
// (HOME_V4.dzialy), pięć pomysłów jest per dział. Bez własnego dymka Bzyka: w sekcji mówi tylko Bzyk przy panelu
// (uwaga Bartka 01.12, maks. jeden dymek na ekranie).
export function KartaPomysly({ karta }: { karta: DaneKarty }) {
  const { naglowekPomyslow, plakietkaPomyslow, liniaPomyslow } = HOME_V4.dzialy;
  return (
    <article className={styles.pomysly}>
      <h3 className={styles.tytul}>{naglowekPomyslow}</h3>
      <p className={styles.plakietka}>{plakietkaPomyslow}</p>
      <ul className={styles.listaPomyslow}>
        {karta.pomysly.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className={styles.liniaPomyslow}>{liniaPomyslow}</p>
    </article>
  );
}
