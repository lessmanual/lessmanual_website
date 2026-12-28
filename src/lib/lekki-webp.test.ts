import { describe, expect, it } from "vitest";
import { FILM_HERO, HOME_V4 } from "@/content/home-v4";
import { filmySeo, videoObjectSchema } from "@/content/filmy-seo";
import { czyLekkiWebp } from "@/lib/lekki-webp";

describe("czyLekkiWebp", () => {
  it("poznaje webp po rozszerzeniu, także z parametrem", () => {
    expect(czyLekkiWebp("https://x.supabase.co/a-1200.webp")).toBe(true);
    expect(czyLekkiWebp("/images/blog/a.webp?v=2")).toBe(true);
  });

  it("nie myli ciężkiego PNG i JPG z webp", () => {
    expect(czyLekkiWebp("https://x.supabase.co/a.png")).toBe(false);
    expect(czyLekkiWebp("https://x.supabase.co/a.webp.png")).toBe(false);
    expect(czyLekkiWebp("/a.jpg")).toBe(false);
  });
});

// Po limicie Vercela /_next/image oddaje 402, więc okładka filmu w JPG znikłaby ze strony (28.12.2026).
describe("okładki filmów", () => {
  it("wszystkie są lekkim webp", () => {
    expect(HOME_V4.hero.film).toBeTruthy();
    for (const plakat of [FILM_HERO?.szeroki.plakat, FILM_HERO?.pionowy.plakat]) expect(czyLekkiWebp(plakat ?? "")).toBe(true);
    for (const film of filmySeo()) expect(czyLekkiWebp(videoObjectSchema(film).thumbnailUrl), film.id).toBe(true);
  });
});
