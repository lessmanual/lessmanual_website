import { describe, expect, it } from "vitest";
import { HOME_V4 } from "./home-v4";
import { ETAPY_WSPOLPRACY } from "./wspolpraca-etapy";
import { bezTwardychSpacji } from "@/lib/twarde-spacje";

describe("etapy Współpracy", () => {
  it("mają trzy etapy z tekstami z home-v4", () => {
    expect(ETAPY_WSPOLPRACY.map((e) => e.naglowek)).toEqual(HOME_V4.wspolpraca.kroki.map((k) => k.naglowek));
  });
});

describe("liczby dowodu", () => {
  it("8 systemów u jednego klienta w dwóch spółkach i 330 dokumentów PZ (Katalog Prawdy CSO 31.12.2026)", () => {
    const [systemy, dokumenty] = bezTwardychSpacji(HOME_V4.wspolpraca.dowod);
    expect(HOME_V4.wspolpraca.dowod).toHaveLength(2);
    expect(systemy.liczba).toBe("8");
    expect(systemy.podpis).toBe("systemów uruchomiliśmy u jednego klienta w dwóch spółkach od grudnia 2025");
    expect(dokumenty.liczba).toBe("330");
    expect(JSON.stringify(HOME_V4.wspolpraca.dowod)).not.toMatch(/w budowie|kolejne/i);
  });
});
