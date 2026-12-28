/** Wpis „Co to jest agent AI?”, który przejął temat czterech starszych wpisów (CMO, zgoda Bartka 28.12.2026). */
export const WPIS_O_AGENCIE = "co-to-jest-agent-ai";

/**
 * Wpisy z 301 w next.config.ts, które zostają w bazie jako opublikowane. Bez tej listy mapa witryny i lista bloga
 * dalej pokazywałyby adresy, które przekierowują. Zgodność z next.config.ts pilnuje redirects.test.ts.
 */
export const PRZEKIEROWANE_BLOG_SLUGS: readonly string[] = [
  "agent-ai-vs-chatbot-vs-rpa-co-wybrac",
  "agent-ai-vs-automatyzacja-kiedy-firma-potrzebuje-agenta",
  "agentic-workflows-czym-sa-jak-wdrozyc",
  "jak-zbudowac-agenta-ai-bez-dzialu-it",
];

export function czyPrzekierowanyWpis(slug: string): boolean {
  return PRZEKIEROWANE_BLOG_SLUGS.includes(slug);
}
