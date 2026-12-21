import { describe, expect, it } from "vitest";
import { blogSocialImage, OG_IMAGE, pageMetadata } from "./page-metadata";

describe("pageMetadata", () => {
  const meta = pageMetadata({ title: "Test | LessManual", description: "Opis testu.", path: "/faq" });

  // Regresja z audytu 08.12: podstrony miały twitter:title strony głównej, strony prawne także og:title.
  it("ustawia ten sam tytuł i opis w title, Open Graph i Twitterze", () => {
    expect(meta.title).toEqual({ absolute: "Test | LessManual" });
    expect(meta.openGraph).toMatchObject({ title: "Test | LessManual", description: "Opis testu." });
    expect(meta.twitter).toMatchObject({ title: "Test | LessManual", description: "Opis testu." });
  });

  it("buduje canonical i og:url z jednego adresu", () => {
    expect(meta.alternates?.canonical).toBe("https://www.lessmanual.ai/faq");
    expect(meta.openGraph).toMatchObject({ url: "https://www.lessmanual.ai/faq" });
  });

  it("dodaje noindex tylko na żądanie", () => {
    expect(meta.robots).toBeUndefined();
    expect(pageMetadata({ title: "t", description: "d", path: "/x", noindex: true }).robots).toEqual({
      index: false,
      follow: true,
    });
  });
});

describe("blogSocialImage", () => {
  // 21.12: wpisy bez okładki nie miały og:image ani twitter:image, więc udostępniony link nie miał obrazka.
  it("daje grafikę marki 1200x630, gdy wpis nie ma okładki", () => {
    expect(blogSocialImage({ featured_image: null, title_pl: "Wpis" })).toBe(OG_IMAGE);
    expect(blogSocialImage({ featured_image: "", title_pl: "Wpis" })).toBe(OG_IMAGE);
    expect(OG_IMAGE).toMatchObject({ url: "/opengraph-image", width: 1200, height: 630 });
  });

  it("zostawia okładkę wpisu z tytułem jako opisem", () => {
    expect(blogSocialImage({ featured_image: "https://example.com/a.png", title_pl: "Wpis" })).toEqual({
      url: "https://example.com/a.png",
      width: 1200,
      height: 630,
      alt: "Wpis",
    });
  });
});
