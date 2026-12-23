import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { BLENDER_ANIMACJA as T, SCIEZKA_BLENDER } from "./blender-animacja";

const OCZEKIWANE_SHA256 = "ce91f98e16ba0bb27cd14b4ba8ec9c0fdd4a6f2af01cf2060645409ed8187999";

describe("strona /narzedzia/blender z instrukcją SKILL.md", () => {
  it("ma treść pola polecenie zgodną co do bajta (sha256) ze źródłowym SKILL.md", () => {
    const actualSha = createHash("sha256").update(T.polecenie, "utf8").digest("hex");
    expect(actualSha).toBe(OCZEKIWANE_SHA256);
  });

  it("zawiera pełny nagłówek YAML i kluczowe sekcje instrukcji Blendera 5.3.0", () => {
    expect(T.polecenie.startsWith("---\nname: blender-animacja-produktowa\n")).toBe(true);
    for (const fraza of [
      "5.3.0",
      "BLENDER_EEVEE",
      "build_hdri",
      "def lathe(",
      "Błędy, na które naprawdę trafiliśmy",
      "Czego ten skill nie obejmuje",
    ]) {
      expect(T.polecenie).toContain(fraza);
    }
  });

  it("nie ma długich myślników w instrukcji i ma 5 kroków oraz ścieżkę /narzedzia/blender", () => {
    expect(T.polecenie).not.toMatch(/[\u2013\u2014]/);
    expect(T.kroki).toHaveLength(5);
    expect(SCIEZKA_BLENDER).toBe("/narzedzia/blender");
  });
});

describe("/narzedzia/blender poza wyszukiwarką", async () => {
  const { metadata } = await import("@/app/narzedzia/blender/page");
  const { STRONY_INDEKSOWANE } = await import("@/lib/strony-indeksowane");

  it("ma noindex i nie stoi w mapie witryny, bo link idzie tylko w wiadomości", () => {
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(STRONY_INDEKSOWANE.map((s) => s.path)).not.toContain(SCIEZKA_BLENDER);
  });
});
