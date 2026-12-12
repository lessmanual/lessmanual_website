// Web Vitals od prawdziwych odwiedzających (LCP, INP, CLS) jako zdarzenie GA4 `web_vitals`.
// Wysyłka idzie wyłącznie przez `trackEvent`, a ten działa dopiero po zgodzie na analitykę (przed zgodą `window.gtag`
// nie istnieje, więc nic nie wychodzi). Czysta funkcja niżej mapuje metrykę na parametry zdarzenia i da się ją testować bez przeglądarki.

export const ZDARZENIE_WEB_VITALS = "web_vitals";

export type NazwaMetryki = "LCP" | "INP" | "CLS";
export type OcenaMetryki = "good" | "needs-improvement" | "poor";

export type MetrykaWejsciowa = { name: string; value: number };

export type ParametryWebVitals = {
  metryka: NazwaMetryki;
  wartosc: number;
  ocena: OcenaMetryki;
  strona: string;
};

// Progi „dobry” i „zły” z web.dev/vitals (LCP i INP w ms, CLS bezwymiarowy). Liczymy ocenę sami, żeby nie zależeć od pola
// `rating` z biblioteki, które w starszych wersjach bywa puste.
const PROGI: Record<NazwaMetryki, { dobry: number; zly: number }> = {
  LCP: { dobry: 2500, zly: 4000 },
  INP: { dobry: 200, zly: 500 },
  CLS: { dobry: 0.1, zly: 0.25 },
};

function jestMetryka(nazwa: string): nazwa is NazwaMetryki {
  return nazwa === "LCP" || nazwa === "INP" || nazwa === "CLS";
}

export function ocenaMetryki(metryka: NazwaMetryki, wartosc: number): OcenaMetryki {
  const progi = PROGI[metryka];
  if (wartosc <= progi.dobry) return "good";
  return wartosc <= progi.zly ? "needs-improvement" : "poor";
}

// GA4 przyjmuje liczby, ale CLS (np. 0,0123) po zaokrągleniu do całości byłby zawsze 0. Dlatego CLS idzie razy 1000
// (konwencja z dokumentacji web-vitals dla GA4), a LCP i INP w milisekundach; wszystko jako liczby całkowite.
// Metryki spoza LCP, INP i CLS (FCP, TTFB) zwracają null: nie wysyłamy ich.
export function parametryWebVitals(metryka: MetrykaWejsciowa, strona: string): ParametryWebVitals | null {
  if (!jestMetryka(metryka.name)) return null;
  const nazwa = metryka.name;
  return {
    metryka: nazwa,
    wartosc: Math.round(nazwa === "CLS" ? metryka.value * 1000 : metryka.value),
    ocena: ocenaMetryki(nazwa, metryka.value),
    strona,
  };
}
