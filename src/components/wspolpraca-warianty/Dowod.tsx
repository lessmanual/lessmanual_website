"use client";

import { useEffect, useState } from "react";
import { HOME_V4 } from "@/content/home-v4";
import { IkonaSystemu } from "./Ilustracje";
import { useWidoczny } from "./useWidoczny";
import styles from "./Dowod.module.css";

// Liczby 7, 2 i 8 z HOME_V4.wspolpraca.dowod. Teksty podpisów bez zmian, animacja tylko ilustruje liczbę.

function PodpisLiczby({ liczba, podpis }: { liczba: string; podpis: string }) {
  return (
    <p className={styles.podpisLiczby}>
      <span className={styles.liczba}>{liczba}</span>
      <span className={styles.podpis}>{podpis}</span>
    </p>
  );
}

/** Wariant A: jedna firma, do której po kolei dochodzą ikony systemów; dwa kolejne w budowie; osiem firm. */
export function DowodSystemy() {
  const { ref, widoczny } = useWidoczny<HTMLUListElement>(0.3);
  const [uruchomione, dwa, osiem] = HOME_V4.wspolpraca.dowod;
  return (
    <ul ref={ref} className={styles.siatka} data-qa="dowod" data-widoczny={widoczny ? "tak" : "nie"} role="list">
      <li className={styles.kolumna} data-qa="liczba-dowodu">
        <div className={styles.firma} aria-hidden="true">
          {Array.from({ length: Number(uruchomione.liczba) }, (_, i) => (
            <span key={i} className={styles.systemIkona}>
              <IkonaSystemu indeks={i} size={26} />
            </span>
          ))}
        </div>
        <PodpisLiczby liczba={uruchomione.liczba} podpis={uruchomione.podpis} />
      </li>
      <li className={styles.kolumna} data-qa="liczba-dowodu">
        <div className={styles.firma} aria-hidden="true">
          {Array.from({ length: Number(dwa.liczba) }, (_, i) => (
            <span key={i} className={`${styles.systemIkona} ${styles.wBudowie}`}>
              <IkonaSystemu indeks={i + 3} size={26} />
            </span>
          ))}
        </div>
        <PodpisLiczby liczba={dwa.liczba} podpis={dwa.podpis} />
      </li>
      <li className={styles.kolumna} data-qa="liczba-dowodu">
        <div className={styles.firma} aria-hidden="true">
          {Array.from({ length: Number(osiem.liczba) }, (_, i) => (
            <span key={i} className={styles.firmaKropka} />
          ))}
        </div>
        <PodpisLiczby liczba={osiem.liczba} podpis={osiem.podpis} />
      </li>
    </ul>
  );
}

function Licznik({ cel, wlaczony }: { cel: number; wlaczony: boolean }) {
  const [wartosc, ustawWartosc] = useState(0);
  useEffect(() => {
    if (!wlaczony) return;
    const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (bezRuchu) {
      const r = requestAnimationFrame(() => ustawWartosc(cel));
      return () => cancelAnimationFrame(r);
    }
    const start = performance.now();
    const czas = 900;
    let ramka = 0;
    const krok = (teraz: number) => {
      const postep = Math.min(1, (teraz - start) / czas);
      ustawWartosc(Math.round(cel * (1 - (1 - postep) ** 3)));
      if (postep < 1) ramka = requestAnimationFrame(krok);
    };
    ramka = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(ramka);
  }, [cel, wlaczony]);
  // Czytnik ekranu dostaje wartość końcową, nie przelatujące cyfry.
  return (
    <span className={styles.liczba}>
      <span aria-hidden="true">{wartosc}</span>
      <span className={styles.tylkoCzytnik}>{cel}</span>
    </span>
  );
}

/** Warianty B i C: trzy duże liczby narastające od zera, z rzędem kropek pod spodem. */
export function DowodLiczniki({ ciemny = false }: { ciemny?: boolean }) {
  const { ref, widoczny } = useWidoczny<HTMLUListElement>(0.4);
  return (
    <ul
      ref={ref}
      className={`${styles.liczniki} ${ciemny ? styles.ciemny : ""}`}
      data-qa="dowod"
      data-widoczny={widoczny ? "tak" : "nie"}
      role="list"
    >
      {HOME_V4.wspolpraca.dowod.map((d) => (
        <li key={d.liczba} className={styles.licznik} data-qa="liczba-dowodu">
          <Licznik cel={Number(d.liczba)} wlaczony={widoczny} />
          <span className={styles.kropki} aria-hidden="true">
            {Array.from({ length: Number(d.liczba) }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          <span className={styles.podpis}>{d.podpis}</span>
        </li>
      ))}
    </ul>
  );
}
