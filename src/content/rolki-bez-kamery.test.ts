import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { blokiStrony } from "./narzedzie-z-blokami";
import { ROLKI_BEZ_KAMERY as T, SCIEZKA_ROLKI_BEZ_KAMERY } from "./rolki-bez-kamery";

const sha256 = (tekst: string) => createHash("sha256").update(tekst, "utf8").digest("hex");

// 5 bloków ```text z POLECENIE.md (identycznych z blokami w STRONA.md) w AI-OS, 29.12.2026, w kolejności kroków.
// Przycisk Kopiuj kopiuje dokładnie te teksty.
const SHA_BLOKOW = [
  "488ebed12cd906f532c92a68372d0ef20e353df29439de32ea8c30a44ec274e9", // krok 1: tekst i lista scen
  "76cbf3e95585c00f953867df7bdca6a7a784ebd2902e2d21a8a93ee199e135ef", // krok 3: instalacja wtyczki w Terminalu
  "179b6810109a2858f2fd3e6e1d54c23d136b3fc6978adccecbe6bed0092cd347", // krok 3: sprawdzenie Node.js i FFmpeg
  "2dd126ef77f32bbd7f53be2301924145b6d02a62448bec3098c56e0cc17af524", // krok 4: film 9:16
  "424d25ba3357a70f8a8e413387bf2f279750c2bba7002441cdfe3657cc47bf13", // krok 5: poprawki
];
// Cała treść strony wygenerowana z STRONA.md (sha256 STRONA.md w nagłówku rolki-bez-kamery.ts). Ręczna zmiana
// zmienia tę sumę: wtedy popraw STRONA.md i wygeneruj plik ponownie, zamiast przepisywać sumę.
const SHA_TRESCI = "82ad460ff2c8d04d45ec5016c706c4a2ce2503059731a4feedac2a67e165af57";

describe("strona /narzedzia/rolki-bez-kamery z treścią 1:1 z STRONA.md", () => {
  it("ma 5 bloków do kopiowania zgodnych co do bajta z POLECENIE.md", () => {
    expect(blokiStrony(T).map(sha256)).toEqual(SHA_BLOKOW);
  });

  it("ma całą treść strony bez ręcznych zmian względem wygenerowanej z STRONA.md", () => {
    expect(sha256(JSON.stringify(T))).toBe(SHA_TRESCI);
  });

  it("ma meta z STRONA.md, 5 kroków, wady i próbę, a notatki dla CTO nie trafiły na stronę", () => {
    expect(SCIEZKA_ROLKI_BEZ_KAMERY).toBe("/narzedzia/rolki-bez-kamery");
    expect(T.metaTitle).toBe("Rolki bez kamery i bez awatara: polecenia do AI | Bartek Chudzik");
    expect(T.h1).toBe("Rolki bez kamery i bez awatara");
    expect(T.sekcje.map((s) => s.tytul.split(".")[0])).toEqual([
      "Krok 1",
      "Krok 2",
      "Krok 3",
      "Krok 4",
      "Krok 5",
      "Wady i koszty, uczciwie",
      "Moja próba",
    ]);
    expect(T.podpis).toBe("Bartek Chudzik");
    const calosc = JSON.stringify(T);
    for (const notatka of ["Dla CTO", "wklejasz od tej linii", "Źródła faktów", "Intencja sprzedażowa"]) {
      expect(calosc).not.toContain(notatka);
    }
  });

  it("nie ma długich myślników (em-dash / en-dash)", () => {
    expect(JSON.stringify(T)).not.toMatch(/[\u2013\u2014]/);
  });
});
