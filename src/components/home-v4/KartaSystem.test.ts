// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { HOME_V4, type KartaFilm } from "@/content/home-v4";
import { KartaSystem } from "./KartaSystem";

// Dziś wszystkie karty mają film: null, więc przycisku nie ma na stronie i Playwright go nie sprawdzi; wariant z filmem testujemy tu.
const karta: KartaFilm = {
  ...HOME_V4.dzialy.lista.telefony.karty[0],
  film: { src: "/film.mp4", poster: "/poster.jpg", napisy: null },
};

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
// jsdom nie odtwarza mediów; play() zwraca tu spełnioną obietnicę jak w przeglądarce.
Reflect.set(HTMLMediaElement.prototype, "play", () => Promise.resolve());
let sprzatanie: (() => void) | null = null;
afterEach(() => sprzatanie?.());

function wyrenderuj(k: KartaFilm = karta): HTMLElement {
  const kontener = document.createElement("div");
  document.body.append(kontener);
  const root = createRoot(kontener);
  act(() => root.render(createElement(KartaSystem, { karta: k, etykiety: HOME_V4.dzialy.etykiety })));
  sprzatanie = () => {
    act(() => root.unmount());
    kontener.remove();
  };
  return kontener;
}

describe("KartaSystem z filmem", () => {
  it("przycisk mówi, co zrobi, z tytułem karty", () => {
    const kontener = wyrenderuj();
    const przycisk = kontener.querySelector('[data-qa="odtworz"]');
    expect(przycisk?.getAttribute("aria-label")).toBe(`${HOME_V4.dzialy.dostepnosc.odtworzFilm}: ${karta.tytul}`);
  });

  it("po kliknięciu fokus jest na filmie, nie na body, bo przycisk znika", () => {
    const kontener = wyrenderuj();
    const przycisk = kontener.querySelector('[data-qa="odtworz"]');
    if (!(przycisk instanceof HTMLButtonElement)) throw new Error("brak przycisku odtwarzania");
    przycisk.focus();
    act(() => przycisk.click());
    expect(document.activeElement?.tagName).toBe("VIDEO");
    expect(kontener.querySelector('[data-qa="odtworz"]')).toBeNull();
    expect(kontener.querySelector("video")?.hasAttribute("controls")).toBe(true);
  });
});

describe("KartaSystem bez filmu", () => {
  const bezFilmu: KartaFilm = { ...karta, film: null };

  it("nie ma kafla filmu, przycisku ani wideo, bo kafel z samym tytułem wyglądał jak zepsuty film", () => {
    const kontener = wyrenderuj(bezFilmu);
    expect(kontener.querySelector('[data-qa="film"]')).toBeNull();
    expect(kontener.querySelector('[data-qa="poster"]')).toBeNull();
    expect(kontener.querySelector('[data-qa="odtworz"]')).toBeNull();
    expect(kontener.querySelector("video")).toBeNull();
  });

  it("zostaje karta tekstowa: tytuł, plakietka, problem, rozwiązanie i efekt", () => {
    const tekst = wyrenderuj(bezFilmu).textContent ?? "";
    for (const fragment of [bezFilmu.tytul, bezFilmu.plakietka, bezFilmu.problem, bezFilmu.rozwiazanie, bezFilmu.efekt]) {
      expect(tekst).toContain(fragment);
    }
  });
});
