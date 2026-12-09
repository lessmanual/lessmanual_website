import { describe, expect, it } from "vitest";
import { HOME_V4 } from "./home-v4";
import { ETAPY_WSPOLPRACY } from "./wspolpraca-etapy";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

describe("etapy Współpracy", () => {
  it("mają trzy etapy z tekstami z home-v4 i ikonami pracy", () => {
    expect(ETAPY_WSPOLPRACY.map((e) => e.naglowek)).toEqual(HOME_V4.wspolpraca.kroki.map((k) => k.naglowek));
    for (const etap of ETAPY_WSPOLPRACY) expect(etap.praca.length).toBeGreaterThan(0);
  });
});

describe("liczby dowodu", () => {
  it("9 systemów u jednego klienta od grudnia 2025 (decyzja Bartka 08.12), bez osobnej liczby systemów w budowie", () => {
    const [systemy, firmy] = bezTwardychSpacji(HOME_V4.wspolpraca.dowod);
    expect(HOME_V4.wspolpraca.dowod).toHaveLength(2);
    expect(systemy.liczba).toBe("9");
    expect(systemy.podpis).toBe("systemów uruchomiliśmy u jednego klienta od grudnia 2025");
    expect(firmy.liczba).toBe("8");
    // 9 to łącznie, więc „2 kolejne” obok 9 czytelnik doda do 11: zakaz.
    expect(JSON.stringify(HOME_V4.wspolpraca.dowod)).not.toMatch(/w budowie|kolejne/i);
  });
});
