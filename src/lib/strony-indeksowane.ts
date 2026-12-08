import { SYSTEM_PAGES } from "@/content/systemy";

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
  { path: "", lastModified: "2026-12-08" },
  { path: "/systemy", lastModified: "2026-11-27" },
  ...SYSTEM_PAGES.map((page) => ({ path: page.path, lastModified: "2026-11-27" })),
  { path: "/o-nas", lastModified: "2026-11-11" },
  { path: "/faq", lastModified: "2026-11-27" },
  { path: "/kontakt", lastModified: "2026-12-08" },
  { path: "/blog", lastModified: null },
  { path: "/legal/regulamin", lastModified: "2026-11-30" },
  { path: "/legal/polityka-prywatnosci", lastModified: "2026-11-30" },
  { path: "/legal/polityka-cookies", lastModified: "2026-11-30" },
  { path: "/informacja-kontakt-b2b", lastModified: "2026-11-30" },
];
