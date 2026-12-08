"use client";

import { useEffect, useState } from "react";
import { HOME_V4 } from "@/content/home-v4";
import { useWidoczny } from "./useWidoczny";
import styles from "./Dowod.module.css";

// Liczby z HOME_V4.wspolpraca.dowod (dwie: systemy u jednego klienta i firmy); animacja tylko ilustruje liczbę.
function Licznik({ cel, wlaczony }: { cel: number; wlaczony: boolean }) {
  // Start od wartości docelowej, nie od zera: HTML z serwera, markdown dla botów i wersja bez JS muszą mówić „9”.
  // Animacja zaczyna od zera dopiero, gdy sekcja wejdzie w widok (pierwsza klatka `krok` liczy postęp 0).
  const [wartosc, ustawWartosc] = useState(cel);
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
  // Czytnik ekranu dostaje wartość końcową (aria-label), nie przelatujące cyfry. Jeden węzeł tekstu zamiast pary
  // „animowana + dla czytnika”: konwerter markdown sklejał oba w „09” i „08” (QA 08.12).
  return (
    <span className={styles.liczba} role="img" aria-label={String(cel)}>
      {wartosc}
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
          {" "}
          <span className={styles.podpis}>{d.podpis}</span>
        </li>
      ))}
    </ul>
  );
}
