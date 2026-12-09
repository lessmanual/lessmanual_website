import Link from "next/link";
import { Eye,MousePointerClick, Play, type LucideIcon } from "lucide-react";
import { HOME_V4 } from "@/content/home-v4";
import { RzutFirmy } from "./RzutFirmy";
import styles from "./ModulDzialow.module.css";

// Ikony trzech kroków w kolejności tekstów: pokój, film, przykład.
const IKONY_KROKOW: readonly LucideIcon[] = [MousePointerClick, Play, Eye];

// Sekcja Systemy (uwaga Bartka 08.12: „działy” zamiast „systemy” nikt nie rozumie): H2, lead, instrukcja w trzech
// ikonach i rzut firmy, w którym otwiera się panel systemu (uwaga Bartka 01.12: jedno miejsce, jeden sposób nawigacji).
// Panele wszystkich systemów są w HTML po SSR (indeksowanie), ukryte do czasu wyboru.
export function ModulDzialow() {
  const { dzialy } = HOME_V4;
  return (
    <section id="systemy" className={styles.sekcja} aria-labelledby="systemy-title">
      {/* Alias starej kotwicy `#dzialy`: stare linki dalej trafiają na początek sekcji, także bez JS. */}
      <span id="dzialy" className={styles.alias} aria-hidden="true" />
      <div className="lm-container">
        <h2 id="systemy-title" className={styles.h2}>
          {dzialy.h2}
        </h2>
        <p className={`lm-lead ${styles.lead}`}>{dzialy.lead}</p>
        <p className={`lm-lead ${styles.lead}`} data-qa="systemy-potwierdzenie">
          {dzialy.potwierdzenie}
        </p>
        <div className={styles.krokiObszar}>
          <ol className={styles.kroki} aria-label={dzialy.instrukcja.etykieta} data-qa="instrukcja">
            {dzialy.instrukcja.kroki.map((tekst, i) => {
              const Ikona = IKONY_KROKOW[i] ?? Eye;
              return (
                <li key={tekst} className={styles.krok}>
                  <span className={styles.krokIkona} aria-hidden="true">
                    <Ikona size={20} strokeWidth={1.9} />
                  </span>
                  {tekst}
                </li>
              );
            })}
          </ol>
        </div>
        <RzutFirmy />
        <p className={styles.wszystkie}>
          <Link href={dzialy.linkWszystkie.href} className="lm-link" data-qa="wszystkie-systemy">
            {dzialy.linkWszystkie.label}
          </Link>
        </p>
      </div>
    </section>
  );
}
