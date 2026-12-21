import { describe, expect, it } from "vitest";
import { sanitizeBlogHtml } from "./sanitize-blog-html";

describe("sanitizeBlogHtml", () => {
  it("removes executable markup and unsafe URLs", () => {
    const html = [
      '<script>alert("xss")</script>',
      '<img src="https://example.com/image.jpg" onerror="alert(1)">',
      '<a href="javascript:alert(1)">niebezpieczny link</a>',
    ].join("");

    const result = sanitizeBlogHtml(html);

    expect(result).not.toContain("<script");
    expect(result).not.toContain("alert");
    expect(result).not.toContain("onerror");
    expect(result).not.toContain("javascript:");
  });

  it("keeps the editorial elements used in published articles", () => {
    const html =
      '<h2 id="proces">Proces</h2><p>Treść z <strong>ważnym</strong> fragmentem.</p><a href="https://www.lessmanual.ai/oferta">Oferta</a>';

    const result = sanitizeBlogHtml(html);

    expect(result).toContain('<h2 id="proces">Proces</h2>');
    expect(result).toContain("<strong>ważnym</strong>");
    expect(result).toContain('href="https://www.lessmanual.ai/oferta"');
  });

  // Bez width i height tekst skacze przy doczytaniu grafiki, a bez ścieżki od korzenia plik z public/ się nie pokaże.
  it("zachowuje grafikę z podpisem, wymiarami i adresem z katalogu public", () => {
    const html =
      '<figure><img src="/images/blog/a.webp" alt="Opis: 690-1 990 zł" width="1200" height="1498" loading="lazy" /><figcaption>Podpis „w cudzysłowie”</figcaption></figure>';

    expect(sanitizeBlogHtml(html)).toBe(html);
  });

  // Audyt CMO 13.12: 23 wpisy mają w treści pełny dokument z <head><title>, 32 mają własny <h1>. Usunięcie samych
  // znaczników zostawiało ich tekst, więc nad pierwszym akapitem stał dwa razy luźny tytuł wpisu. H1 strona bierze
  // z pola tytułu, więc tekst obu znaczników z treści znika w całości.
  it("usuwa tekst tytułu dokumentu i nagłówka H1 z treści, a zostawia akapity", () => {
    const html = [
      "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Ile kosztuje agent AI? Cennik 2026</title>",
      "<style>p{color:red}</style></head><body>",
      "<h1>Ile kosztuje agent AI? Cennik 2026</h1><p>Pierwszy akapit wpisu.</p><h2>Ceny</h2></body></html>",
    ].join("");

    const result = sanitizeBlogHtml(html);

    expect(result).not.toContain("Ile kosztuje agent AI? Cennik 2026");
    expect(result).not.toContain("color:red");
    expect(result).toBe("<p>Pierwszy akapit wpisu.</p><h2>Ceny</h2>");
  });

  it("usuwa linię kategorii i daty ze starego szablonu, ale zostawia wstęp w nagłówku artykułu", () => {
    const html = [
      '<div class="article-meta">Kategoria: <strong>ai</strong> | Opublikowano: kwiecień 2026</div>',
      '<header><div class="category">ai-automation</div><h1>Tytuł</h1><p class="lead">Wstęp wpisu.</p></header>',
    ].join("");

    expect(sanitizeBlogHtml(html)).toBe("<p>Wstęp wpisu.</p>");
  });

  it("dalej wycina tekst skryptów, bo lista znaczników bez tekstu zastępuje domyślną", () => {
    const result = sanitizeBlogHtml("<p>A</p><noscript>ukryte</noscript><textarea>pole</textarea><script>x()</script>");

    expect(result).toBe("<p>A</p>");
  });
});
