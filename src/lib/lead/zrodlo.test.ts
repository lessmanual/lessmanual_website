import { describe, expect, it } from "vitest";
import { kanalZrodla, stronaWejscia } from "./zrodlo";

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

// Ścieżkę pisze odwiedzający albo autor linku, a trafia ona do CRM i maila do Bartka. Adres e-mail czy numer telefonu
// w linku (`/x/jan@firma.pl`) nie może przejść do karty leada jako „pierwsza podstrona” (QA polityki 12.12, uwaga 6).
describe("pierwsza podstrona bez danych osobowych", () => {
  it.each([
    ["/oferta/jan.kowalski@firma.pl", "/oferta/[e-mail]"],
    ["/oferta/jan.kowalski%40firma.pl", "/oferta/[e-mail]"],
    // Cały segment z „@” znika: nie zgadujemy, gdzie kończy się adres.
    ["/x/kontakt-jan@firma.pl-pilne/dalej", "/x/[e-mail]/dalej"],
    ["/tel/600123456", "/tel/[numer]"],
    ["/tel/%2B48%20600%20123%20456", "/tel/[numer]"],
    ["/tel/600-123-456", "/tel/[numer]"],
    ["/pesel/90010112345", "/pesel/[numer]"],
  ])("%s zapisuje jako %s", (surowa, oczekiwana) => {
    expect(stronaWejscia(surowa)).toBe(oczekiwana);
  });

  it.each([
    "/blog/ile-kosztuje-wdrozenie-ai-2026",
    "/blog/podsumowanie-2026-12-12",
    "/systemy/odczyt-dokumentow",
    "/",
    "/blog/325-dokumentow",
  ])("zwykła ścieżka %s zostaje bez zmian", (sciezka) => {
    expect(stronaWejscia(sciezka)).toBe(sciezka);
  });

  it("drugi przebieg (serwer po przeglądarce) daje ten sam wynik", () => {
    const raz = stronaWejscia("/tel/%2B48%20600%20123%20456/a@b.pl");
    expect(raz).toBe("/tel/[numer]/[e-mail]");
    expect(stronaWejscia(raz)).toBe(raz);
  });
});
