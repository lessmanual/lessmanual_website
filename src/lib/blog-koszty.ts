// Wpisy o kosztach (grupa A z R2-SEO, 08.12.2026): niosą ponad połowę kliknięć z Google i zapytania „kto to robi”,
// a szablon wpisu nie linkował do systemów. Lista jest jawna, bo wpis „ile-kosztuje-artykul-seo” jest poza personą
// i R2 każe go nie wiązać z podstronami systemów.
export const WPISY_KOSZTOWE: readonly string[] = [
  // Adres bez roku od 15.12 (stary przekierowuje 301, next.config.ts).
  "ile-kosztuje-agent-ai",
  "ile-kosztuje-chatbot-ai-polska",
  "ile-kosztuje-chatbot-ai-firma-2026",
  "ile-kosztuje-wdrozenie-ai-2026",
];

export function czyWpisKosztowy(slug: string): boolean {
  return WPISY_KOSZTOWE.includes(slug);
}
