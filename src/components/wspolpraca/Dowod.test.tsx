import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HOME_V4 } from "@/content/home-v4";
import { DowodLiczniki } from "./Dowod";

// P2 z QA 08.12: animowany licznik startował od 0, a drugi węzeł „dla czytnika” sklejał się z nim w „09” i „08”.
// Liczby muszą być prawdziwe bez JS, czyli w HTML z serwera.
describe("liczby Współpracy bez JS", () => {
  it("HTML z serwera ma wartości docelowe, nie zera", () => {
    const html = renderToStaticMarkup(<DowodLiczniki />);
    const tekst = html.replace(/<[^>]+>/g, "|");
    for (const d of HOME_V4.wspolpraca.dowod) {
      expect(tekst).toContain(`|${d.liczba}|`);
    }
    expect(tekst).not.toMatch(/\|0\d?\|/);
  });
});
