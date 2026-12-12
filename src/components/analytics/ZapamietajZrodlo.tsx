"use client";

import { useEffect } from "react";
import { zapamietajZrodlo, zrodloZAdresu } from "@/lib/zrodlo-wejscia";

/** Na każdej stronie zapisuje źródło pierwszego wejścia (utm, strona odsyłająca), żeby formularz na innej podstronie je znał. */
export function ZapamietajZrodlo() {
  useEffect(() => {
    try {
      zapamietajZrodlo(
        window.sessionStorage,
        zrodloZAdresu(window.location.search, document.referrer, window.location.host, window.location.pathname),
      );
    } catch {
      // sessionStorage zablokowany przez przeglądarkę: formularz użyje źródła z bieżącego adresu.
    }
  }, []);
  return null;
}
