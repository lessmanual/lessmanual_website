"use client";

import { useEffect, useRef } from "react";

// Nagłówek strony głównej leży na zdjęciu i zostawał u góry, więc na komputerze menu i „Umów rozmowę” znikały aż do stopki
// (przegląd 30.12). Teraz wraca, gdy ktoś przewija w górę, a przy czytaniu w dół się chowa: sekcja z firmą i filmem ma
// wysokość ekranu laptopa i pasek na stałe by ją zasłaniał. Poniżej 1024 px tę rolę ma dolny pasek (próg w CSS).
const PROG_RUCHU_PX = 6;
// Po kliknięciu strona przewija się sama (kotwice, „do góry”), a to nie jest prośba o menu.
const CISZA_PO_KLIKU_MS = 1200;

export function NaglowekWraca() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const naglowek = ref.current?.closest("header");
    if (!naglowek) return;
    let ostatni = window.scrollY;
    let ciszaDo = 0;
    const pokaz = (tak: boolean) => {
      naglowek.dataset.wrocil = tak ? "tak" : "nie";
    };
    const ruch = () => {
      const y = window.scrollY;
      const zmiana = y - ostatni;
      if (y < window.innerHeight * 0.8) {
        ostatni = y;
        // Przy samej górze pasek wraca na swoje miejsce na zdjęciu.
        if (y < 4 || zmiana > 0) pokaz(false);
        return;
      }
      if (Math.abs(zmiana) < PROG_RUCHU_PX) return;
      ostatni = y;
      if (zmiana > 0) pokaz(false);
      else if (performance.now() > ciszaDo) pokaz(true);
    };
    const klik = (zdarzenie: MouseEvent) => {
      ciszaDo = performance.now() + CISZA_PO_KLIKU_MS;
      if (zdarzenie.target instanceof Element && zdarzenie.target.closest('a[href*="#"]')) pokaz(false);
    };
    window.addEventListener("scroll", ruch, { passive: true });
    document.addEventListener("click", klik, true);
    return () => {
      window.removeEventListener("scroll", ruch);
      document.removeEventListener("click", klik, true);
    };
  }, []);

  return <span ref={ref} hidden />;
}
