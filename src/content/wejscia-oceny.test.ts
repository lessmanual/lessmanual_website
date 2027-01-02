import { describe, expect, it } from "vitest";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import { HOME_V4 } from "./home-v4";
import { EKRAN_WCZESNIE } from "./formularz";
import { SCIEZKA_OCENY_PROCESU } from "./ocena-procesu";
import { ADRES_OCENY, WEJSCIA_OCENY, adresOceny } from "./wejscia-oceny";

// Lejek wariant B (decyzja Bartka 18.12): S01 zapisuje `z` w ocenie i w CRM, a lejek liczy wejścia po tej wartości.
// Link bez `z` albo z literówką trafiłby do CRM jako „brak” albo „inne” i tabela lejka by kłamała.
function znacznik(adres: string): string | null {
  const url = new URL(adres);
  return url.origin === ADRES_OCENY ? url.searchParams.get("z") : null;
}

describe("wejścia do oceny ze strony", () => {
  it("każde zewnętrzne wejście na subdomenę oceny ma własny znacznik z listy S01", () => {
    const adresy = {
      "strona-hero": HOME_V4.hero.linkOceny.href,
      "strona-dzialy": HOME_V4.przejscie.kartaOceny.href,
      "formularz-wczesnie": EKRAN_WCZESNIE.linkOceny.href,
    };
    for (const [oczekiwany, adres] of Object.entries(adresy)) {
      expect(znacznik(adres), oczekiwany).toBe(oczekiwany);
      expect(WEJSCIA_OCENY).toContain(oczekiwany);
    }
  });

  it("menu prowadzi do oceny na głównej domenie (/narzedzia/ocena) w grupie Demo i narzędzia", () => {
    const demoNarzedzia = HOME_V4.nav.pozycje.find((p) => bezTwardychSpacji(p.label) === "Demo i narzędzia");
    const podpozycje = demoNarzedzia && "podpozycje" in demoNarzedzia ? demoNarzedzia.podpozycje : [];
    const linkOceny = podpozycje.find((sub) => sub.href === "/narzedzia/ocena");
    expect(linkOceny?.label).toBe("Sprawdź swoją pracę");
  });

  it("pytanie FAQ o ocenę linkuje stronę pod GEO, a odpowiedź odróżnia ocenę od płatnej Mapy", () => {
    const pytanie = HOME_V4.faq.pytania.find((p) => p.id === "ocena-pracy");
    expect(pytanie && "link" in pytanie ? pytanie.link.href : null).toBe(SCIEZKA_OCENY_PROCESU);
    expect(pytanie?.a).toContain("bez opłat");
    expect(pytanie?.a).toContain("Mapa jest płatna");
  });

  it("adres oceny ma format, który czyta strona S01 (`?z=` w zapytaniu)", () => {
    expect(adresOceny("geo")).toBe("https://ocena.lessmanual.ai/?z=geo");
  });
});
