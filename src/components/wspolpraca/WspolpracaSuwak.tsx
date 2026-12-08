"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { HOME_V4 } from "@/content/home-v4";
import { ETAPY_WSPOLPRACY, ETYKIETA_MY } from "@/content/wspolpraca-etapy";
import { Bzyk } from "@/components/site/Bzyk";
import { DolSekcji, FilmWkrotce, NaglowekSekcji } from "./Czesci";
import { DowodLiczniki } from "./Dowod";
import { IkonaPracy, IlustracjaEtapu } from "./Ilustracje";
import styles from "./WspolpracaSuwak.module.css";

type Numer = 1 | 2 | 3;

// Suwak etapów (wariant C, wybrany przez Bartka 08.12). Jeden etap naraz, jedna duża ilustracja; Bzyk jedzie po osi
// między trzema przystankami. To zakładki (tablist): strzałki, Home i End zmieniają etap, a każdy panel ma własny podpis.
// Cen w sekcji nie ma (decyzja Bartka 08.12: bez cennika jawnego).
export function WspolpracaSuwak() {
  const w = HOME_V4.wspolpraca;
  const [aktywny, ustawAktywny] = useState<Numer>(1);
  const przyciski = useRef<Record<Numer, HTMLButtonElement | null>>({ 1: null, 2: null, 3: null });

  const idz = (nr: Numer) => {
    ustawAktywny(nr);
    przyciski.current[nr]?.focus();
  };

  const naKlawisz = (zdarzenie: KeyboardEvent<HTMLDivElement>) => {
    if (zdarzenie.key === "ArrowRight" || zdarzenie.key === "ArrowDown") {
      zdarzenie.preventDefault();
      idz(aktywny === 3 ? 1 : aktywny === 1 ? 2 : 3);
    } else if (zdarzenie.key === "ArrowLeft" || zdarzenie.key === "ArrowUp") {
      zdarzenie.preventDefault();
      idz(aktywny === 1 ? 3 : aktywny === 3 ? 2 : 1);
    } else if (zdarzenie.key === "Home") {
      zdarzenie.preventDefault();
      idz(1);
    } else if (zdarzenie.key === "End") {
      zdarzenie.preventDefault();
      idz(3);
    }
  };

  return (
    <section id="wspolpraca" className={styles.sekcja} aria-labelledby="wspolpraca-title">
      <div className="lm-container">
        <div className={styles.gora}>
          <NaglowekSekcji id="wspolpraca-title" />
          <FilmWkrotce className={styles.film} />
        </div>

        <div className={styles.suwak} data-aktywny={aktywny}>
          <div className={styles.os} role="tablist" aria-label="Etapy współpracy" onKeyDown={naKlawisz}>
            <span className={styles.linia} aria-hidden="true">
              <span className={styles.liniaPostep} />
            </span>
            <span className={styles.bzykJedzie} aria-hidden="true">
              <Bzyk mood="happy" width={64} />
            </span>
            {ETAPY_WSPOLPRACY.map((etap) => (
              <button
                key={etap.nr}
                ref={(el) => {
                  przyciski.current[etap.nr] = el;
                }}
                type="button"
                role="tab"
                id={`etap-${etap.nr}`}
                aria-selected={aktywny === etap.nr}
                aria-controls={`panel-${etap.nr}`}
                tabIndex={aktywny === etap.nr ? 0 : -1}
                className={styles.przystanek}
                onClick={() => ustawAktywny(etap.nr)}
              >
                <span className={styles.kropka}>{etap.nr}</span>
                <span className={styles.przystanekNazwa}>{etap.naglowek}</span>
              </button>
            ))}
          </div>

          {ETAPY_WSPOLPRACY.map((etap) => (
            <div
              key={etap.nr}
              role="tabpanel"
              id={`panel-${etap.nr}`}
              aria-labelledby={`etap-${etap.nr}`}
              hidden={aktywny !== etap.nr}
              className={styles.panel}
              data-qa="krok-wspolpracy"
              data-nr={etap.nr}
            >
              <div className={styles.obrazKarta}>
                <IlustracjaEtapu nr={etap.nr} />
              </div>
              <div className={styles.tory}>
                <h3 className={styles.tytul}>{etap.naglowek}</h3>
                <div className={styles.my}>
                  <span className={styles.etykietaMy}>{ETYKIETA_MY}</span>
                  <div className={styles.ikony}>
                    {etap.praca.map((p) => (
                      <span key={p.rodzaj} className={styles.ikona}>
                        <IkonaPracy rodzaj={p.rodzaj} size={26} />
                        {p.podpis}
                      </span>
                    ))}
                  </div>
                  <p className={styles.myTekst}>{etap.my}</p>
                </div>
                <div className={styles.ty}>
                  <span className={styles.etykietaTy}>{w.etykietaTy}</span>
                  <p className={styles.tyTekst}>{etap.ty}</p>
                  {etap.dopisek !== null ? <p className={styles.dopisek}>{etap.dopisek}</p> : null}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.dowod}>
          <DowodLiczniki />
        </div>
        <DolSekcji />
      </div>
    </section>
  );
}
