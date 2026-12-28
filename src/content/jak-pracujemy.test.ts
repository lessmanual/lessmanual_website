import { describe, expect, it } from "vitest";
import { HOME_V4 } from "./home-v4";
import { JAK_PRACUJEMY, SCIEZKA_JAK_PRACUJEMY } from "./jak-pracujemy";
import { FAQ } from "./site";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

describe("strona /jak-pracujemy", () => {
  it("odpowiada w kolejności zapowiedzianej w H1: czas, model AI, dane, programy", () => {
    expect(JAK_PRACUJEMY.skrot.punkty.map((p) => p.id)).toEqual(["czas", "model-ai", "dane", "programy"]);
  });

  // Sprawdzone 22.12: na produkcji działa SharePoint, Outlooka nie ma u żadnego klienta.
  it("nie obiecuje Outlooka i mówi wprost, co dopiero czeka na start", () => {
    expect(JSON.stringify([JAK_PRACUJEMY, HOME_V4])).not.toMatch(/outlook/i);
    expect(JAK_PRACUJEMY.programy.karty.filter((k) => !k.dziala).map((k) => k.nazwa)).toEqual([
      "Medfile",
      "Subiekt GT",
      "Comarch ERP Optima",
    ]);
  });

  // Paczka CMO 28.12: Subiekt i Optima są sprawdzone tylko na wersji testowej, a inFakt działa u nas, nie u klienta.
  it("przy trzech polskich programach mówi, gdzie połączenie naprawdę działa", () => {
    const stany = Object.fromEntries(JAK_PRACUJEMY.programy.karty.map((k) => [k.nazwa, bezTwardychSpacji(k.stan)]));
    expect(stany.inFakt).toBe("Działa w naszej firmie");
    expect(stany["Subiekt GT"]).toBe("Sprawdzone na wersji testowej");
    expect(stany["Comarch ERP Optima"]).toBe("Sprawdzone na wersji testowej");
  });

  // Google ucina dłuższe wpisy, a twarda spacja w wynikach nic nie daje.
  it("ma tytuł do 60 i opis do 160 znaków, bez twardych spacji", () => {
    expect(JAK_PRACUJEMY.metaTitle.length).toBeLessThanOrEqual(60);
    expect(JAK_PRACUJEMY.metaDescription.length).toBeLessThanOrEqual(160);
    expect(JAK_PRACUJEMY.metaTitle + JAK_PRACUJEMY.metaDescription).not.toContain("\u00a0");
  });

  it("nie ma kwot ani długich myślników (decyzja Bartka 08.12: bez cennika jawnego)", () => {
    const tekst = JSON.stringify(JAK_PRACUJEMY);
    expect(tekst).not.toMatch(/\d\s*(zł|PLN|EUR|€)/);
    expect(tekst).not.toMatch(/[\u2013\u2014]/);
  });
});

// Teksty linków w home-v4.ts to literały (home-v4 nie może importować tej strony), więc rozjazd złapie dopiero test.
describe("linki do /jak-pracujemy", () => {
  it("stoi w stopce w kolumnie Współpraca", () => {
    expect(HOME_V4.stopka.wspolpraca).toContainEqual({ label: "Jak pracujemy", href: SCIEZKA_JAK_PRACUJEMY });
  });

  it("we Współpracy na głównej i na /faq przy pytaniu o czas uruchomienia ma tekst równy H1 strony", () => {
    const oczekiwany = { tekst: JAK_PRACUJEMY.h1, href: SCIEZKA_JAK_PRACUJEMY };
    expect(HOME_V4.wspolpraca.linkJakPracujemy).toEqual(oczekiwany);
    const pytanie = FAQ.items.find((p) => p.q === "Ile trwa uruchomienie pierwszego systemu?");
    expect(pytanie && "link" in pytanie ? pytanie.link : null).toEqual(oczekiwany);
  });
});
