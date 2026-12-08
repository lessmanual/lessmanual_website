import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PYTANIA } from "@/content/formularz";
import { HOME_V4 } from "@/content/home-v4";
import { META, SITE_URL } from "@/content/site";
import { STRONY_INDEKSOWANE } from "./strony-indeksowane";

const llms = readFileSync(path.join(process.cwd(), "public/llms.txt"), "utf-8");

// llms.txt to higiena, nie czynnik widoczności (Google 15.06.2026, kanon SEO/GEO). Skoro już jest,
// nie może mówić czegoś innego niż strona: przy kroku formularza z 10 na 6 pytań został stary opis.
describe("public/llms.txt", () => {
  it("opisuje firmę tym samym zdaniem co dane strukturalne", () => {
    expect(llms).toContain(META.llmsSentence);
  });

  it("linkuje każdą stronę z mapy witryny", () => {
    for (const strona of STRONY_INDEKSOWANE) {
      expect(llms, strona.path || "/").toContain(`${SITE_URL}${strona.path || "/"}`);
    }
  });

  it("zgadza się z formularzem i danymi firmy ze stopki", () => {
    expect(llms).toContain(`${PYTANIA.length} krótkich pytań`);
    expect(llms).not.toMatch(/10 pytań/);
    for (const fragment of ["ul. Długa 33", "05-530", "NIP 1231589909"]) {
      expect(HOME_V4.stopka.dane).toContain(fragment);
      expect(llms).toContain(fragment);
    }
  });

  it("podaje ceny z kafli Współpracy", () => {
    for (const kafel of HOME_V4.wspolpraca.ceny.kafle) {
      if (/\d/.test(kafel.kwota)) expect(llms).toContain(kafel.kwota.replace("od ", ""));
    }
  });
});
