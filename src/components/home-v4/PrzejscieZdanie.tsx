import { HOME_V4 } from "@/content/home-v4";
import styles from "./PrzejscieZdanie.module.css";

// Krótkie zdanie łączące hero z sekcją systemów (uwaga Bartka 09.12: animacja 3D maszyny „do wyrzucenia”).
// Zwykły tekst bez ruchu, przewijania i ładowania obrazów; zajmuje tyle miejsca, ile potrzebuje.
export function PrzejscieZdanie() {
  return (
    <section className={styles.przejscie} data-qa="przejscie">
      <div className="lm-container">
        <p className={styles.zdanie}>{HOME_V4.przejscie.zdanie}</p>
      </div>
    </section>
  );
}
