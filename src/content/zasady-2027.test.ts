import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { blokiStrony } from "./narzedzie-z-blokami";
import { SCIEZKA_ZASADY_2027, ZASADY_2027 as T } from "./zasady-2027";

const sha256 = (tekst: string) => createHash("sha256").update(tekst, "utf8").digest("hex");

// Blok kodu z POLECENIE.md (i z STRONA.md, są identyczne) w AI-OS, 29.12.2026. Przycisk Kopiuj kopiuje dokładnie ten tekst.
const SHA_POLECENIA = "29d701060eff3dbda3d2801797e46a086c402a83560c255fef583a93250bfad5";
// Cała treść strony wygenerowana z STRONA.md (sha256 STRONA.md w nagłówku zasady-2027.ts). Ręczna zmiana jednego słowa
// zmienia tę sumę: wtedy popraw STRONA.md i wygeneruj plik ponownie, zamiast przepisywać sumę.
const SHA_TRESCI = "8765be410788e823776aa9628476c92affcc963a1cddc667b125faa801ed9fb1";

describe("strona /narzedzia/zasady-2027 z treścią 1:1 z STRONA.md", () => {
  it("ma jeden blok do kopiowania zgodny co do bajta z POLECENIE.md", () => {
    expect(blokiStrony(T).map(sha256)).toEqual([SHA_POLECENIA]);
  });

  it("ma całą treść strony bez ręcznych zmian względem wygenerowanej z STRONA.md", () => {
    expect(sha256(JSON.stringify(T))).toBe(SHA_TRESCI);
  });

  it("ma meta z STRONA.md, 7 zasad w skrócie i podpis autora", () => {
    expect(SCIEZKA_ZASADY_2027).toBe("/narzedzia/zasady-2027");
    expect(T.metaTitle).toBe("7 zasad na 2027 do instrukcji asystenta AI | LessManual");
    expect(T.sekcje.map((s) => s.tytul)).toEqual([
      "7 zasad w skrócie",
      "Wklej to do instrukcji asystenta",
      "Gdzie wkleić",
      "Jak to wypadło w mojej próbie",
    ]);
    const skrot = T.sekcje[0].elementy[0];
    expect(skrot.typ === "numerowana" ? skrot.punkty : []).toHaveLength(7);
    expect(T.podpis).toBe("Bartek Chudzik, LessManual");
  });

  it("nie ma długich myślników (em-dash / en-dash)", () => {
    expect(JSON.stringify(T)).not.toMatch(/[\u2013\u2014]/);
  });
});
