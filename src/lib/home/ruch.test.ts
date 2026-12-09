import { describe, expect, it } from "vitest";
import { podzielEtykiete } from "./ruch";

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
