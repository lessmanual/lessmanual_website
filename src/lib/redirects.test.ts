import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { PRZEKIEROWANE_BLOG_SLUGS, WPIS_O_AGENCIE } from "./blog-przekierowane";

// Mapa 301 ze starej oferty na nowe systemy (11.11.2026) i z Fali 1 na hierarchię działów Fali 2 (01.01.2027).
async function redirectMap() {
  const rules = (await nextConfig.redirects?.()) ?? [];
  return rules;
}

function resolve(
  rules: Awaited<ReturnType<typeof redirectMap>>,
  pathname: string,
): string | undefined {
  for (const rule of rules) {
    const pattern = rule.source.replace(/\/:path\*$/, "(?:/.*)?");
    if (new RegExp(`^${pattern}$`).test(pathname)) return rule.destination;
  }
  return undefined;
}

describe("redirects from the retired offer pages", () => {
  // Spec budowy wymaga 301 (nie 308, które Next daje dla `permanent: true`), bo część narzędzi SEO
  // i starsze klienty HTTP traktują 301 jako jedyny pewny sygnał przeniesienia adresu.
  it("are all 301", async () => {
    const rules = await redirectMap();
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.every((rule) => "statusCode" in rule && rule.statusCode === 301)).toBe(true);
  });

  it.each([
    ["/oferta", "/systemy"],
    ["/oferta/hot-lead-catcher", "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi"],
    ["/oferta/content-machine", "/systemy/marketing/tresci-sklepu-pod-google"],
    ["/oferta/content-machine/cennik", "/systemy/marketing/tresci-sklepu-pod-google"],
    ["/oferta/seo-content", "/systemy/marketing/tresci-sklepu-pod-google"],
    ["/oferta/seo-content/x", "/systemy/marketing/tresci-sklepu-pod-google"],
    ["/oferta/pipeline-machine", "/systemy"],
    ["/oferta/ai-sdr", "/systemy"],
    ["/oferta/obsluga-klienta", "/blog/automatyzacja-obslugi-klienta-5-procesow"],
    ["/oferta/generator-ofert", "/blog/generator-ofert-agencja-marketingowa"],
    ["/oferta/indywidualne-wdrozenia", "/"],
    ["/oferta/cokolwiek-innego", "/systemy"],
    ["/systemy/wyszukiwanie-przetargow", "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi"],
    ["/systemy/tresci-sklepu", "/systemy/marketing/tresci-sklepu-pod-google"],
    ["/systemy/zapytania-ofertowe", "/systemy"],
    ["/systemy/odczyt-dokumentow", "/systemy/logistyka/odczyt-dokumentow"],
    ["/systemy/panel-firmy", "/systemy/operacje/panel-firmy"],
    ["/systemy/okazje-sprzedazowe-i-przetargi", "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi"],
    ["/systemy/tresci-sklepu-pod-google", "/systemy/marketing/tresci-sklepu-pod-google"],
    ["/ocena", "https://ocena.lessmanual.ai/?z=rolka"],
    ["/demo-hero", "/"],
    ["/demo-hero-final", "/"],
    ["/demo-layouts", "/"],
    ["/safedraft", "/"],
    ["/safedraft/cokolwiek", "/"],
    ["/ai-growth-opportunity-map", "/"],
    ["/ai-growth-opportunity-map/x/y", "/"],
    // Wpis kosztowy dostał adres bez roku (decyzja Bartka 13.12, wariant B): stary adres niesie 44% kliknięć bloga,
    // a dwie literówki Google pokazuje w Search Console jako 404.
    ["/blog/ile-kosztuje-agent-ai-cennik-2026", "/blog/ile-kosztuje-agent-ai"],
    ["/blog/ile-kosztuje-agenta-ai-cennik-2026", "/blog/ile-kosztuje-agent-ai"],
    ["/blog/ile-kgosztuje-agent-ai-cennik-2026", "/blog/ile-kosztuje-agent-ai"],
    // Literówka z Search Console (404) do wpisu o koszcie wdrożenia; treść wpisu bez zmian (CEO 13.12).
    ["/blog/ile-kosztuje-wdrozenie-ai-v-firmie-cennik-2026", "/blog/ile-kosztuje-wdrozenie-ai-2026"],
    // Cztery wpisy, których temat przejął „Co to jest agent AI?” (CMO, zgoda Bartka 28.12).
    ["/blog/agent-ai-vs-chatbot-vs-rpa-co-wybrac", "/blog/co-to-jest-agent-ai"],
    ["/blog/agent-ai-vs-automatyzacja-kiedy-firma-potrzebuje-agenta", "/blog/co-to-jest-agent-ai"],
    ["/blog/agentic-workflows-czym-sa-jak-wdrozyc", "/blog/co-to-jest-agent-ai"],
    ["/blog/jak-zbudowac-agenta-ai-bez-dzialu-it", "/blog/co-to-jest-agent-ai"],
  ])("sends %s to %s", async (from, to) => {
    expect(resolve(await redirectMap(), from)).toBe(to);
  });

  it("nie przekierowuje nowego adresu wpisu kosztowego, bo powstałaby pętla", async () => {
    expect(resolve(await redirectMap(), "/blog/ile-kosztuje-agent-ai")).toBeUndefined();
  });

  it("nie przekierowuje wpisu „Co to jest agent AI?”, bo powstałaby pętla", async () => {
    expect(resolve(await redirectMap(), `/blog/${WPIS_O_AGENCIE}`)).toBeUndefined();
  });

  it("nie przekierowuje nowych kanonicznych tras działów ani modułów Fali 2", async () => {
    const rules = await redirectMap();
    for (const sciezka of [
      "/systemy/logistyka",
      "/systemy/operacje",
      "/systemy/sprzedaz",
      "/systemy/recepcja",
      "/systemy/marketing",
      "/systemy/logistyka/odczyt-dokumentow",
      "/systemy/operacje/panel-firmy",
      "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
      "/systemy/marketing/tresci-sklepu-pod-google",
    ]) {
      expect(resolve(rules, sciezka), sciezka).toBeUndefined();
    }
  });

  it("lista ukrytych wpisów i przekierowania do wpisu o agencie to te same adresy", async () => {
    const zrodla = (await redirectMap())
      .filter((rule) => rule.destination === `/blog/${WPIS_O_AGENCIE}`)
      .map((rule) => rule.source.replace("/blog/", ""));
    expect([...zrodla].sort()).toEqual([...PRZEKIEROWANE_BLOG_SLUGS].sort());
  });
});
