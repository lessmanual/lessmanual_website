import Link from "next/link";
import { HOME_V4 } from "@/content/home-v4";
import { ETAPY_WSPOLPRACY, ETYKIETA_MY } from "@/content/wspolpraca-etapy";
import { DolSekcji, FilmWspolpracy, NaglowekSekcji } from "./Czesci";
import { DowodLiczniki } from "./Dowod";
import styles from "./WspolpracaSuwak.module.css";

// Sekcja Współpraca: trzy kroki widoczne naraz. Nazwa pliku zostaje po dawnym suwaku (import w page.tsx), ale suwaka
// już nie ma: Bartek 09.12 („nie pokazujemy się jako poważna firma B2B, tylko mniej poważnie”) i audyt stron wskazały,
// że zakładki z jadącym Bzykiem i kreskówkowymi ilustracjami ukrywają dwa kroki z trzech i brzmią jak zabawka.
// Dziś: od 1024 px trzy kolumny obok siebie, na telefonie jeden krok pod drugim. Cen w sekcji nie ma (decyzja 08.12).
export function WspolpracaSuwak() {
  const w = HOME_V4.wspolpraca;
  return (
    <section id="wspolpraca" className="lm-sekcja" aria-labelledby="wspolpraca-title">
      <div className="lm-container">
        <div className={styles.gora}>
          <NaglowekSekcji id="wspolpraca-title" />
          <FilmWspolpracy className={styles.film} />
        </div>

        <ol className={styles.kroki}>
          {ETAPY_WSPOLPRACY.map((etap) => (
            <li key={etap.nr} className={styles.krok} data-qa="krok-wspolpracy" data-nr={etap.nr}>
              <span className="lm-ikona-kafla" aria-hidden="true">
                {etap.nr}
              </span>
              <h3 className={styles.tytul}>{etap.naglowek}</h3>
              <div className={styles.karta}>
                <span className={styles.etykieta}>{ETYKIETA_MY}</span>
                <p className={styles.tekst}>{etap.my}</p>
              </div>
              <div className={styles.karta}>
                <span className={styles.etykieta}>{w.etykietaTy}</span>
                <p className={styles.tekst}>{etap.ty}</p>
              </div>
              {etap.dopisek !== null ? <p className={styles.dopisek}>{etap.dopisek}</p> : null}
            </li>
          ))}
        </ol>
        <p className={styles.wiecej}>
          <Link href={w.linkJakPracujemy.href} className={styles.wiecejLink} data-qa="link-jak-pracujemy">
            {w.linkJakPracujemy.tekst}
          </Link>
        </p>

        <div className={styles.dowod}>
          <DowodLiczniki />
        </div>
        <DolSekcji />
      </div>
    </section>
  );
}
