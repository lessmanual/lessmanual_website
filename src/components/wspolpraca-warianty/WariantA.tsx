"use client";

import { HOME_V4 } from "@/content/home-v4";
import { ETAPY_WSPOLPRACY, ETYKIETA_MY } from "@/content/wspolpraca-warianty";
import { DolSekcji, FilmWkrotce, NaglowekSekcji } from "./Czesci";
import { DowodSystemy } from "./Dowod";
import { IkonaPracy, IlustracjaEtapu } from "./Ilustracje";
import { useWidoczny } from "./useWidoczny";
import styles from "./WariantA.module.css";

// Wariant A: pozioma oś czasu. Trzy ilustracje etapów na górze, pod nimi dwa tory na całej szerokości:
// „My” gruby (pracy dużo) i „Ty” cienki z trzema punktami. Na telefonie każdy etap jest pionową kartą z tymi samymi torami.
export function WariantA() {
  const w = HOME_V4.wspolpraca;
  const { ref, widoczny } = useWidoczny<HTMLOListElement>(0.25);
  return (
    <section id="wspolpraca" className={styles.sekcja} aria-labelledby="wspolpraca-a-title" data-wariant="a">
      <div className="lm-container">
        <div className={styles.gora}>
          <div>
            <NaglowekSekcji id="wspolpraca-a-title" />
          </div>
          <FilmWkrotce className={styles.film} />
        </div>

        <ol ref={ref} className={styles.os} data-qa="kroki-wspolpracy" data-widoczny={widoczny ? "tak" : "nie"}>
          {ETAPY_WSPOLPRACY.map((etap) => (
            <li key={etap.nr} className={styles.etap} data-qa="krok-wspolpracy" data-nr={etap.nr}>
              <div className={styles.karta}>
                <span className={styles.numer} aria-hidden="true">
                  {etap.nr}
                </span>
                <IlustracjaEtapu nr={etap.nr} />
                <h3 className={styles.etapTytul}>{etap.naglowek}</h3>
              </div>
              <div className={styles.my}>
                <span className={styles.torEtykieta}>{ETYKIETA_MY}</span>
                <div className={styles.myIkony}>
                  {etap.praca.map((p) => (
                    <span key={p.rodzaj} className={styles.ikonaPracy}>
                      <IkonaPracy rodzaj={p.rodzaj} size={26} />
                      <span>{p.podpis}</span>
                    </span>
                  ))}
                </div>
                <p className={styles.myTekst}>{etap.my}</p>
              </div>
              <div className={styles.ty}>
                <span className={styles.torEtykieta}>{w.etykietaTy}</span>
                <span className={styles.punkt} aria-hidden="true" />
                <p className={styles.tyTekst}>{etap.ty}</p>
                {etap.dopisek !== null ? <p className={styles.dopisek}>{etap.dopisek}</p> : null}
              </div>
            </li>
          ))}
        </ol>

        <div className={styles.dowod}>
          <DowodSystemy />
        </div>

        <h3 className={styles.cenyH3}>{w.ceny.naglowek}</h3>
        <ol className={styles.sciezka} data-qa="koszty">
          {w.ceny.kafle.map((k) => (
            <li key={k.nazwa} className={styles.kafel} data-qa="kafel-kosztu">
              <span className={styles.kafelNazwa}>{k.nazwa}</span>
              <strong className={styles.kafelKwota}>{k.kwota}</strong>
              <span className={styles.kafelOpis}>{k.opis}</span>
              <svg className={styles.strzalka} viewBox="0 0 40 24" aria-hidden="true" focusable="false">
                <path d="M2 12h32M26 4l10 8-10 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </li>
          ))}
        </ol>
        <DolSekcji />
      </div>
    </section>
  );
}
