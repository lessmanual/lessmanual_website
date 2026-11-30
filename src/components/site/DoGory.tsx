"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./DoGory.module.css";

// Przycisk „do góry” (uwaga Bartka 30.11). Pojawia się po przewinięciu 1,5 wysokości ekranu, w prawym dolnym rogu.
// Nie zasłania paska mobilnego ani banera cookies: gdy któryś jest na dole ekranu, przycisk staje nad nim.
const PROG_EKRANOW = 1.5;
const ODSTEP_NAD_PRZESZKODA = 12;

// Wysokość docelowa (offsetHeight, bez transformacji), żeby przycisk nie skakał w trakcie wjazdu paska.
function wysokoscPrzeszkod(): number {
  let najwyzsza = 0;
  const pasek = document.querySelector('[data-qa="pasek-mobilny"]');
  if (pasek instanceof HTMLElement && pasek.dataset.widoczny === "true" && pasek.getClientRects().length > 0) {
    najwyzsza = Math.max(najwyzsza, pasek.offsetHeight);
  }
  const baner = document.querySelector(".lm-cookie-banner");
  if (baner instanceof HTMLElement && baner.getClientRects().length > 0) {
    najwyzsza = Math.max(najwyzsza, baner.offsetHeight);
  }
  return najwyzsza;
}

export function DoGory() {
  const [widoczny, setWidoczny] = useState(false);
  const [przeszkoda, setPrzeszkoda] = useState(0);

  useEffect(() => {
    let klatka = 0;
    const odswiez = () => {
      cancelAnimationFrame(klatka);
      klatka = requestAnimationFrame(() => {
        setWidoczny(window.scrollY > window.innerHeight * PROG_EKRANOW);
        setPrzeszkoda(wysokoscPrzeszkod());
      });
    };
    odswiez();
    window.addEventListener("scroll", odswiez, { passive: true });
    window.addEventListener("resize", odswiez);
    // Pasek mobilny przełącza data-widoczny; baner cookies dochodzi i znika z <body> albo chowa się atrybutem na <html>.
    const pasek = new MutationObserver(odswiez);
    pasek.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-widoczny"] });
    const drzewo = new MutationObserver(odswiez);
    drzewo.observe(document.body, { childList: true });
    const zgoda = new MutationObserver(odswiez);
    zgoda.observe(document.documentElement, { attributes: true, attributeFilter: ["data-zgoda-cookies"] });
    return () => {
      cancelAnimationFrame(klatka);
      window.removeEventListener("scroll", odswiez);
      window.removeEventListener("resize", odswiez);
      pasek.disconnect();
      drzewo.disconnect();
      zgoda.disconnect();
    };
  }, []);

  const doGory = () => {
    const bezRuchu = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: bezRuchu ? "instant" : "smooth" });
    // Fokus wraca na początek strony (logo w nagłówku), bo przycisk zaraz się schowa.
    const logo = document.querySelector("header a");
    if (logo instanceof HTMLElement) logo.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      className={styles.przycisk}
      data-qa="do-gory"
      data-widoczny={widoczny ? "true" : "false"}
      aria-label="Przewiń do góry strony"
      inert={!widoczny}
      style={przeszkoda > 0 ? { bottom: `${przeszkoda + ODSTEP_NAD_PRZESZKODA}px` } : undefined}
      onClick={doGory}
    >
      <ArrowUp size={22} aria-hidden="true" />
    </button>
  );
}
