import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DOMYSLNE_WEJSCIE_KALKULATORA,
  LIMITY_KALKULATORA,
  PROG_CENOWY_ZASADA,
  TYGODNIE_W_MIESIACU,
  TYGODNIE_W_ROKU,
  TYPY_PROCESOW,
  UDZIAL_AUTOMATYZACJI_DO,
  UDZIAL_AUTOMATYZACJI_OD,
  formatujLiczbe,
  formatujPln,
  normalizujWejscie,
  obliczZwrot,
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

describe("kalkulator-logika: matematyka zwrotu", () => {
  it("udostępnia 4 wymagane typy procesów z poprawnymi domyślnymi parametrami", () => {
    expect(TYPY_PROCESOW.map((p) => p.id)).toEqual([
      "dokumenty",
      "zamowienia",
      "research",
      "telefony",
    ]);

    for (const proces of TYPY_PROCESOW) {
      expect(proces.udzialAutomatyzacjiOd).toBe(UDZIAL_AUTOMATYZACJI_OD);
      expect(proces.udzialAutomatyzacjiDo).toBe(UDZIAL_AUTOMATYZACJI_DO);
      const wynik = obliczZwrot({ procesId: proces.id, ...proces.domyslne });
      expect(wynik.kosztRocznyPln).toBeGreaterThan(0);
      expect(wynik.godzinyDoOdzyskaniaRocznieOd).toBeLessThanOrEqual(
        wynik.godzinyDoOdzyskaniaRocznieDo,
      );
    }
  });

  it("dokładnie liczy koszty miesięczne, roczne oraz przedział 70-80% odzysku", () => {
    const wynik = obliczZwrot({
      procesId: "dokumenty",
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
    const oczekiwaneKosztMies = Math.round(22 * TYGODNIE_W_MIESIACU * 100); // 9526
    const oczekiwaneKosztRok = Math.round(22 * TYGODNIE_W_ROKU * 100); // 114400

    expect(wynik.godzinyRocznie).toBe(oczekiwaneRocznieH);
    expect(wynik.kosztMiesiecznyPln).toBe(oczekiwaneKosztMies);
    expect(wynik.kosztRocznyPln).toBe(oczekiwaneKosztRok);

    expect(wynik.godzinyDoOdzyskaniaRocznieOd).toBe(
      Math.round(oczekiwaneRocznieH * 0.7),
    );
    expect(wynik.godzinyDoOdzyskaniaRocznieDo).toBe(
      Math.round(oczekiwaneRocznieH * 0.8),
    );
    expect(wynik.oszczednoscRocznaPlnOd).toBe(
      Math.round(oczekiwaneKosztRok * 0.7),
    );
    expect(wynik.oszczednoscRocznaPlnDo).toBe(
      Math.round(oczekiwaneKosztRok * 0.8),
    );
    expect(wynik.werdykt.kod).toBe("ma_sens");
  });

  it("obsługuje wartości brzegowe 0 bez NaN i daje werdykt nie_teraz", () => {
    const zera = obliczZwrot({
      procesId: "zamowienia",
      godzinyTygodniowo: 0,
      liczbaOsob: 0,
      kosztGodzinyPln: 0,
      udzialPoprawekProcent: 0,
    });

    expect(zera.godzinyLacznieTygodniowo).toBe(0);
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
      procesId: "research",
      godzinyTygodniowo: Number.NaN,
      liczbaOsob: -5,
      kosztGodzinyPln: Number.POSITIVE_INFINITY,
      udzialPoprawekProcent: -10,
    });

    expect(zepsute).toEqual({
      procesId: "research",
      godzinyTygodniowo: 0,
      liczbaOsob: 0,
      kosztGodzinyPln: 0,
      udzialPoprawekProcent: 0,
    });

    const maxWynik = obliczZwrot({
      procesId: "telefony",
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

  it("rozróżnia wszystkie trzy poziomy werdyktu ekonomicznego", () => {
    const malaSkala = obliczZwrot({
      procesId: "dokumenty",
      godzinyTygodniowo: 2,
      liczbaOsob: 1,
      kosztGodzinyPln: 50,
      udzialPoprawekProcent: 0,
    });
    expect(malaSkala.werdykt.kod).toBe("nie_teraz");

    const naGranicy = obliczZwrot({
      procesId: "dokumenty",
      godzinyTygodniowo: 5,
      liczbaOsob: 2,
      kosztGodzinyPln: 60,
      udzialPoprawekProcent: 0,
    });
    // 10 h * 52 * 60 = 31 200 zł/rok -> 70-80% to 21 840 - 24 960 zł/rok
    expect(naGranicy.werdykt.kod).toBe("na_granicy");

    const duzaSkala = obliczZwrot({
      ...DOMYSLNE_WEJSCIE_KALKULATORA,
      godzinyTygodniowo: 10,
      liczbaOsob: 2,
      kosztGodzinyPln: 75,
    });
    expect(duzaSkala.werdykt.kod).toBe("ma_sens");
  });

  it("formatuje polskie liczby i kwoty w PLN ze spacją jako separatorem tysięcy", () => {
    expect(formatujLiczbe(0)).toBe("0");
    expect(formatujLiczbe(1234567)).toBe("1 234 567");
    expect(formatujPln(45600)).toBe("45 600 zł");
  });
});

describe("bramki jakości i bezpieczeństwa treści Fali 2", () => {
  const katalogRepo = resolve(__dirname, "../../..");

  it("nie zawiera em-dashy w żadnym z plików narzędzi i demo Fali 2", () => {
    for (const sciezka of PLIKI_FALA2) {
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
