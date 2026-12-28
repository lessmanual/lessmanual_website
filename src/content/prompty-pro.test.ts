import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { PROMPTY_PRO as T, SCIEZKA_PROMPTY } from "./prompty-pro";

const OCZEKIWANE_SHA256: Record<number, string> = {
  1: "7ccc6a9f117ddb4c86873c2028e8fa7577d7f68c19d33ac07609ab89390f8094",
  2: "2ee3e86381ed4d5760ee38d6475280f2d3ca03a09a1da3a1ad3d12b54bac1d2f",
  3: "12d8779708f816c61172f2ee64defc66f1cbd940d6f63e66e870b45eb246369c",
  4: "47e0d6d7407a49246edde226fcf9892885c1a522d6a3f1c6383d03c2f15677e1",
  5: "a543bc5c1e3f182368f3602d5b41d471800897629e9efe1d1d9b05ac61a800bf",
  6: "06df40fdf43ae86e97e09cb2be1395e89778f683d9da773d73bf4c41f95b4310",
  7: "bdf788841f157ecefe8ae7edb25b768cfec931744232305bc397c0ef8129547e",
  8: "789df55f5bee7c7c07e6ec9c3c1faf1acfcecaec06a302809b4943edbcc99da5",
};

describe("strona /narzedzia/prompty z 8 promptami PRO", () => {
  it("ma wszystkie 8 promptów zgodnych co do bajta (sha256) ze źródłowym PROMPTY-PRO.md", () => {
    expect(T.lista).toHaveLength(8);
    expect(T.lista.map((p) => p.numer)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

    for (const prompt of T.lista) {
      const actualSha = createHash("sha256").update(prompt.tresc, "utf8").digest("hex");
      expect(actualSha, `prompt ${prompt.numer}`).toBe(OCZEKIWANE_SHA256[prompt.numer]);
    }
  });

  it("nie ma długich myślników (em-dash / en-dash) i używa ścieżki /narzedzia/prompty", () => {
    expect(SCIEZKA_PROMPTY).toBe("/narzedzia/prompty");
    const wszystkieTeksty = [
      T.metaTitle,
      T.metaDescription,
      T.h1,
      T.lead,
      T.dopisek,
      ...T.lista.flatMap((p) => [p.tytul, p.tresc]),
    ];
    for (const tekst of wszystkieTeksty) {
      expect(tekst).not.toMatch(/[\u2013\u2014]/);
    }
  });
});

describe("/narzedzia/prompty poza wyszukiwarką", async () => {
  const { metadata } = await import("@/app/narzedzia/prompty/page");
  const { STRONY_INDEKSOWANE } = await import("@/lib/strony-indeksowane");

  it("ma noindex + nofollow i nie stoi w mapie witryny, bo link idzie w wiadomości", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(STRONY_INDEKSOWANE.map((s) => s.path)).not.toContain(SCIEZKA_PROMPTY);
  });
});
