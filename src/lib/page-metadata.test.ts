import { describe, expect, it } from "vitest";
import { pageMetadata } from "./page-metadata";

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
