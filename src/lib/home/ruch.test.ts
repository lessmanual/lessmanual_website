import { describe, expect, it } from "vitest";
import { parametryObiektu, podzielEtykiete, zapaloneSlowa } from "./ruch";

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

describe("parametryObiektu", () => {
  it("skala i poświata na początku i końcu przewijania zgadzają się ze szkicem s4", () => {
    expect(parametryObiektu(0)).toEqual({ skala: 0.94, poswiataKrycie: 0.7, poswiataSkala: 0.9 });
    expect(parametryObiektu(1)).toEqual({ skala: 1.1, poswiataKrycie: 1.2, poswiataSkala: 1.15 });
  });

  it("postęp poza 0..1 jest przycięty, więc obiekt nie wychodzi poza skalę końcową", () => {
    expect(parametryObiektu(-3)).toEqual(parametryObiektu(0));
    expect(parametryObiektu(7)).toEqual(parametryObiektu(1));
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
