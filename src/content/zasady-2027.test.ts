import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { SCIEZKA_ZASADY_2027, ZASADY_2027 as T } from "./zasady-2027";

const sha256 = (tekst: string) => createHash("sha256").update(tekst, "utf8").digest("hex");

// Blok kodu z POLECENIE.md (i z STRONA.md, są identyczne) w AI-OS, 29.12.2026. Przycisk Kopiuj kopiuje dokładnie ten tekst.
const SHA_POLECENIA = "62b05667e7bc1dbdae7b568c2b38e7e657d097590843f4099b2569d370975973";
// Cała treść strony wygenerowana z STRONA.md (sha256 STRONA.md w nagłówku zasady-2027.ts). Ręczna zmiana jednego słowa
// zmienia tę sumę: wtedy popraw STRONA.md i wygeneruj plik ponownie, zamiast przepisywać sumę.
const SHA_TRESCI = "1b638ee1c7c841f1ece135a8fcd33d7bbafb1a55d6c6dcfc03ff44050373c449";

describe("strona /narzedzia/zasady-2027 z treścią 1:1 z STRONA.md", () => {
  it("ma jeden blok do kopiowania zgodny co do bajta z POLECENIE.md", () => {
    expect(T.lista).toHaveLength(1);
    expect(sha256(T.lista[0].tresc)).toBe(SHA_POLECENIA);
  });

  it("ma całą treść strony bez ręcznych zmian względem wygenerowanej z STRONA.md", () => {
    expect(sha256(JSON.stringify(T))).toBe(SHA_TRESCI);
  });

  it("ma meta z STRONA.md, 7 zasad w skrócie i podpis autora", () => {
    expect(SCIEZKA_ZASADY_2027).toBe("/narzedzia/zasady-2027");
    expect(T.metaTitle).toBe("7 zasad na 2027 do instrukcji asystenta AI | LessManual");
    expect(T.przed[0].numerowana).toHaveLength(7);
    expect(T.po.map((s) => s.tytul)).toEqual(["Gdzie wkleić", "Jak to wypadło w mojej próbie"]);
    expect(T.podpis).toBe("Bartek Chudzik, LessManual");
  });

  it("nie ma długich myślników (em-dash / en-dash)", () => {
    expect(JSON.stringify(T)).not.toMatch(/[\u2013\u2014]/);
  });
});
