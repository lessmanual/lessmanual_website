import { describe, expect, it } from "vitest";
import { NOINDEX_BLOG_SLUGS } from "./blog-noindex";
import { czyWpisKosztowy, WPISY_KOSZTOWE } from "./blog-koszty";

describe("czyWpisKosztowy", () => {
  it("rozpoznaje trzy wpisy kosztowe z największym ruchem oraz drugi wpis o chatbocie", () => {
    expect(czyWpisKosztowy("ile-kosztuje-agent-ai")).toBe(true);
    expect(czyWpisKosztowy("ile-kosztuje-wdrozenie-ai-2026")).toBe(true);
    expect(czyWpisKosztowy("ile-kosztuje-chatbot-ai-polska")).toBe(true);
  });

  it("nie obejmuje wpisu o artykułach SEO ani innych wpisów, bo blok z systemami dotyczy tylko kosztów wdrożeń", () => {
    expect(czyWpisKosztowy("ile-kosztuje-artykul-seo")).toBe(false);
    expect(czyWpisKosztowy("cold-email-b2b-jak-pisac")).toBe(false);
    // Stary adres po 13.12 tylko przekierowuje (301), więc nie ma czego wiązać z mostem.
    expect(czyWpisKosztowy("ile-kosztuje-agent-ai-cennik-2026")).toBe(false);
  });

  it("nie zawiera wpisów ukrytych przed Google, bo blok kierowałby ruch z noindexu", () => {
    for (const slug of WPISY_KOSZTOWE) expect(NOINDEX_BLOG_SLUGS).not.toContain(slug);
  });
});
