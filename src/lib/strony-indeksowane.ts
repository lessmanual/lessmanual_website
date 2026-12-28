import { SYSTEM_PAGES } from "@/content/systemy";
import { DATA_JAK_PRACUJEMY, SCIEZKA_JAK_PRACUJEMY } from "@/content/jak-pracujemy";
import { DATA_STRONY_OCENY, SCIEZKA_OCENY_PROCESU } from "@/content/ocena-procesu";

/**
 * Dzień startu nowej strony (śr 16.12.2026). Z tej jednej stałej biorą datę strony publiczne (/, /systemy, podstrony
 * systemów, /o-nas, /faq, /kontakt), `uploadDate` i `publication_date` wszystkich filmów (filmy-seo.ts) oraz data
 * polityki cookies w mapie witryny. Przy przesunięciu startu zmień tę stałą ORAZ zdanie „Obowiązuje od …”
 * w `content/legal/polityka-cookies.md` (wersja 1.1 obowiązuje od dnia startu; plik jest poza kodem, więc stała
 * go nie zmieni). Regulamin i polityka prywatności mają własne daty (wersje 1.2 i 1.4 z 18.12.2026, ocena
 * jednego procesu na ocena.lessmanual.ai), podobnie blog, bo ich treść nie zależy od startu.
 */
export const DATA_STARTU_STRONY = "2026-12-16";

/**
 * Zmiana tekstów z paczki CMO 28.12.2026: strona główna, /systemy, podstrony systemów, /o-nas i /jak-pracujemy
 * (mapa witryny i Article.dateModified). Jeśli wdrożenie wypadnie innego dnia, zmień tę datę na dzień publikacji.
 */
export const DATA_ZMIANY_TEKSTOW = "2026-12-28";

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
  { path: "", lastModified: DATA_ZMIANY_TEKSTOW },
  { path: "/systemy", lastModified: DATA_ZMIANY_TEKSTOW },
  ...SYSTEM_PAGES.map((page) => ({ path: page.path, lastModified: DATA_ZMIANY_TEKSTOW })),
  { path: "/o-nas", lastModified: DATA_ZMIANY_TEKSTOW },
  // /faq: 21.12 link do /jak-pracujemy (Google liczy zmianę linków jako zmianę strony).
  { path: "/faq", lastModified: DATA_JAK_PRACUJEMY },
  { path: SCIEZKA_JAK_PRACUJEMY, lastModified: DATA_ZMIANY_TEKSTOW },
  { path: "/kontakt", lastModified: DATA_STARTU_STRONY },
  // Strona pod intencję „czy proces nadaje się do AI”, publikowana razem ze startem oceny na ocena.lessmanual.ai.
  { path: SCIEZKA_OCENY_PROCESU, lastModified: DATA_STRONY_OCENY },
  { path: "/blog", lastModified: null },
  { path: "/legal/regulamin", lastModified: "2026-12-18" },
  // Wersja 1.4 polityki (§ 4.13, ocena jednego procesu, wycena w 1 dzień roboczy) obowiązuje od 18.12.2026.
  { path: "/legal/polityka-prywatnosci", lastModified: "2026-12-22" },
  { path: "/legal/polityka-cookies", lastModified: DATA_STARTU_STRONY },
];
