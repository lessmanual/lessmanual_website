import { describe, expect, it } from "vitest";
import { HOME_V4 } from "@/content/home-v4";
import { FAQ } from "@/content/site";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import { generateFaqPageSchema } from "@/lib/schema";

// Stare nazwy produktów i ceny z poprzedniej oferty nie mogą wracać do FAQ (strona v3, 11.11.2026).
const FORBIDDEN = [
  "Pipeline Machine",
  "Content Machine",
  "Hot Lead Catcher",
  "STARTER",
  "GROWTH",
  "Claude Code",
  "agentic workflows",
  "transformacja",
  "rewolucja",
  "innowacyjn",
  "—",
];

describe("FAQ public copy", () => {
  // N1 (QA 10.12 runda 2): /faq ma jedno źródło z główną, więc zaczyna się od wszystkich jej pytań, a dalej idą tylko
  // te, których temat na głównej nie stoi. Żadne pytanie nie występuje dwa razy.
  it("starts with every question from the home page and repeats none", () => {
    const glowna = HOME_V4.faq.pytania.map((p) => bezTwardychSpacji(p.q));
    const faq = FAQ.items.map((p) => bezTwardychSpacji(p.q));
    expect(faq.slice(0, glowna.length)).toEqual(glowna);
    expect(faq.length).toBeGreaterThan(glowna.length);
    expect(new Set(faq).size).toBe(faq.length);
  });

  it("exposes every question and answer in the FAQPage schema", () => {
    const schema = generateFaqPageSchema(FAQ.items);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(FAQ.items.length);
    FAQ.items.forEach((item, index) => {
      expect(schema.mainEntity[index]?.name).toBe(item.q);
      expect(schema.mainEntity[index]?.acceptedAnswer.text).toBe(item.a);
    });
  });

  it("does not mention old products, banned words or em-dash", () => {
    const text = FAQ.items.map((item) => `${item.q} ${item.a}`).join("\n");
    for (const phrase of FORBIDDEN) {
      expect(text).not.toContain(phrase);
    }
  });

  // Bartek 08.12: bez cennika jawnego. Bartek 12.12: jedyny wyjątek to jedno zdanie „od kilkunastu tys. zł netto”
  // (to samo co przy pytaniu o budżet w formularzu i we wpisach kosztowych), w jednym pytaniu FAQ.
  it("shows no amounts except the single agreed sentence about the first system", () => {
    const text = FAQ.items.map((item) => item.a).join("\n");
    expect(text.match(/\d[\d ]*\s?(zł|PLN)/g) ?? []).toEqual([]);
    expect(text.match(/kilkunastu/g) ?? []).toHaveLength(1);
    expect(text).toContain("Pierwszy system zwykle kosztuje od kilkunastu tys. zł netto.");
  });
});
