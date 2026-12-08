import { describe, expect, it } from "vitest";
import { FAQ } from "@/content/site";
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
  it("has the eleven questions from TEKSTY v3", () => {
    expect(FAQ.items).toHaveLength(11);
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

  it("shows no amounts: Bartek 08.12 dropped the public price list, price comes in writing after the call", () => {
    const text = FAQ.items.map((item) => item.a).join("\n");
    expect(text.match(/\d[\d ]*\s?(zł|PLN)/g) ?? []).toEqual([]);
    expect(text).not.toMatch(/kilkunastu/);
  });
});
