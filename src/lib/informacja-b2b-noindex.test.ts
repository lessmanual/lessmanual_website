import { describe, expect, it } from "vitest";
import { metadata } from "@/app/informacja-kontakt-b2b/page";
import { STRONY_INDEKSOWANE } from "./strony-indeksowane";

// Informacja z art. 14 RODO ma link w mailach B2B, ale nie ma być w wynikach wyszukiwania (decyzja Bartka 08.12).
describe("/informacja-kontakt-b2b", () => {
  it("ma noindex i nie stoi na liście stron mapy witryny", () => {
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(STRONY_INDEKSOWANE.map((s) => s.path)).not.toContain("/informacja-kontakt-b2b");
  });
});
