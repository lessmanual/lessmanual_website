import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DOMYSLNE_WEJSCIE_KALKULATORA,
  GODZINY_W_DNIU_ROBOCZYM,
  LIMITY_KALKULATORA,
  PROG_CENOWY_ZASADA,
  TYGODNIE_W_MIESIACU,
  TYGODNIE_W_ROKU,
  TYPY_PROCESOW,
  UDZIAL_AUTOMATYZACJI_DO,
  UDZIAL_AUTOMATYZACJI_OD,
  budujLinkDoFormularza,
  budujPodsumowanieKalkulatora,
  formatujLiczbe,
  formatujPln,
  normalizujWejscie,
  obliczZwrot,
  znajdzTypProcesu,
} from "./kalkulator-logika";

const PLIKI_FALA2 = [
  "src/content/fala2/kalkulator-logika.ts",
  "src/components/fala2/KalkulatorZwrotu.tsx",
  "src/app/narzedzia/kalkulator-zwrotu/page.tsx",
  "src/app/narzedzia/ocena/page.tsx",
  "src/components/fala2/KlikalneDemo.tsx",
  "src/app/demo/page.tsx",
  "src/components/fala2/narzedzia-fala2.module.css",
] as const;

const ZAKAZANE_NAZWY_KLIENTOW = [
  "Karat",
  "VIVA",
  "Karoń",
  "BP2",
  "D2C",
  "WęgielSklep",
  "Pain Clinic",
  "Medfile",
  "Wedel",
  "Renault",
  "Dentsu",
] as const;

const ZAKAZANE_CENY_KLAS = [
  "Klasa A",
  "Klasa B",
  "Klasa C",
  "6 900",
  "6900",
] as const;

describe("kalkulator-logika: 5 procesów i matematyka zwrotu", () => {
  it("udostępnia 5 wymaganych procesów B2B z pozyskiwaniem leadów jako pierwszym domyślnym", () => {
    expect(TYPY_PROCESOW.map((p) => p.id)).toEqual([
      "pozyskiwanie-leadow",
      "zamowienia-i-oferty",
      "dokumenty-i-faktury",
      "obsluga-zapytan",
      "raportowanie-i-arkusze",
    ]);
    expect(DOMYSLNE_WEJSCIE_KALKULATORA.procesId).toBe("pozyskiwanie-leadow");
  });

  it("mapuje każdy z 5 procesów na właściwy temat formularza i działającą ścieżkę modułu", () => {
    const mapaSystemow = Object.fromEntries(
      TYPY_PROCESOW.map((p) => [p.id, p.systemSlug]),
    );
    expect(mapaSystemow).toEqual({
      "pozyskiwanie-leadow": "sprzedaz",
      "zamowienia-i-oferty": "operacje",
      "dokumenty-i-faktury": "logistyka",
      "obsluga-zapytan": "recepcja",
      "raportowanie-i-arkusze": "operacje",
    });

    for (const proces of TYPY_PROCESOW) {
      expect(proces.linkModulu.href.startsWith("/systemy/")).toBe(true);
      expect(proces.linkModulu.etykieta.length).toBeGreaterThan(10);
    }
  });

  it("każdy proces ma dokładnie 3 konkretne kroki automatu AI i 1 jasną granicę decyzji człowieka", () => {
    for (const proces of TYPY_PROCESOW) {
      expect(proces.krokiAutomatu).toHaveLength(3);
      for (const krok of proces.krokiAutomatu) {
        expect(krok.trim().length).toBeGreaterThan(25);
      }
      expect(proces.gdzieZostajeCzlowiek.trim().length).toBeGreaterThan(25);
    }
  });

  it("dla każdego z 5 procesów na domyślnych liczbach wylicza dodatnie koszty, dni robocze i tydzień zwłoki", () => {
    for (const proces of TYPY_PROCESOW) {
      expect(proces.udzialAutomatyzacjiOd).toBe(UDZIAL_AUTOMATYZACJI_OD);
      expect(proces.udzialAutomatyzacjiDo).toBe(UDZIAL_AUTOMATYZACJI_DO);

      const wynik = obliczZwrot({ procesId: proces.id, ...proces.domyslne });
      expect(wynik.kosztRocznyPln).toBeGreaterThan(0);
      expect(wynik.dniRoboczeRocznie).toBe(
        Math.round(wynik.godzinyRocznie / GODZINY_W_DNIU_ROBOCZYM),
      );
      expect(wynik.kosztTygodniaZwlokiPln).toBe(
        Math.round(wynik.kosztRocznyPln / TYGODNIE_W_ROKU),
      );
      expect(wynik.godzinyDoOdzyskaniaRocznieOd).toBeLessThanOrEqual(
        wynik.godzinyDoOdzyskaniaRocznieDo,
      );
    }
  });

  it("dokładnie liczy koszty miesięczne, roczne, pełne dni robocze, tydzień zwłoki oraz przedział 70-80%", () => {
    const wynik = obliczZwrot({
      procesId: "dokumenty-i-faktury",
      godzinyTygodniowo: 10,
      liczbaOsob: 2,
      kosztGodzinyPln: 100,
      udzialPoprawekProcent: 10,
    });

    // 10 h * 2 os = 20 h bazowo; +10% poprawek = 22 h/tydz
    expect(wynik.godzinyBazoweTygodniowo).toBe(20);
    expect(wynik.godzinyPoprawekTygodniowo).toBeCloseTo(2, 5);
    expect(wynik.godzinyLacznieTygodniowo).toBeCloseTo(22, 5);

    const oczekiwaneRocznieH = Math.round(22 * TYGODNIE_W_ROKU); // 1144
    const oczekiwaneDniRobocze = Math.round(
      oczekiwaneRocznieH / GODZINY_W_DNIU_ROBOCZYM,
    ); // 143
    const oczekiwaneKosztMies = Math.round(22 * TYGODNIE_W_MIESIACU * 100); // 9526
    const oczekiwaneKosztRok = Math.round(22 * TYGODNIE_W_ROKU * 100); // 114400
    const oczekiwanyTydzienZwloki = Math.round(
      oczekiwaneKosztRok / TYGODNIE_W_ROKU,
    ); // 2200

    expect(wynik.godzinyRocznie).toBe(oczekiwaneRocznieH);
    expect(wynik.dniRoboczeRocznie).toBe(oczekiwaneDniRobocze);
    expect(wynik.kosztMiesiecznyPln).toBe(oczekiwaneKosztMies);
    expect(wynik.kosztRocznyPln).toBe(oczekiwaneKosztRok);
    expect(wynik.kosztTygodniaZwlokiPln).toBe(oczekiwanyTydzienZwloki);

    expect(wynik.godzinyDoOdzyskaniaRocznieOd).toBe(
      Math.round(oczekiwaneRocznieH * 0.7),
    );
    expect(wynik.godzinyDoOdzyskaniaRocznieDo).toBe(
      Math.round(oczekiwaneRocznieH * 0.8),
    );
    expect(wynik.dniRoboczeDoOdzyskaniaOd).toBe(
      Math.round(
        wynik.godzinyDoOdzyskaniaRocznieOd / GODZINY_W_DNIU_ROBOCZYM,
      ),
    );
    expect(wynik.dniRoboczeDoOdzyskaniaDo).toBe(
      Math.round(
        wynik.godzinyDoOdzyskaniaRocznieDo / GODZINY_W_DNIU_ROBOCZYM,
      ),
    );
    expect(wynik.oszczednoscRocznaPlnOd).toBe(
      Math.round(oczekiwaneKosztRok * 0.7),
    );
    expect(wynik.oszczednoscRocznaPlnDo).toBe(
      Math.round(oczekiwaneKosztRok * 0.8),
    );
    expect(wynik.werdykt.kod).toBe("ma_sens");
  });

  it("przelicza godziny roczne na pełne dni robocze według wzoru Math.round(godzinyRocznie / 8)", () => {
    const wynik = obliczZwrot({
      procesId: "pozyskiwanie-leadow",
      godzinyTygodniowo: 5,
      liczbaOsob: 3,
      kosztGodzinyPln: 70,
      udzialPoprawekProcent: 17,
    });
    // 15 * 1.17 = 17.55 h/tydz -> 913 h/rok -> Math.round(913 / 8) = 114 dni roboczych
    expect(wynik.godzinyRocznie).toBe(913);
    expect(wynik.dniRoboczeRocznie).toBe(114);
  });

  it("wylicza koszt tygodnia zwłoki jako zaokrąglony roczny koszt / 52", () => {
    const wynik = obliczZwrot({
      procesId: "raportowanie-i-arkusze",
      godzinyTygodniowo: 6,
      liczbaOsob: 2,
      kosztGodzinyPln: 90,
      udzialPoprawekProcent: 0,
    });
    // 12 h/tydz * 52 * 90 = 56 160 zł/rok -> 1 080 zł/tydz
    expect(wynik.kosztRocznyPln).toBe(56160);
    expect(wynik.kosztTygodniaZwlokiPln).toBe(1080);
  });

  it("obsługuje wartości brzegowe 0 bez NaN i daje werdykt nie_teraz", () => {
    const zera = obliczZwrot({
      procesId: "zamowienia-i-oferty",
      godzinyTygodniowo: 0,
      liczbaOsob: 0,
      kosztGodzinyPln: 0,
      udzialPoprawekProcent: 0,
    });

    expect(zera.godzinyLacznieTygodniowo).toBe(0);
    expect(zera.dniRoboczeRocznie).toBe(0);
    expect(zera.kosztTygodniaZwlokiPln).toBe(0);
    expect(zera.kosztMiesiecznyPln).toBe(0);
    expect(zera.kosztRocznyPln).toBe(0);
    expect(zera.godzinyDoOdzyskaniaRocznieOd).toBe(0);
    expect(zera.godzinyDoOdzyskaniaRocznieDo).toBe(0);
    expect(zera.oszczednoscRocznaPlnOd).toBe(0);
    expect(zera.oszczednoscRocznaPlnDo).toBe(0);
    expect(zera.werdykt.kod).toBe("nie_teraz");
  });

  it("przycina wartości ujemne, NaN, Infinity oraz przekroczenia limitów max", () => {
    const zepsute = normalizujWejscie({
      procesId: "pozyskiwanie-leadow",
      godzinyTygodniowo: Number.NaN,
      liczbaOsob: -5,
      kosztGodzinyPln: Number.POSITIVE_INFINITY,
      udzialPoprawekProcent: -10,
    });

    expect(zepsute).toEqual({
      procesId: "pozyskiwanie-leadow",
      godzinyTygodniowo: 0,
      liczbaOsob: 0,
      kosztGodzinyPln: 0,
      udzialPoprawekProcent: 0,
    });

    const maxWynik = obliczZwrot({
      procesId: "obsluga-zapytan",
      godzinyTygodniowo: 999,
      liczbaOsob: 999,
      kosztGodzinyPln: 9999,
      udzialPoprawekProcent: 500,
    });

    expect(maxWynik.wejsciePoKorekcie.godzinyTygodniowo).toBe(
      LIMITY_KALKULATORA.godzinyTygodniowo.max,
    );
    expect(maxWynik.wejsciePoKorekcie.liczbaOsob).toBe(
      LIMITY_KALKULATORA.liczbaOsob.max,
    );
    expect(maxWynik.wejsciePoKorekcie.kosztGodzinyPln).toBe(
      LIMITY_KALKULATORA.kosztGodzinyPln.max,
    );
    expect(maxWynik.wejsciePoKorekcie.udzialPoprawekProcent).toBe(
      LIMITY_KALKULATORA.udzialPoprawekProcent.max,
    );
    expect(Number.isFinite(maxWynik.kosztRocznyPln)).toBe(true);
    expect(maxWynik.werdykt.kod).toBe("ma_sens");
  });

  it("rozróżnia wszystkie trzy poziomy werdyktu ekonomicznego wraz ze zwrotem w miesiącach", () => {
    const malaSkala = obliczZwrot({
      procesId: "dokumenty-i-faktury",
      godzinyTygodniowo: 2,
      liczbaOsob: 1,
      kosztGodzinyPln: 50,
      udzialPoprawekProcent: 0,
    });
    expect(malaSkala.werdykt.kod).toBe("nie_teraz");
    expect(malaSkala.werdykt.szacowanyZwrotMiesiace).toContain("12");

    const naGranicy = obliczZwrot({
      procesId: "dokumenty-i-faktury",
      godzinyTygodniowo: 5,
      liczbaOsob: 2,
      kosztGodzinyPln: 60,
      udzialPoprawekProcent: 0,
    });
    // 10 h * 52 * 60 = 31 200 zł/rok -> 70-80% to 21 840 - 24 960 zł/rok
    expect(naGranicy.werdykt.kod).toBe("na_granicy");
    expect(naGranicy.werdykt.szacowanyZwrotMiesiace).toContain("6-12");

    const duzaSkala = obliczZwrot({
      ...DOMYSLNE_WEJSCIE_KALKULATORA,
      godzinyTygodniowo: 10,
      liczbaOsob: 2,
      kosztGodzinyPln: 75,
    });
    expect(duzaSkala.werdykt.kod).toBe("ma_sens");
    expect(duzaSkala.werdykt.szacowanyZwrotMiesiace).toContain("mies.");
  });

  it("formatuje polskie liczby i kwoty w PLN ze spacją jako separatorem tysięcy", () => {
    expect(formatujLiczbe(0)).toBe("0");
    expect(formatujLiczbe(1234567)).toBe("1 234 567");
    expect(formatujPln(45600)).toBe("45 600 zł");
  });

  it("buduje czytelne podsumowanie kalkulatora mieszczące się w limicie pola opisu formularza (30-600 znaków)", () => {
    for (const proces of TYPY_PROCESOW) {
      const wynik = obliczZwrot({ procesId: proces.id, ...proces.domyslne });
      const podsumowanie = budujPodsumowanieKalkulatora(wynik);
      expect(podsumowanie).toContain(`Proces: ${proces.skrot}`);
      expect(podsumowanie).toContain("zł/rok");
      expect(podsumowanie).toContain("dni roboczych");
      expect(podsumowanie.length).toBeGreaterThanOrEqual(30);
      expect(podsumowanie.length).toBeLessThanOrEqual(300);
    }
  });

  it("buduje czysty link do formularza /?system=<dzial>&kalkulator=<encoded>#formularz dla każdego procesu", () => {
    for (const proces of TYPY_PROCESOW) {
      const wynik = obliczZwrot({ procesId: proces.id, ...proces.domyslne });
      const link = budujLinkDoFormularza(wynik);

      expect(link.startsWith("/?")).toBe(true);
      expect(link.endsWith("#formularz")).toBe(true);

      const url = new URL(link, "https://lessmanual.ai");
      expect(url.pathname).toBe("/");
      expect(url.hash).toBe("#formularz");
      expect(url.searchParams.get("system")).toBe(proces.systemSlug);
      expect(url.searchParams.get("kalkulator")).toBe(
        budujPodsumowanieKalkulatora(wynik),
      );
    }
  });

  it("znajdzTypProcesu zwraca żądany proces po ID", () => {
    const proces = znajdzTypProcesu("raportowanie-i-arkusze");
    expect(proces.id).toBe("raportowanie-i-arkusze");
    expect(proces.systemSlug).toBe("operacje");
  });
});

describe("bramki jakości i bezpieczeństwa treści Fali 2", () => {
  const katalogRepo = resolve(__dirname, "../../..");

  it("nie zawiera em-dashy w żadnym z plików narzędzi, demo Fali 2 ani w LeadForm", () => {
    for (const sciezka of [
      ...PLIKI_FALA2,
      "src/components/form/LeadForm.tsx",
    ]) {
      const tresc = readFileSync(resolve(katalogRepo, sciezka), "utf8");
      expect(tresc, `Wykryto em-dash w pliku ${sciezka}`).not.toContain(
        "\u2014",
      );
    }
  });

  it("nie zawiera żadnych nazw klientów ani nazw objętych NDA", () => {
    for (const sciezka of PLIKI_FALA2) {
      const tresc = readFileSync(resolve(katalogRepo, sciezka), "utf8");
      for (const zakazana of ZAKAZANE_NAZWY_KLIENTOW) {
        expect(
          tresc.toLowerCase(),
          `Wykryto zakazaną nazwę "${zakazana}" w pliku ${sciezka}`,
        ).not.toContain(zakazana.toLowerCase());
      }
    }
  });

  it("nie zawiera twardych cen klas LessManual i używa zatwierdzonej zasady cenowej", () => {
    expect(PROG_CENOWY_ZASADA.toLowerCase()).toContain(
      "od kilkunastu tysięcy złotych netto",
    );

    for (const sciezka of PLIKI_FALA2) {
      const tresc = readFileSync(resolve(katalogRepo, sciezka), "utf8");
      for (const zakazanaCena of ZAKAZANE_CENY_KLAS) {
        expect(
          tresc,
          `Wykryto zakazaną cenę klasy "${zakazanaCena}" w pliku ${sciezka}`,
        ).not.toContain(zakazanaCena);
      }
    }
  });

  it("strona /narzedzia/ocena nie używa iframe, aby uniknąć błędów CSP", () => {
    const ocenaPage = readFileSync(
      resolve(katalogRepo, "src/app/narzedzia/ocena/page.tsx"),
      "utf8",
    );
    expect(ocenaPage.toLowerCase()).not.toContain("<iframe");
  });
});
