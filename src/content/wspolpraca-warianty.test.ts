import { describe, expect, it } from "vitest";
import { HOME_V4 } from "./home-v4";
import { ETAPY_WSPOLPRACY, ETAP_KAFLA_CENY } from "./wspolpraca-warianty";

describe("podglądy Współpracy", () => {
  it("mają trzy etapy z tekstami z home-v4 i skrótem toru", () => {
    expect(ETAPY_WSPOLPRACY.map((e) => e.naglowek)).toEqual(HOME_V4.wspolpraca.kroki.map((k) => k.naglowek));
    for (const etap of ETAPY_WSPOLPRACY) {
      expect(etap.mySkrot.length).toBeGreaterThan(0);
      expect(etap.praca.length).toBeGreaterThan(0);
    }
  });

  it("każdy kafel ceny ma przypisany etap, żeby żaden koszt nie zniknął ze ścieżki", () => {
    expect(ETAP_KAFLA_CENY).toHaveLength(HOME_V4.wspolpraca.ceny.kafle.length);
  });
});

describe("liczby dowodu", () => {
  it("pierwsza liczba to 9 systemów (decyzja Bartka 08.12: 9 systemów, nie 7), pozostałe 2 i 8", () => {
    expect(HOME_V4.wspolpraca.dowod.map((d) => d.liczba)).toEqual(["9", "2", "8"]);
    expect(HOME_V4.wspolpraca.dowod[0].podpis).toBe("systemów uruchomiliśmy u jednego klienta od grudnia 2025");
  });
});
