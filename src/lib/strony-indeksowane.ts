import { SYSTEM_PAGES } from "@/content/systemy";

/**
 * Dzień startu nowej strony (wt 15.12.2026). Z tej jednej stałej biorą datę strony publiczne (/, /systemy, podstrony
 * systemów, /o-nas, /faq, /kontakt), `uploadDate` i `publication_date` wszystkich filmów (filmy-seo.ts) oraz data
 * obu polityk w mapie witryny. Przy przesunięciu startu zmień tę stałą ORAZ zdania „Obowiązuje od …”
 * w `content/legal/polityka-prywatnosci.md` i `content/legal/polityka-cookies.md` (wersje 1.2 i 1.1 obowiązują od dnia startu; pliki są poza kodem, więc stała
 * ich nie zmieni). Regulamin ma własną, stałą datę (30.11.2026), podobnie blog, bo ich treść
 * nie zależy od startu.
 */
export const DATA_STARTU_STRONY = "2026-12-15";

/**
 * Strony statyczne w mapie witryny. `lastModified` to data ostatniej REALNEJ zmiany treści strony
 * (commit z treścią, nie z samą techniką): wytyczne Google traktują datę zmienioną bez zmiany
 * treści jako sygnał ostrzegawczy (kanon SEO/GEO 12.2026, sekcja 3.6). Przed 08.12.2026 wszystkie
 * strony miały wpisane na sztywno 2026-11-11. Zmieniasz treść strony: zmień tu jej datę.
 *
 * `null` = brak daty (lista wpisów zmienia się z bazy; data wynika z wpisów, nie z kodu).
 */
export type StronaIndeksowana = { path: string; lastModified: string | null };

export const STRONY_INDEKSOWANE: readonly StronaIndeksowana[] = [
  { path: "", lastModified: DATA_STARTU_STRONY },
  { path: "/systemy", lastModified: DATA_STARTU_STRONY },
  ...SYSTEM_PAGES.map((page) => ({ path: page.path, lastModified: DATA_STARTU_STRONY })),
  { path: "/o-nas", lastModified: DATA_STARTU_STRONY },
  { path: "/faq", lastModified: DATA_STARTU_STRONY },
  { path: "/kontakt", lastModified: DATA_STARTU_STRONY },
  { path: "/blog", lastModified: null },
  { path: "/legal/regulamin", lastModified: "2026-11-30" },
  // Wersja 1.2 polityki (agent pierwszej odpowiedzi) obowiązuje od dnia startu.
  { path: "/legal/polityka-prywatnosci", lastModified: DATA_STARTU_STRONY },
  { path: "/legal/polityka-cookies", lastModified: DATA_STARTU_STRONY },
];
