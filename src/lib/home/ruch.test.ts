import { describe, expect, it } from "vitest";
import { numerKlatki, podzielEtykiete, zapaloneSlowa } from "./ruch";

describe("zapaloneSlowa", () => {
  it.each([
    [0, 0],
    [1, 19],
    [-0.2, 0],
    [1.3, 19],
    [0.5, 9],
  ])("zapaloneSlowa(%f, 19) = %i", (p, n) => {
    expect(zapaloneSlowa(p, 19)).toBe(n);
  });

  it("nie maleje przy rosnącym postępie, bo słowa raz zapalone nie gasną przy przewijaniu w dół", () => {
    let poprzednie = 0;
    for (let i = 0; i <= 100; i += 1) {
      const n = zapaloneSlowa(i / 100, 19);
      expect(n).toBeGreaterThanOrEqual(poprzednie);
      poprzednie = n;
    }
  });
});

describe("numerKlatki", () => {
  it("początek przewijania to pierwsza klatka, koniec to ostatnia (108 klatek: 0..107)", () => {
    expect(numerKlatki(0, 108)).toBe(0);
    expect(numerKlatki(1, 108)).toBe(107);
  });

  it("postęp poza 0..1 jest przycięty, więc nie ma klatki spoza sekwencji", () => {
    expect(numerKlatki(-3, 108)).toBe(0);
    expect(numerKlatki(7, 108)).toBe(107);
  });

  it("środek przewijania wypada w środku sekwencji i numer nie maleje przy rosnącym postępie", () => {
    expect(numerKlatki(0.5, 108)).toBe(54);
    let poprzednia = 0;
    for (let i = 0; i <= 100; i += 1) {
      const n = numerKlatki(i / 100, 108);
      expect(n).toBeGreaterThanOrEqual(poprzednia);
      poprzednia = n;
    }
  });
});

describe("podzielEtykiete", () => {
  it("wycina etykietę wiersza ceny", () => {
    expect(podzielEtykiete("Rozmowa z Bartkiem: bez opłat.")).toEqual({ etykieta: "Rozmowa z Bartkiem", reszta: "bez opłat." });
  });

  it("wiersz bez dwukropka zostaje w całości", () => {
    expect(podzielEtykiete("Bez opłat.")).toEqual({ etykieta: null, reszta: "Bez opłat." });
  });

  it("dzieli tylko po pierwszym \": \"", () => {
    expect(podzielEtykiete("A: b: c")).toEqual({ etykieta: "A", reszta: "b: c" });
  });
});
