"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./DoGory.module.css";

// Przycisk „do góry” (uwaga Bartka 30.11). Pojawia się po przewinięciu 1,5 wysokości ekranu, w prawym dolnym rogu.
// Nie zasłania paska mobilnego ani banera cookies: gdy któryś jest na dole ekranu, przycisk staje nad nim.
// Na telefonie chowa się też, gdy w widoku jest formularz (QA 08.12): w prawym dolnym rogu zasłaniał prawy brzeg
// odpowiedzi. Wybrałem schowanie, nie przesunięcie, bo w formularzu przycisk nie jest potrzebny, a każde przesunięcie
// nadal leżałoby na polach odpowiedzi.
const PROG_EKRANOW = 1.5;
const ODSTEP_NAD_PRZESZKODA = 12;
const TELEFON = "(max-width: 767px)";

// Wysokość docelowa (offsetHeight, bez transformacji), żeby przycisk nie skakał w trakcie wjazdu paska.
function wysokoscPrzeszkod(): number {
  let najwyzsza = 0;
  const pasek = document.querySelector('[data-qa="pasek-mobilny"]');
  if (pasek instanceof HTMLElement && pasek.dataset.widoczny === "true" && pasek.getClientRects().length > 0) {
    najwyzsza = Math.max(najwyzsza, pasek.offsetHeight);
  }
  const baner = document.querySelector(".lm-cookie-banner");
  if (baner instanceof HTMLElement && baner.getClientRects().length > 0) {
    // Od górnej krawędzi banera do dołu ekranu: na stronie głównej baner jest kartą odsuniętą od krawędzi.
    najwyzsza = Math.max(najwyzsza, Math.round(window.innerHeight - baner.getBoundingClientRect().top));
  }
  return najwyzsza;
}

export function DoGory() {
  const [widoczny, setWidoczny] = useState(false);
  const [przeszkoda, setPrzeszkoda] = useState(0);
  const [wFormularzu, setWFormularzu] = useState(false);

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
    // Formularz w widoku: na telefonie chowamy przycisk, żeby nie zasłaniał odpowiedzi.
    const formularz = document.getElementById("formularz");
    const obserwatorFormularza = formularz
      ? new IntersectionObserver(([wpis]) => setWFormularzu(wpis?.isIntersecting ?? false))
      : null;
    if (formularz) obserwatorFormularza?.observe(formularz);
    return () => {
      obserwatorFormularza?.disconnect();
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

  // matchMedia przy renderze: komponent jest kliencki, ale SSR go renderuje; widoczny=false na serwerze, więc bez rozjazdu.
  const pokaz = widoczny && !(wFormularzu && window.matchMedia(TELEFON).matches);

  return (
    <button
      type="button"
      className={styles.przycisk}
      data-qa="do-gory"
      data-widoczny={pokaz ? "true" : "false"}
      aria-label="Przewiń do góry strony"
      inert={!pokaz}
      style={przeszkoda > 0 ? { bottom: `${przeszkoda + ODSTEP_NAD_PRZESZKODA}px` } : undefined}
      onClick={doGory}
    >
      <ArrowUp size={22} aria-hidden="true" />
    </button>
  );
}
