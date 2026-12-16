import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HOME_V4 } from "@/content/home-v4";
import { DowodLiczniki } from "./Dowod";

// P2 z QA 08.12: animowany licznik startował od 0, a drugi węzeł „dla czytnika” sklejał się z nim w „09” i „08”
// w markdownie dla botów. Liczby muszą być prawdziwe bez JS, czyli w HTML z serwera i w wariancie markdown.
describe("liczby Współpracy bez JS", () => {
  it("HTML z serwera ma wartości docelowe, nie zera", () => {
    const html = renderToStaticMarkup(<DowodLiczniki />);
    const tekst = html.replace(/<[^>]+>/g, "|");
    for (const d of HOME_V4.wspolpraca.dowod) {
      expect(tekst).toContain(`|${d.liczba}|`);
    }
    expect(tekst).not.toMatch(/\|0\d?\|/);
  });

  it("markdown dla botów mówi „9 systemów” i „8 firm”, bez zer wiodących", () => {
    const md = readFileSync(path.join(process.cwd(), "public/md/index.txt"), "utf-8");
    expect(md).toContain("9 systemów uruchomiliśmy u jednego klienta");
    expect(md).toContain("8 firm, dla których zbudowaliśmy");
    expect(md).not.toMatch(/\b0[89]\s*(systemów|firm)/);
  });
});
