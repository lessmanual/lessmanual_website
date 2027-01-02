import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";
import {
  AI_OS_PAGE,
  CASE_STUDIES,
  POROWNANIA,
  POROWNANIE_INDEX,
  WDROZENIA_INDEX,
  getCaseStudy,
  getPorownanie,
} from "./wdrozenia-i-porownania";

const EXPECTED_CASE_STUDY_SLUGS = [
  "wyszukiwarka-firm-dla-50-handlowcow",
  "odczyt-dokumentow-i-przywozy-recykling",
  "automatyzacja-spedycji-timocom-trans-eu",
  "panel-spraw-i-przetargow-dla-handlowcow",
  "od-jednego-procesu-do-8-systemow-recykling",
  "tresci-seo-sklep-led-google",
  "agent-tresci-seo-agencja",
];

const EXPECTED_COMPARISON_SLUGS = [
  "system-ai-na-miare-czy-gotowy-chatbot",
  "agencja-ai-czy-wlasny-programista",
  "agent-ai-czy-klasyczna-automatyzacja",
  "automatyzacja-ai-czy-zatrudnienie-pracownika",
];

const ALL_PUBLIC_TEXT = bezTwardychSpacji(
  JSON.stringify([WDROZENIA_INDEX, CASE_STUDIES, AI_OS_PAGE, POROWNANIE_INDEX, POROWNANIA]),
);

describe("Fala 2: 7 Case Studies, AI-OS i 4 porównania X vs Y", () => {
  it("contains exactly 7 case studies with the expected slugs and canonical URLs", () => {
    expect(CASE_STUDIES).toHaveLength(7);
    expect(CASE_STUDIES.map((item) => item.slug)).toEqual(EXPECTED_CASE_STUDY_SLUGS);
    for (const item of CASE_STUDIES) {
      expect(item.path).toBe(`/wdrozenia/${item.slug}`);
      expect(item.url).toBe(`https://www.lessmanual.ai/wdrozenia/${item.slug}`);
      expect(item.etykietaPrawdy).toBe("Działa u klientów");
      expect(getCaseStudy(item.slug)?.slug).toBe(item.slug);
    }
    expect(getCaseStudy("nieistniejacy-slug")).toBeUndefined();
  });

  it("gives every case study all 4 required blocks and honest limits", () => {
    for (const item of CASE_STUDIES) {
      expect(item.coBolaloPrzed.punkty.length).toBeGreaterThanOrEqual(3);
      expect(item.jakDzialaWewnatrz.kroki.length).toBeGreaterThanOrEqual(4);
      expect(item.twardeLiczby.metryki.length).toBeGreaterThanOrEqual(5);
      expect(item.twardeLiczby.czegoNieZrobi.length).toBeGreaterThanOrEqual(3);
      expect(item.cta.naglowek.length).toBeGreaterThan(10);
      expect(item.kluczoweLiczby.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("contains verified production facts for all 7 case studies", () => {
    const cs0Item = getCaseStudy("wyszukiwarka-firm-dla-50-handlowcow");
    const cs0 = bezTwardychSpacji(JSON.stringify(cs0Item));
    const cs0Body = bezTwardychSpacji(JSON.stringify({ ...cs0Item, powiazane: [] }));
    expect(cs0).toContain("967 firm");
    expect(cs0).toContain("ponad 50");
    expect(cs0).toContain("12.10");
    expect(cs0).toContain("klient pod NDA");
    expect(cs0Body).not.toMatch(/recykling|samochod|motoryzac|dealer/i);

    const cs1 = bezTwardychSpacji(JSON.stringify(getCaseStudy("odczyt-dokumentow-i-przywozy-recykling")));
    expect(cs1).toContain("330 PZ");
    expect(cs1).toContain("1 019");
    expect(cs1).toContain("25 awizacji");
    expect(cs1).toContain("19 przyjętych");
    expect(cs1).toContain("476 testów");
    expect(cs1).toContain("20 dni");
    expect(cs1).toContain("15 dni");
    expect(cs1).toContain("25 pism");

    const cs2 = bezTwardychSpacji(JSON.stringify(getCaseStudy("automatyzacja-spedycji-timocom-trans-eu")));
    expect(cs2).toContain("88 relacji");
    expect(cs2).toContain("co 5 minut");
    expect(cs2).toContain("344 824");
    expect(cs2).toContain("7 wygranych");
    expect(cs2).toContain("6 ogłoszeń");
    expect(cs2).toContain("Trans.eu");

    const cs3 = bezTwardychSpacji(JSON.stringify(getCaseStudy("panel-spraw-i-przetargow-dla-handlowcow")));
    expect(cs3).toContain("310 spraw");
    expect(cs3).toContain("57 kontaktów");
    expect(cs3).toContain("40 próśb o ofertę");
    expect(cs3).toContain("182");
    expect(cs3).toContain("96 przetargów");
    expect(cs3).toContain("78%");

    const cs4 = bezTwardychSpacji(JSON.stringify(getCaseStudy("od-jednego-procesu-do-8-systemow-recykling")));
    expect(cs4).toContain("8 systemów");
    expect(cs4).toContain("12 miesięcy");
    expect(cs4).toContain("dwóch spółkach");

    const cs5 = bezTwardychSpacji(JSON.stringify(getCaseStudy("tresci-seo-sklep-led-google")));
    expect(cs5).toContain("9 843");
    expect(cs5).toContain("233");
    expect(cs5).toContain("19,0%");
    expect(cs5).toContain("2 cytowania");

    const cs6 = bezTwardychSpacji(JSON.stringify(getCaseStudy("agent-tresci-seo-agencja")));
    expect(cs6).toContain("87 zleceń");
    expect(cs6).toContain("0 błędów");
    expect(cs6).toContain("175+");
    expect(cs6).toContain("2 370 słów");
    expect(cs6).toContain("16 784 znaki");
    expect(cs6).toContain("194 testy");
    expect(cs6).toContain("Google Docs");
    expect(cs6).toContain("DOCX");
  });

  it("configures the AI-OS page with 3 strong daily systems, zero uczciwaUwaga, and human gate", () => {
    expect(AI_OS_PAGE.path).toBe("/ai-os-jak-pracujemy-codziennie");
    expect(AI_OS_PAGE.url).toBe("https://www.lessmanual.ai/ai-os-jak-pracujemy-codziennie");
    expect(AI_OS_PAGE.etykietaPrawdy).toBe("Pracuje u nas codziennie");
    expect(AI_OS_PAGE.systemy.map((s) => s.id)).toEqual([
      "monitoring-645",
      "asystent-poczty",
      "straznik-finansow",
    ]);
    expect(AI_OS_PAGE.bramkaZasady.length).toBeGreaterThanOrEqual(4);

    const aiOsText = bezTwardychSpacji(JSON.stringify(AI_OS_PAGE));
    expect(aiOsText).toContain("16 systemów");
    expect(aiOsText).toContain("6:45");
    expect(aiOsText).toContain("0 postojów");
    expect(aiOsText).toContain("378 spraw");
    expect(aiOsText).toContain("842 testy");
    expect(aiOsText).toContain("130 operacji");
    expect(aiOsText).toContain("2 groszy");
    expect(aiOsText).not.toContain("uczciwaUwaga");
    expect(aiOsText).not.toContain("ocena-procesu");
    expect(aiOsText).not.toContain("research-sygnalow");
    expect(aiOsText).not.toContain("0 odpowiedzi");
    expect(aiOsText).not.toContain("13 wejść");
    expect(aiOsText).not.toContain("nie zadziałało od razu");
  });

  it("contains exactly 4 honest X vs Y comparisons with flaws for BOTH options", () => {
    expect(POROWNANIA).toHaveLength(4);
    expect(POROWNANIA.map((item) => item.slug)).toEqual(EXPECTED_COMPARISON_SLUGS);

    for (const item of POROWNANIA) {
      expect(item.path).toBe(`/porownanie/${item.slug}`);
      expect(item.url).toBe(`https://www.lessmanual.ai/porownanie/${item.slug}`);
      expect(getPorownanie(item.slug)?.slug).toBe(item.slug);
      expect(item.kryteria.length).toBeGreaterThanOrEqual(6);
      expect(item.wadyOpcjiA.punkty.length).toBeGreaterThanOrEqual(3);
      expect(item.wadyOpcjiB.punkty.length).toBeGreaterThanOrEqual(3);
      expect(item.kiedyWybracA.punkty.length).toBeGreaterThanOrEqual(3);
      expect(item.kiedyWybracB.punkty.length).toBeGreaterThanOrEqual(3);
      expect(item.pierwsze50Slow.split(/\s+/).length).toBeLessThanOrEqual(60);
    }

    expect(getPorownanie("nieistniejace")).toBeUndefined();
    expect(ALL_PUBLIC_TEXT).not.toMatch(/najlepsz[aey] firm[aey]|lider rynku|#1/i);
  });

  it("contains zero em-dashes and zero en-dashes", () => {
    expect(ALL_PUBLIC_TEXT).not.toContain("—");
    expect(ALL_PUBLIC_TEXT).not.toContain("–");
  });

  it("contains zero NDA Arek client names, zero client names before consent, and zero excluded projects", () => {
    const forbiddenClientAndProjectPatterns = [
      // Klienci Arka (NDA)
      /\bWedel\b/i,
      /\bRenault\b/i,
      /\bDentsu\b/i,
      /Skuza/i,
      /\bArek\b/i,
      // Klienci bezpośredni przed pisemną zgodą
      /\bKarat\b/i,
      /Karallus/i,
      /\bDawid\b/i,
      /\bVIVA\b/,
      /Pietrasik/i,
      /\bMarcin\b/i,
      /Karoń/i,
      /\bKaron\b/i,
      /Paweł/i,
      /smd-led/i,
      /profil-led/i,
      // Wykluczone projekty nieprodukcyjne oraz branże NDA (967/50+ dozwolone wyłącznie anonimowo po zgodzie 15.12.2026)
      /\bBP2\b/i,
      /\bD2C\b/i,
      /WęgielSklep/i,
      /WegielSklep/i,
      /Pain Clinic/i,
      /Medfile/i,
      /motoryzac/i,
      /samochod/i,
      /dealer/i,
    ];

    for (const pattern of forbiddenClientAndProjectPatterns) {
      expect(ALL_PUBLIC_TEXT).not.toMatch(pattern);
    }
  });

  it("contains zero internal AI-OS codes, zero '54 automatów', and zero internal tool names", () => {
    const forbiddenInternalPatterns = [
      /\bS01\b/,
      /\bS02\b/,
      /\bS03\b/,
      /\bS05\b/,
      /\bW01\b/,
      /\bW02\b/,
      /54 automat/i,
      /Supabase/i,
      /DynamoDB/i,
      /AWS Lambda/i,
      /Claude Code/i,
      /agentic workflows/i,
      /\bn8n\b/i,
      /Vercel/i,
    ];

    for (const pattern of forbiddenInternalPatterns) {
      expect(ALL_PUBLIC_TEXT).not.toMatch(pattern);
    }
  });

  it("contains zero old price list amounts, internal client revenue, or hourly rates", () => {
    const forbiddenPricePatterns = [
      /41\s?600/,
      /7\s?250/,
      /6\s?900/,
      /3\s?500/,
      /4\s?500/,
      /12\s?000/,
      /15\s?000/,
      /162,5/,
      /zł\/h/i,
      /stawk[ai]\s+godzinow/i,
      /klasa\s+[ABC]\b/i,
    ];

    for (const pattern of forbiddenPricePatterns) {
      expect(ALL_PUBLIC_TEXT).not.toMatch(pattern);
    }
  });

  it("keeps every metaTitle within 60 chars, metaDescription within 155 chars, and without hard spaces", () => {
    const allPages = [WDROZENIA_INDEX, ...CASE_STUDIES, AI_OS_PAGE, POROWNANIE_INDEX, ...POROWNANIA];

    for (const page of allPages) {
      expect(page.metaTitle.length).toBeLessThanOrEqual(60);
      expect(page.metaDescription.length).toBeLessThanOrEqual(155);
      expect(page.metaTitle).not.toContain("\u00A0");
      expect(page.metaDescription).not.toContain("\u00A0");
    }
  });

  it("nie ma na sztywno wpisanego starego licznika 6 wdrożeń/przykładów w WidokDowodow.tsx", () => {
    const widok = fs.readFileSync(
      path.join(process.cwd(), "src/components/fala2/WidokDowodow.tsx"),
      "utf8",
    );
    expect(widok).not.toMatch(/6\s+(zweryfikowanych|wdrożeń|przykładów)/i);
    expect(widok).not.toMatch(/Sześć\s+wdrożeń/i);
    expect(widok).toContain("{CASE_STUDIES.length} zweryfikowanych przykładów produkcyjnych");
  });
});
