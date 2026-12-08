import { describe, expect, it } from "vitest";
import { polacz, zapamietajZrodlo, zrodloDoFormularza, zrodloZAdresu, type ZrodloWejscia } from "./zrodlo-wejscia";

function magazyn(): Storage {
  const dane = new Map<string, string>();
  return {
    get length() {
      return dane.size;
    },
    clear: () => dane.clear(),
    getItem: (k) => dane.get(k) ?? null,
    key: (i) => [...dane.keys()][i] ?? null,
    removeItem: (k) => void dane.delete(k),
    setItem: (k, v) => void dane.set(k, v),
  };
}

const PUSTE: ZrodloWejscia = { utm_source: null, utm_medium: null, utm_campaign: null, referrer: null };
const HOST = "www.lessmanual.ai";

describe("źródło pierwszego wejścia", () => {
  it("czyta trzy parametry utm i pomija odsyłającą z własnego hosta", () => {
    const z = zrodloZAdresu("?utm_source=linkedin&utm_medium=post&utm_campaign=grudzien", `https://${HOST}/systemy`, HOST);
    expect(z).toEqual({ utm_source: "linkedin", utm_medium: "post", utm_campaign: "grudzien", referrer: null });
  });

  it("zewnętrzna odsyłająca zostaje", () => {
    expect(zrodloZAdresu("", "https://www.google.com/", HOST).referrer).toBe("https://www.google.com/");
  });

  it("pierwsze źródło wygrywa nad późniejszym", () => {
    const m = magazyn();
    zapamietajZrodlo(m, { ...PUSTE, utm_source: "linkedin" });
    zapamietajZrodlo(m, { ...PUSTE, utm_source: "newsletter" });
    expect(zrodloDoFormularza(m, PUSTE).utm_source).toBe("linkedin");
  });

  it("wejście bez źródła niczego nie zapisuje i nie blokuje późniejszego", () => {
    const m = magazyn();
    zapamietajZrodlo(m, PUSTE);
    expect(m.length).toBe(0);
    zapamietajZrodlo(m, { ...PUSTE, utm_source: "linkedin" });
    expect(zrodloDoFormularza(m, PUSTE).utm_source).toBe("linkedin");
  });

  it("bez magazynu formularz używa źródła z bieżącego adresu", () => {
    expect(zrodloDoFormularza(null, { ...PUSTE, utm_source: "x" }).utm_source).toBe("x");
    expect(polacz(null, PUSTE)).toBeNull();
  });
});
