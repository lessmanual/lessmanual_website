import { describe, expect, it } from "vitest";
import { kanalZrodla } from "./zrodlo";

describe("kanał zgłoszenia", () => {
  it("utm_source wygrywa nad stroną odsyłającą, bo to świadomie oznaczony link", () => {
    expect(kanalZrodla("Newsletter", "https://www.google.com/")).toBe("newsletter");
  });

  it.each([
    ["https://chatgpt.com/", "chatgpt.com"],
    ["https://www.perplexity.ai/search?q=x", "perplexity.ai"],
    ["https://gemini.google.com/app", "gemini.google.com"],
    ["https://www.google.com/", "google"],
    // Przeglądarka wysyła od 12.12 sam origin (bez końcowego „/”), zrodlo-wejscia.ts.
    ["https://www.google.com", "google"],
    ["https://www.linkedin.com", "linkedin"],
    ["https://www.google.pl/search?q=x", "google"],
    ["https://www.linkedin.com/feed/", "linkedin"],
    ["https://lnkd.in/abc", "linkedin"],
    ["https://www.example.org/strona", "example.org"],
  ])("strona odsyłająca %s to kanał %s", (referrer, kanal) => {
    expect(kanalZrodla(null, referrer)).toBe(kanal);
  });

  it("wejście z własnej domeny, pusty referrer i śmieci nie dają kanału", () => {
    expect(kanalZrodla(null, "https://www.lessmanual.ai/systemy")).toBeNull();
    expect(kanalZrodla(null, "")).toBeNull();
    expect(kanalZrodla(null, "to nie jest adres")).toBeNull();
    expect(kanalZrodla("   ", null)).toBeNull();
  });

  it("utm_source jest czyszczony ze znaków spoza [a-z0-9._-] i skracany, bo trafia do kolumny source w CRM", () => {
    expect(kanalZrodla("Moj Kanał;DROP", null)).toBe("moj-kana-drop");
    expect(kanalZrodla("a".repeat(100), null)).toHaveLength(40);
  });
});
