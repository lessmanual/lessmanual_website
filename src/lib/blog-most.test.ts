import { describe, expect, it } from "vitest";
import { BLOG_MOST } from "@/content/blog-most";
import { CENA_PIERWSZEGO_SYSTEMU, HOME_V4 } from "@/content/home-v4";
import { getSystemPage } from "@/content/systemy";
import { zdarzenieMostu } from "./blog-most";
import { bezTwardychSpacji } from "./twarde-spacje";

describe("zdarzenie mostu z bloga", () => {
  it("niesie slug wpisu i cel, żeby w GA4 było widać, który wpis prowadzi do formularza", () => {
    expect(zdarzenieMostu("ile-kosztuje-wdrozenie-ai-2026", "formularz")).toEqual({
      nazwa: "blog_most_klik",
      parametry: { wpis: "ile-kosztuje-wdrozenie-ai-2026", cel: "formularz" },
    });
    expect(zdarzenieMostu("x", "systemy").parametry.cel).toBe("systemy");
  });
});

describe("treść mostu z bloga", () => {
  it("bierze opis systemu ze strony systemu, a nie z kopii", () => {
    expect(BLOG_MOST.akapity[0]).toBe(getSystemPage("odczyt-dokumentow")?.lead);
    expect(bezTwardychSpacji(BLOG_MOST.akapity[0])).toContain("od kwietnia do grudnia 2026 system wpisał 325 dokumentów przyjęcia");
  });

  it("zdanie o cenie jest to samo co w FAQ strony głównej", () => {
    const koszt = HOME_V4.faq.pytania.find((pytanie) => pytanie.id === "koszt");
    expect(bezTwardychSpacji(koszt?.a ?? "")).toContain(CENA_PIERWSZEGO_SYSTEMU);
    expect(bezTwardychSpacji(BLOG_MOST.akapity[1])).toBe(
      "Pierwszy system zwykle kosztuje od kilkunastu tys. zł netto. Cenę dla Twojej firmy dostajesz na piśmie po rozmowie.",
    );
  });

  it("używa filmu Logistyki 16:9 z napisami i plakietki ze strony", () => {
    expect(BLOG_MOST.film).toEqual({
      src: "/wideo/systemy/logistyka/logistyka-v2-169.mp4",
      poster: "/wideo/systemy/logistyka/logistyka-v2-169.webp",
      napisy: "/wideo/systemy/logistyka/logistyka-v2.vtt",
    });
    expect(bezTwardychSpacji(BLOG_MOST.plakietka)).toBe("Działa u klientów, dane przykładowe");
  });

  it("przyciski prowadzą do formularza i do listy systemów", () => {
    expect(BLOG_MOST.przyciski.formularz.href).toBe("/#formularz");
    expect(BLOG_MOST.przyciski.systemy.href).toBe("/systemy");
  });
});
