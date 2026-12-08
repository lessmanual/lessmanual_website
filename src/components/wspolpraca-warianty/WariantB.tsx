"use client";

import { useEffect, useRef } from "react";
import { HOME_V4 } from "@/content/home-v4";
import { ETAPY_WSPOLPRACY, ETAP_KAFLA_CENY, ETYKIETA_MY } from "@/content/wspolpraca-warianty";
import { DolSekcji, FilmWkrotce, NaglowekSekcji } from "./Czesci";
import { DowodLiczniki } from "./Dowod";
import { IkonaPracy, IlustracjaEtapu } from "./Ilustracje";
import styles from "./WariantB.module.css";

// Wariant B: pionowa ścieżka przewijana. Miedziana linia dorysowuje się razem z przewijaniem i wiąże trzy etapy.
// Przy każdym etapie stoją jego koszty (kafle cen na ścieżce, nie osobna lista) i dwa bloki: szeroki „My” i wąski „Ty”,
// więc o podziale pracy mówi szerokość, nie opis. Lewa kolumna z filmem i nagłówkiem przykleja się na desktopie.
export function WariantB() {
  const w = HOME_V4.wspolpraca;
  const sciezka = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    const el = sciezka.current;
    if (!el) return;
    const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (bezRuchu) {
      el.style.setProperty("--postep", "1");
      return;
    }
    let ramka = 0;
    const licz = () => {
      ramka = 0;
      const r = el.getBoundingClientRect();
      // Linia dochodzi do punktu na wysokości 60% okna: etap „zapala się”, gdy do niego dojdziesz.
      const dojscie = (window.innerHeight * 0.6 - r.top) / r.height;
      el.style.setProperty("--postep", String(Math.min(1, Math.max(0, dojscie))));
    };
    const naScroll = () => {
      if (ramka === 0) ramka = requestAnimationFrame(licz);
    };
    licz();
    window.addEventListener("scroll", naScroll, { passive: true });
    window.addEventListener("resize", naScroll);
    return () => {
      window.removeEventListener("scroll", naScroll);
      window.removeEventListener("resize", naScroll);
      if (ramka !== 0) cancelAnimationFrame(ramka);
    };
  }, []);

  return (
    <section id="wspolpraca" className={styles.sekcja} aria-labelledby="wspolpraca-b-title" data-wariant="b">
      <div className={`lm-container ${styles.uklad}`}>
        <div className={styles.lewa}>
          <NaglowekSekcji id="wspolpraca-b-title" />
          <FilmWkrotce className={styles.film} />
          <ul className={styles.legenda} aria-label="Podział pracy">
            <li>
              <span className={styles.probkaMy} aria-hidden="true" />
              <strong>{ETYKIETA_MY}</strong> budujemy i pilnujemy
            </li>
            <li>
              <span className={styles.probkaTy} aria-hidden="true" />
              <strong>{w.etykietaTy}</strong> decydujesz i odbierasz
            </li>
          </ul>
        </div>

        <ol ref={sciezka} className={styles.sciezka} data-qa="kroki-wspolpracy">
          {ETAPY_WSPOLPRACY.map((etap) => (
            <li key={etap.nr} className={styles.etap} data-qa="krok-wspolpracy" data-nr={etap.nr}>
              <span className={styles.wezel} aria-hidden="true">
                {etap.nr}
              </span>
              <div className={styles.karta}>
                <div className={styles.naglowek}>
                  <IlustracjaEtapu nr={etap.nr} className={styles.obraz} />
                  <h3 className={styles.tytul}>{etap.naglowek}</h3>
                </div>
                <div className={styles.my}>
                  <span className={styles.etykietaMy}>{ETYKIETA_MY}</span>
                  <div className={styles.ikony}>
                    {etap.praca.map((p) => (
                      <span key={p.rodzaj} className={styles.ikona}>
                        <IkonaPracy rodzaj={p.rodzaj} size={24} />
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
                <ul className={styles.ceny} data-qa={etap.nr === 1 ? "koszty" : undefined} role="list">
                  {w.ceny.kafle.map((k, i) =>
                    ETAP_KAFLA_CENY[i] === etap.nr ? (
                      <li key={k.nazwa} className={styles.cena} data-qa="kafel-kosztu">
                        <span className={styles.cenaNazwa}>{k.nazwa}</span>
                        <strong className={styles.cenaKwota}>{k.kwota}</strong>
                        <span className={styles.cenaOpis}>{k.opis}</span>
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.pas}>
        <div className="lm-container">
          <DowodLiczniki ciemny />
        </div>
      </div>

      <div className="lm-container">
        <DolSekcji />
      </div>
    </section>
  );
}
