"use client";

import { useReportWebVitals } from "next/web-vitals";
import { trackEvent } from "@/lib/analytics";
import { parametryWebVitals, ZDARZENIE_WEB_VITALS } from "@/lib/web-vitals";

// Funkcja poza komponentem: dokumentacja Next ostrzega, że zmiana referencji callbacku powoduje zdublowane raporty.
// `useReportWebVitals` z next/web-vitals zamiast pakietu `web-vitals`: ta sama biblioteka jest już w Next, więc zero
// dodatkowych bajtów i zależności. `trackEvent` respektuje zgodę (bez zgody nie ma `window.gtag`).
function wyslijMetryke(metryka: { name: string; value: number }): void {
  const parametry = parametryWebVitals(metryka, window.location.pathname);
  if (parametry !== null) trackEvent(ZDARZENIE_WEB_VITALS, parametry);
}

export function WebVitals() {
  useReportWebVitals(wyslijMetryke);
  return null;
}
