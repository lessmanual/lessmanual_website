import { describe, expect, it } from "vitest";
import { PATHS, SYSTEMS } from "./site";
import { DZIALY, HOME_V4 } from "./home-v4";
import { PANEL_FIRMY, SYSTEMS_INDEX, SYSTEMY_DZIALOW, SYSTEM_PAGES, getSystemPage } from "./systemy";
import { bezTwardychSpacji, twardeSpacje } from "@/lib/twarde-spacje";

const BANNED = ["transformacja", "rewolucja", "innowacyjn", "agentic workflows", "Claude Code", "—"];
const START_SLUGS = [
  "odczyt-dokumentow",
  "okazje-sprzedazowe-i-przetargi",
  "panel-firmy",
  "tresci-sklepu-pod-google",
];

describe("system pages", () => {
  it("builds exactly the four START pages that site.ts links to, in card order", () => {
    const linked = SYSTEMS.cards.filter((card) => card.visible && card.pageHref).map((card) => card.slug);
    expect(SYSTEM_PAGES.map((page) => page.slug)).toEqual(linked);
    expect(SYSTEM_PAGES.map((page) => page.slug).sort()).toEqual([...START_SLUGS].sort());
  });

  it("has no page for retired or hidden slugs so the route can call notFound()", () => {
    for (const slug of ["zamowienia-sms", "zapytania-ofertowe", "wyszukiwanie-przetargow", "tresci-sklepu"]) {
      expect(getSystemPage(slug)).toBeUndefined();
    }
  });

  it("index lists every system from the home page, grouped by department, plus the panel on its own", () => {
    expect(SYSTEMY_DZIALOW.map((system) => system.dzial)).toEqual([...DZIALY]);
    for (const system of SYSTEMY_DZIALOW) {
      expect(system.nazwa).toBe(HOME_V4.dzialy.lista[system.dzial].nazwa);
      expect(system.tytul).toBe(HOME_V4.dzialy.lista[system.dzial].karty[0].tytul);
      expect(system.panelHref).toBe(`/#system-${system.dzial}`);
    }
    expect(PANEL_FIRMY.podstronaHref).toBe("/systemy/operacje/panel-firmy");
  });

  it("links to a description page only for departments that have one (Recepcja and Operacje link to the panel)", () => {
    const bezPodstrony = SYSTEMY_DZIALOW.filter((system) => system.podstronaHref === null).map((system) => system.dzial);
    expect(bezPodstrony).toEqual(["zamowienia", "telefony"]);
  });

  // Recepcja i Operacje: etykieta „Zbudujemy na Twoich danych” (Katalog Prawdy CSO 31.12.2026).
  it("marks Recepcja and Operacje as sample data only, the rest as working at clients", () => {
    const przedStartem = ["telefony", "zamowienia"];
    for (const system of SYSTEMY_DZIALOW) {
      expect(system.plakietka).toBe(przedStartem.includes(system.dzial) ? "Dane przykładowe" : HOME_V4.dzialy.plakietkaPokazu);
    }
    const operacje = SYSTEMY_DZIALOW.find((system) => system.dzial === "zamowienia");
    expect(operacje?.stan).toBe("Zbudujemy na Twoich danych");
  });

  it("uses the panel title from the home page as the H1 of a department page", () => {
    for (const page of SYSTEM_PAGES.filter((item) => item.dzial !== null)) {
      expect(page.h1).toBe(page.karta?.tytul);
    }
  });

  it("names the client one way and keeps system as the main word", () => {
    const text = bezTwardychSpacji(JSON.stringify(SYSTEM_PAGES.map((page) => [page.lead, page.problem, page.howItWorks, page.effect, page.faq])));
    expect(text).not.toMatch(/firm[ay] recyklingow/i);
    expect(text).not.toMatch(/\b[Bb]ot(a|owi|em|y|ów)?\b/);
    expect(text).not.toMatch(/\b[Aa]gent/);
  });

  it("writes every step of Jak działa as a full sentence without a trailing semicolon", () => {
    for (const page of SYSTEM_PAGES) {
      for (const step of page.howItWorks) {
        expect(step.endsWith(";")).toBe(false);
        expect(step.charAt(0)).toBe(step.charAt(0).toLocaleUpperCase("pl-PL"));
      }
    }
  });

  it("glues one-letter words to the next word in page text but leaves the Google title and description plain", () => {
    for (const page of SYSTEM_PAGES) {
      expect(page.lead).toBe(twardeSpacje(page.lead));
      expect(page.metaTitle).not.toContain(" ");
      expect(page.metaDescription).not.toContain(" ");
    }
  });

  it("keeps meta title within 60 characters and description within 155", () => {
    for (const page of [...SYSTEM_PAGES, SYSTEMS_INDEX]) {
      expect(page.metaTitle.length).toBeLessThanOrEqual(60);
      expect(page.metaDescription.length).toBeLessThanOrEqual(155);
    }
  });


  it("gives every page a lead, problem, how-it-works list, effect and FAQ", () => {
    for (const page of SYSTEM_PAGES) {
      expect(page.lead.length).toBeGreaterThan(0);
      expect(page.problem.length).toBeGreaterThan(0);
      expect(page.howItWorks.length).toBeGreaterThanOrEqual(3);
      expect(page.effect.length).toBeGreaterThan(0);
      expect(page.faq.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("has a canonical URL under www.lessmanual.ai/systemy/<dzial>/<modul>", () => {
    for (const page of SYSTEM_PAGES) {
      expect(page.url).toBe(`https://www.lessmanual.ai${page.path}`);
      expect(page.path).toMatch(new RegExp(`^/systemy/[a-z]+/${page.slug}$`));
    }
  });

  it("shows no amount in page FAQs: price is only 'kilkanaście tysięcy zł netto'", () => {
    const text = SYSTEM_PAGES.flatMap((page) => page.faq.map((item) => item.a)).join(" ");
    expect(text.match(/\d[\d ]*\s?zł/g)).toBeNull();
  });

  it("ties every page to the three entry paths from site.ts", () => {
    expect(PATHS.items.map((path) => path.id)).toEqual(["A", "B", "C"]);
  });

  it("does not use banned words", () => {
    const text = JSON.stringify([SYSTEM_PAGES.map((page) => [page.h1, page.lead, page.problem, page.howItWorks, page.effect, page.faq, page.metaTitle, page.metaDescription]), SYSTEMS_INDEX]);
    for (const word of BANNED) {
      expect(text).not.toContain(word);
    }
  });
});
