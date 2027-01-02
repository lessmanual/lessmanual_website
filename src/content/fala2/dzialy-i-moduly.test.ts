import { describe, expect, it } from "vitest";
import {
  DZIALY_FALA2,
  FALA2_ETYKIETY_UI,
  MODULY_FALA2,
  STRONA_KOSZTOWA_FALA2,
  WSZYSTKIE_URLE_FALA2_CZESC_A,
  getDzialFala2,
  getModulFala2,
  getModulyDzialu,
  type EtykietaPrawdy,
} from "./dzialy-i-moduly";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

const DOZWOLONE_ETYKIETY: readonly EtykietaPrawdy[] = [
  "Działa u klientów",
  "Pracuje u nas codziennie",
  "Zbudujemy na Twoich danych",
];

const OCZEKIWANE_DZIALY = ["logistyka", "operacje", "sprzedaz", "recepcja", "marketing"] as const;

const OCZEKIWANE_MODULY = [
  "/systemy/logistyka/odczyt-dokumentow",
  "/systemy/logistyka/awizacja-przywozow",
  "/systemy/logistyka/gieldy-transportowe-timocom-transeu",
  "/systemy/operacje/zamowienia-z-maili-subiekt-gt",
  "/systemy/operacje/integracja-comarch-optima",
  "/systemy/operacje/integracja-enova365",
  "/systemy/operacje/archiwum-korespondencji",
  "/systemy/operacje/panel-firmy",
  "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
  "/systemy/sprzedaz/transkrypcja-spotkan-i-notatki-do-crm",
  "/systemy/sprzedaz/automatyzacja-ofert-b2b",
  "/systemy/recepcja/agent-glosowy-ai-recepcja",
  "/systemy/marketing/tresci-sklepu-pod-google",
] as const;

function liczSlowa(tekst: string): number {
  return bezTwardychSpacji(tekst)
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

const CALY_TEKST_PUBLICZNY = bezTwardychSpacji(
  JSON.stringify([DZIALY_FALA2, MODULY_FALA2, STRONA_KOSZTOWA_FALA2, FALA2_ETYKIETY_UI]),
);

describe("Fala 2: 5 działów, 13 modułów i strona kosztowa (19 pozycji)", () => {
  it("ma dokładnie 5 działów, 13 modułów i 1 stronę kosztową (razem 19 unikalnych URL-i)", () => {
    expect(DZIALY_FALA2).toHaveLength(5);
    expect(MODULY_FALA2).toHaveLength(13);
    expect(STRONA_KOSZTOWA_FALA2.path).toBe("/ile-kosztuje-system-ai");
    expect(WSZYSTKIE_URLE_FALA2_CZESC_A).toHaveLength(19);
    expect(new Set(WSZYSTKIE_URLE_FALA2_CZESC_A).size).toBe(19);
  });

  it("utrzymuje kolejność 5 działów z Master Planu CEO oraz dokładne ścieżki 13 modułów", () => {
    expect(DZIALY_FALA2.map((d) => d.slug)).toEqual([...OCZEKIWANE_DZIALY]);
    expect(MODULY_FALA2.map((m) => m.path)).toEqual([...OCZEKIWANE_MODULY]);
    for (const dzial of DZIALY_FALA2) {
      expect(getDzialFala2(dzial.slug)).toEqual(dzial);
      expect(getModulyDzialu(dzial.slug).length).toBeGreaterThanOrEqual(1);
    }
    for (const modul of MODULY_FALA2) {
      expect(getModulFala2(modul.dzialSlug, modul.slug)).toEqual(modul);
    }
  });

  it("nie zawiera żadnego em-dasha (—)", () => {
    expect(CALY_TEKST_PUBLICZNY).not.toContain("—");
  });

  it("nie zawiera nazw NDA partnera, jego branż ani wykluczonych klientów (967/50+ wyłącznie anonimowo w Sprzedaży)", () => {
    const zakazaneNdaIWykluczone = [
      /\bWedel\b/i,
      /\bRenault\b/i,
      /\bVolvo\b/i,
      /\bDentsu\b/i,
      /\bHumaneva\b/i,
      /\bSkuzaAI\b/i,
      /motoryzac/i,
      /dealer/i,
      /\bBP2\b/i,
      /\bD2C\b/i,
      /WęgielSklep/i,
      /Pain\s*Clinic/i,
      /\bMedfile\b/i,
    ];

    for (const wzorzec of zakazaneNdaIWykluczone) {
      expect(CALY_TEKST_PUBLICZNY).not.toMatch(wzorzec);
    }

    const sprzedaz = getDzialFala2("sprzedaz");
    const okazje = getModulFala2("sprzedaz", "okazje-sprzedazowe-i-przetargi");
    const tekstSprzedazy = bezTwardychSpacji(JSON.stringify([sprzedaz, okazje]));
    expect(tekstSprzedazy).toContain("967 firm");
    expect(tekstSprzedazy).toContain("ponad 50");
    expect(tekstSprzedazy).not.toMatch(/samochod|motoryzac|dealer/i);
  });

  it("nie ujawnia nazw klientów bezpośrednich (Karat, VIVA, Karoń) przed pisemną zgodą", () => {
    const nazwyKlientow = [
      /\bKarat\b/i,
      /\bVIVA\b/i,
      /Karoń/i,
      /Karallus/i,
      /Pietrasik/i,
      /smd-led/i,
      /profil-led/i,
    ];

    for (const wzorzec of nazwyKlientow) {
      expect(CALY_TEKST_PUBLICZNY).not.toMatch(wzorzec);
    }
  });

  it("nie zawiera kodów wewnętrznych (S01, S02, S03, S05, W01) ani zakazanych buzzwordów", () => {
    const zakazaneWewnetrzne = [
      /\bS01\b/,
      /\bS02\b/,
      /\bS03\b/,
      /\bS05\b/,
      /\bW01\b/,
      /agentic workflows/i,
      /Claude Code/i,
      /transformacj/i,
      /rewolucj/i,
      /innowacyjn/i,
    ];

    for (const wzorzec of zakazaneWewnetrzne) {
      expect(CALY_TEKST_PUBLICZNY).not.toMatch(wzorzec);
    }
  });

  it("nie zawiera starych cen (3 500, 185 zł, 6 900 zł) ani konkretnych kwot w zł", () => {
    const zakazaneCeny = [
      /3\s*500/,
      /185\s*zł/i,
      /6\s*900/,
      /\d[\d\s]*\s*zł/i,
    ];

    for (const wzorzec of zakazaneCeny) {
      expect(CALY_TEKST_PUBLICZNY).not.toMatch(wzorzec);
    }
  });

  it("utrzymuje pierwsze 50 słów pod H1 w limicie do 55 słów dla wszystkich 19 stron", () => {
    const wszystkie = [
      ...DZIALY_FALA2.map((d) => ({ path: d.path, pierwsze50Slow: d.pierwsze50Slow })),
      ...MODULY_FALA2.map((m) => ({ path: m.path, pierwsze50Slow: m.pierwsze50Slow })),
      { path: STRONA_KOSZTOWA_FALA2.path, pierwsze50Slow: STRONA_KOSZTOWA_FALA2.pierwsze50Slow },
    ];

    expect(wszystkie).toHaveLength(19);
    for (const pozycja of wszystkie) {
      const slowa = liczSlowa(pozycja.pierwsze50Slow);
      expect(slowa, `${pozycja.path} ma ${slowa} słów`).toBeGreaterThanOrEqual(35);
      expect(slowa, `${pozycja.path} ma ${slowa} słów`).toBeLessThanOrEqual(55);
    }
  });

  it("przypisuje poprawne etykiety prawdy i pilnuje braku liczb produkcyjnych przy 'Zbudujemy na Twoich danych'", () => {
    for (const dzial of DZIALY_FALA2) {
      expect(DOZWOLONE_ETYKIETY).toContain(dzial.etykietaPrawdy);
      if (dzial.etykietaPrawdy === "Zbudujemy na Twoich danych") {
        expect(dzial.dowody).toHaveLength(0);
      } else {
        expect(dzial.dowody.length).toBeGreaterThan(0);
      }
    }

    for (const modul of MODULY_FALA2) {
      expect(DOZWOLONE_ETYKIETY).toContain(modul.etykietaPrawdy);
      if (modul.etykietaPrawdy === "Zbudujemy na Twoich danych") {
        expect(modul.dowody).toHaveLength(0);
      } else {
        expect(modul.dowody.length).toBeGreaterThan(0);
      }
    }
  });

  it("pilnuje długości metaTitle (<= 60), metaDescription (<= 155) i braku NBSP w metadanych", () => {
    const metadane = [
      ...DZIALY_FALA2,
      ...MODULY_FALA2,
      STRONA_KOSZTOWA_FALA2,
    ];

    for (const item of metadane) {
      expect(item.metaTitle.length, item.path).toBeLessThanOrEqual(60);
      expect(item.metaDescription.length, item.path).toBeLessThanOrEqual(155);
      expect(item.metaTitle, item.path).not.toContain("\u00A0");
      expect(item.metaDescription, item.path).not.toContain("\u00A0");
    }
  });

  it("kieruje CTA do /#formularz z parametrem systemu oraz spina narzędzia na stronie kosztowej", () => {
    for (const dzial of DZIALY_FALA2) {
      expect(dzial.ctaHref).toBe(`/?system=${dzial.slug}#formularz`);
      expect(dzial.faq.length).toBeGreaterThanOrEqual(3);
    }

    for (const modul of MODULY_FALA2) {
      expect(modul.ctaHref).toBe(`/?system=${modul.slug}#formularz`);
      expect(modul.jakDziala.length).toBeGreaterThanOrEqual(4);
      expect(modul.czegoNieZrobi.length).toBeGreaterThanOrEqual(3);
      expect(modul.faq.length).toBeGreaterThanOrEqual(3);
    }

    expect(bezTwardychSpacji(STRONA_KOSZTOWA_FALA2.zdanieKosztowe)).toBe(
      "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
    );
    expect(STRONA_KOSZTOWA_FALA2.rozliczenie.transze.map((t) => t.procent)).toEqual(["35%", "35%", "30%"]);
    expect(bezTwardychSpacji(STRONA_KOSZTOWA_FALA2.opieka.tytul)).toContain("do 3 systemów");
    expect(STRONA_KOSZTOWA_FALA2.narzedzia.map((n) => n.href)).toEqual([
      "/narzedzia/kalkulator-zwrotu",
      "/narzedzia/ocena",
    ]);
  });
});
