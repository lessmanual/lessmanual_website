import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPayload, KEY, KEY_LOCATION, parseSitemap } from "../../scripts/indexnow.mjs";

describe("IndexNow (scripts/indexnow.mjs)", () => {
  // Bing sprawdza, czy plik pod keyLocation zawiera dokładnie ten klucz; rozjazd = zgłoszenie odrzucone po cichu.
  it("klucz w skrypcie to klucz z pliku w public/", () => {
    const plik = readFileSync(path.join(process.cwd(), `public/${KEY}.txt`), "utf-8").trim();
    expect(plik).toBe(KEY);
    expect(KEY_LOCATION).toBe(`https://www.lessmanual.ai/${KEY}.txt`);
  });

  it("buduje ładunek z unikalnych adresów hosta strony", () => {
    const payload = buildPayload(["https://www.lessmanual.ai/faq", "https://www.lessmanual.ai/faq"]);
    expect(payload.urlList).toEqual(["https://www.lessmanual.ai/faq"]);
    expect(payload.host).toBe("www.lessmanual.ai");
  });

  it("odrzuca adres spoza hosta i pustą listę", () => {
    expect(() => buildPayload(["https://example.com/x"])).toThrow(/spoza/);
    expect(() => buildPayload([])).toThrow(/Brak adresów/);
  });

  it("czyta adresy z mapy witryny", () => {
    const xml = "<urlset><url><loc>https://www.lessmanual.ai</loc></url><url><loc>https://www.lessmanual.ai/faq</loc></url></urlset>";
    expect(parseSitemap(xml)).toEqual(["https://www.lessmanual.ai", "https://www.lessmanual.ai/faq"]);
  });
});
