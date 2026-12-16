"use client";

import { useEffect } from "react";
import { KLUCZ_ZGODY_COOKIES, ZDARZENIE_ZGODY_COOKIES, czytajZgodeCookies } from "@/lib/consent";
import { zapamietajZrodloZaZgoda, zrodloZAdresu } from "@/lib/zrodlo-wejscia";

/**
 * Na każdej stronie zapisuje źródło pierwszego wejścia (utm, strona odsyłająca, pierwsza podstrona), żeby formularz na
 * innej podstronie je znał. Tylko po zgodzie na cookies analityczne: zgoda dana w banerze na stronie wejścia zapisuje
 * tę stronę od razu; zgoda dana dopiero na kolejnej podstronie zapisuje tę podstronę (wcześniejszych nie znamy i nie
 * odtwarzamy). Cofnięcie zgody usuwa wpis.
 */
export function ZapamietajZrodlo() {
  useEffect(() => {
    const zapisz = () => {
      try {
        zapamietajZrodloZaZgoda(
          window.sessionStorage,
          zrodloZAdresu(window.location.search, document.referrer, window.location.host, window.location.pathname),
          czytajZgodeCookies().analityczne,
        );
      } catch {
        // sessionStorage zablokowany przez przeglądarkę: formularz użyje źródła z bieżącego adresu.
      }
    };
    const naZmianePamieci = (zdarzenie: StorageEvent) => {
      if (zdarzenie.key === KLUCZ_ZGODY_COOKIES) zapisz();
    };

    zapisz();
    window.addEventListener(ZDARZENIE_ZGODY_COOKIES, zapisz);
    window.addEventListener("storage", naZmianePamieci);
    return () => {
      window.removeEventListener(ZDARZENIE_ZGODY_COOKIES, zapisz);
      window.removeEventListener("storage", naZmianePamieci);
    };
  }, []);
  return null;
}
