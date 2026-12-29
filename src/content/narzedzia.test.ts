import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STRONY_INDEKSOWANE } from "@/lib/strony-indeksowane";
import { NARZEDZIA as T, SCIEZKA_NARZEDZIA } from "./narzedzia";
import { ZNACZNIK_SZKIELETU } from "./narzedzie-z-blokami";
import { ROLKI_BEZ_KAMERY, SCIEZKA_ROLKI_BEZ_KAMERY } from "./rolki-bez-kamery";
import { SCIEZKA_ZASADY_2027, ZASADY_2027 } from "./zasady-2027";

const APP_DIR = path.join(process.cwd(), "src/app");
const SCIEZKI_W_MAPIE = STRONY_INDEKSOWANE.map((s) => s.path);

describe("strona zbiorcza /narzedzia", () => {
  it("nazywa się „Narzędzia”, nigdy „za darmo” (Bartek 19.12.2026)", () => {
    expect(SCIEZKA_NARZEDZIA).toBe("/narzedzia");
    expect(T.h1).toBe("Narzędzia");
    for (const tekst of [T.metaTitle, T.metaDescription, T.h1, T.lead]) {
      expect(tekst.toLowerCase()).not.toContain("za darmo");
      expect(tekst).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it("ma kartę każdego publicznego narzędzia i każda prowadzi do istniejącej strony", () => {
    expect(T.lista.map((k) => k.href)).toEqual([
      "/narzedzia/zasady-2027",
      "/narzedzia/rolki-bez-kamery",
      "/narzedzia/blender",
      "/narzedzia/prompty",
      "/zarzad",
    ]);
    for (const karta of T.lista) {
      expect(existsSync(path.join(APP_DIR, karta.href, "page.tsx")), karta.href).toBe(true);
      expect(karta.tytul.length, karta.href).toBeGreaterThan(0);
      expect(karta.opis.length, karta.href).toBeGreaterThan(0);
    }
  });

  it("jest noindex z follow i nie stoi w mapie witryny", async () => {
    const { metadata } = await import("@/app/narzedzia/page");
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(SCIEZKI_W_MAPIE).not.toContain(SCIEZKA_NARZEDZIA);
  });
});

describe("nowe strony narzędzi poza wyszukiwarką", () => {
  it("/narzedzia/zasady-2027 ma noindex + nofollow i nie stoi w mapie", async () => {
    const { metadata } = await import("@/app/narzedzia/zasady-2027/page");
    expect(SCIEZKA_ZASADY_2027).toBe("/narzedzia/zasady-2027");
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(SCIEZKI_W_MAPIE).not.toContain(SCIEZKA_ZASADY_2027);
  });

  // STRONA.md rolek zamawia `noindex, follow`, STRONA.md zasad 2027 `noindex, nofollow`.
  it("/narzedzia/rolki-bez-kamery ma noindex + follow i nie stoi w mapie", async () => {
    const { metadata } = await import("@/app/narzedzia/rolki-bez-kamery/page");
    expect(SCIEZKA_ROLKI_BEZ_KAMERY).toBe("/narzedzia/rolki-bez-kamery");
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(SCIEZKI_W_MAPIE).not.toContain(SCIEZKA_ROLKI_BEZ_KAMERY);
  });
});

// Bezpiecznik: dopóki treść z STRONA.md nie jest wstawiona, ten test jest czerwony i PR nie nadaje się do scalenia.
describe("strony narzędzi bez szkieletu", () => {
  for (const [nazwa, tresc] of [
    ["zasady-2027", ZASADY_2027],
    ["rolki-bez-kamery", ROLKI_BEZ_KAMERY],
  ] as const) {
    it(`${nazwa} ma treść z STRONA.md, nie znacznik szkieletu`, () => {
      expect(JSON.stringify(tresc)).not.toContain(ZNACZNIK_SZKIELETU);
    });

    // QA 29.12: „[przycisk: Kopiuj]” z STRONA.md (wskazówka dla CTO) trafił na stronę jako akapit. Poza blokami żaden
    // element nie może być samym znacznikiem w nawiasach ani wskazówką o przycisku. Wzmianka w zdaniu („Każde
    // [UZUPEŁNIJ] zmień…” na rolkach) jest treścią i zostaje.
    it(`${nazwa} nie pokazuje znaczników redakcyjnych [ ... ] poza blokami`, () => {
      const elementy = [...tresc.wstep, ...tresc.sekcje.flatMap((s) => s.elementy)];
      const teksty = [
        tresc.h1,
        tresc.lead,
        tresc.podpis,
        ...tresc.sekcje.map((s) => s.tytul),
        ...elementy.flatMap((e) => (e.typ === "akapit" ? [e.tekst] : e.typ === "blok" ? [] : e.punkty)),
      ];
      expect(teksty.filter((t) => /^\[[^\]]*\]$/.test(t.trim()) || /\[przycisk/i.test(t))).toEqual([]);
    });
  }
});
