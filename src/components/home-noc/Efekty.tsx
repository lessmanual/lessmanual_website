import Link from "next/link";
import { ArrowRight } from "@/components/site/Icons";
import { HOME_V4 } from "@/content/home-v4";
import { twardeSpacje } from "@/lib/twarde-spacje";
import styles from "./strona.module.css";

// Trzecia sekcja: liczby z działających wdrożeń zamiast przykładu zamówień (przegląd CSO 30.12, wybór Bartka).
// Kafel z działem jest linkiem `/#system-<id>`: DzialProvider przechwytuje go i otwiera pokój nad tą sekcją.
export function Efekty() {
  const { efekty, dzialy } = HOME_V4;
  return (
    <section id="efekty" className={`${styles.sekcja} ${styles.efekty}`} aria-labelledby="efekty-title" data-qa="efekty">
      <div className={styles.ramka}>
        <div className={styles.glowka}>
          <h2 id="efekty-title">{efekty.h2}</h2>
          <p>{efekty.opis}</p>
        </div>
        <ul className={styles.kafleEfektow}>
          {efekty.kafle.map((kafel) => {
            // Spacje między częściami kafla: na ekranie flex je pomija, a wersja md dla botów nie skleja słów.
            const tresc = (
              <>
                <b className={styles.liczbaEfektu}>{kafel.liczba}</b>{" "}
                <span className={styles.tekstEfektu}>{twardeSpacje(kafel.tekst)}.</span>{" "}
                <span className={styles.zrodloEfektu}>{twardeSpacje(kafel.zrodlo)}.</span>
                {kafel.dzial ? (
                  <>
                    {" "}
                    <span className={styles.dalejEfektu}>
                      {dzialy.lista[kafel.dzial].nazwa}: {efekty.dalej}
                    </span>
                  </>
                ) : null}
              </>
            );
            return (
              <li key={kafel.liczba}>
                {kafel.dzial ? (
                  <a href={`/#system-${kafel.dzial}`} data-qa="kafel-efektu">
                    {tresc}
                  </a>
                ) : (
                  <div>{tresc}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className={styles.przejsciaPasek} data-qa="efekty-przejscia">
          {efekty.przejscia.map((link) => (
            <Link key={link.href} href={link.href} className={styles.przejsciePrzycisk}>
              <span>{link.label}</span>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
