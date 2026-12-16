import { describe, expect, it } from "vitest";
import {
  KLUCZ_ZRODLA_WEJSCIA,
  polacz,
  zapamietajZrodlo,
  zapamietajZrodloZaZgoda,
  zrodloDoFormularza,
  zrodloZAdresu,
  type ZrodloWejscia,
} from "./zrodlo-wejscia";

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

const PUSTE: ZrodloWejscia = { utm_source: null, utm_medium: null, utm_campaign: null, referrer: null, strona_wejscia: null };
const HOST = "www.lessmanual.ai";

describe("źródło pierwszego wejścia", () => {
  it("czyta trzy parametry utm i pomija odsyłającą z własnego hosta", () => {
    const z = zrodloZAdresu("?utm_source=linkedin&utm_medium=post&utm_campaign=grudzien", `https://${HOST}/systemy`, HOST);
    expect(z).toEqual({ utm_source: "linkedin", utm_medium: "post", utm_campaign: "grudzien", referrer: null, strona_wejscia: null });
  });

  it("zewnętrzna odsyłająca zostaje, ale tylko jako początek adresu (bez ścieżki i zapytania)", () => {
    expect(zrodloZAdresu("", "https://www.google.com/", HOST).referrer).toBe("https://www.google.com");
    expect(zrodloZAdresu("", "https://www.google.com/search?q=wdrozenie+ai", HOST).referrer).toBe("https://www.google.com");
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

describe("strona wejścia (pierwsza ścieżka w karcie)", () => {
  it("zapisuje ścieżkę bez query i fragmentu, do 200 znaków", () => {
    expect(zrodloZAdresu("?a=1", "", HOST, "/blog/wpis?x=1#y").strona_wejscia).toBe("/blog/wpis");
    expect(zrodloZAdresu("", "", HOST, `/${"b".repeat(300)}`).strona_wejscia).toHaveLength(200);
    expect(zrodloZAdresu("", "", HOST).strona_wejscia).toBeNull();
  });

  it("pierwsza ścieżka wygrywa, także gdy wejście nie miało utm ani odsyłającej", () => {
    const m = magazyn();
    zapamietajZrodlo(m, { ...PUSTE, strona_wejscia: "/blog/ile-kosztuje-wdrozenie-ai-2026" });
    zapamietajZrodlo(m, { ...PUSTE, strona_wejscia: "/systemy" });
    expect(zrodloDoFormularza(m, PUSTE).strona_wejscia).toBe("/blog/ile-kosztuje-wdrozenie-ai-2026");
  });

  it("sama ścieżka nie blokuje późniejszego utm, a ścieżka zostaje z pierwszego wejścia", () => {
    const m = magazyn();
    zapamietajZrodlo(m, { ...PUSTE, strona_wejscia: "/blog/x" });
    zapamietajZrodlo(m, { ...PUSTE, utm_source: "linkedin", strona_wejscia: "/systemy" });
    expect(zrodloDoFormularza(m, PUSTE)).toEqual({ ...PUSTE, utm_source: "linkedin", strona_wejscia: "/blog/x" });
  });

  it("pierwsze utm wygrywa, a ścieżka z pierwszego wejścia zostaje", () => {
    const m = magazyn();
    zapamietajZrodlo(m, { ...PUSTE, utm_source: "linkedin", strona_wejscia: "/blog/x" });
    zapamietajZrodlo(m, { ...PUSTE, utm_source: "newsletter", strona_wejscia: "/systemy" });
    expect(zrodloDoFormularza(m, PUSTE)).toEqual({ ...PUSTE, utm_source: "linkedin", strona_wejscia: "/blog/x" });
  });

  it("bez magazynu bierze ścieżkę z bieżącej strony, a stary wpis bez pola się odczytuje", () => {
    expect(zrodloDoFormularza(null, { ...PUSTE, strona_wejscia: "/blog/y" }).strona_wejscia).toBe("/blog/y");
    const m = magazyn();
    m.setItem("lm_zrodlo_wejscia", JSON.stringify({ utm_source: "x" }));
    expect(zrodloDoFormularza(m, PUSTE)).toEqual({ ...PUSTE, utm_source: "x" });
  });
});

// Art. 399 PKE: pierwsza podstrona i źródło łączą się ze zgłoszeniem, więc nie są „niezbędne”. Bez zgody na cookies
// analityczne nic nie może leżeć w karcie, a cofnięcie zgody ma usunąć to, co zapisano wcześniej (QA polityki 12.12).
describe("zapis źródła tylko po zgodzie analitycznej", () => {
  const WEJSCIE: ZrodloWejscia = { ...PUSTE, utm_source: "linkedin", strona_wejscia: "/blog/x" };

  it("bez zgody niczego nie zapisuje", () => {
    const m = magazyn();
    zapamietajZrodloZaZgoda(m, WEJSCIE, false);
    expect(m.getItem(KLUCZ_ZRODLA_WEJSCIA)).toBeNull();
  });

  it("ze zgodą zapisuje pierwsze wejście", () => {
    const m = magazyn();
    zapamietajZrodloZaZgoda(m, WEJSCIE, true);
    expect(zrodloDoFormularza(m, PUSTE)).toEqual(WEJSCIE);
  });

  it("cofnięcie zgody usuwa wcześniejszy wpis", () => {
    const m = magazyn();
    zapamietajZrodloZaZgoda(m, WEJSCIE, true);
    zapamietajZrodloZaZgoda(m, { ...PUSTE, strona_wejscia: "/systemy" }, false);
    expect(m.getItem(KLUCZ_ZRODLA_WEJSCIA)).toBeNull();
  });
});
