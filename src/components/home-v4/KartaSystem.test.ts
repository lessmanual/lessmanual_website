// @vitest-environment jsdom
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { HOME_V4, type KartaFilm } from "@/content/home-v4";
import { FilmSystemu, TrzyObrazki } from "./KartaSystem";

// Dziś żaden system nie ma filmu, więc działający przycisk odtwarzania nie pojawia się na stronie i Playwright go nie
// sprawdzi; wariant z filmem testujemy tu. Pole `film` to `{ src, poster, napisy }` (16:9), które CTO wpisze w treści.
const karta: KartaFilm = {
  ...HOME_V4.dzialy.lista.telefony.karty[0],
  film: { src: "/film.mp4", poster: "/poster.jpg", napisy: null },
};

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
// jsdom nie odtwarza mediów; play() zwraca tu spełnioną obietnicę jak w przeglądarce.
Reflect.set(HTMLMediaElement.prototype, "play", () => Promise.resolve());
let sprzatanie: (() => void) | null = null;
afterEach(() => sprzatanie?.());

function wyrenderuj(element: ReactElement): HTMLElement {
  const kontener = document.createElement("div");
  document.body.append(kontener);
  const root = createRoot(kontener);
  act(() => root.render(element));
  sprzatanie = () => {
    act(() => root.unmount());
    kontener.remove();
  };
  return kontener;
}

const film = (k: KartaFilm): HTMLElement => wyrenderuj(createElement(FilmSystemu, { karta: k, dzial: "telefony" }));

describe("film systemu z plikiem", () => {
  it("przycisk mówi, co zrobi, z tytułem systemu", () => {
    const kontener = film(karta);
    const przycisk = kontener.querySelector('[data-qa="odtworz"]');
    expect(przycisk?.getAttribute("aria-label")).toBe(`${HOME_V4.dzialy.dostepnosc.odtworzFilm}: ${karta.tytul}`);
  });

  it("plakat i napisy z pola film trafiają do odtwarzacza", () => {
    const z: KartaFilm = { ...karta, film: { src: "/film.mp4", poster: "/poster.jpg", napisy: "/napisy.vtt" } };
    const wideo = film(z).querySelector("video");
    expect(wideo?.getAttribute("poster")).toBe("/poster.jpg");
    expect(wideo?.querySelector("track")?.getAttribute("src")).toBe("/napisy.vtt");
  });

  it("po kliknięciu fokus jest na filmie, nie na body, bo przycisk znika", () => {
    const kontener = film(karta);
    const przycisk = kontener.querySelector('[data-qa="odtworz"]');
    if (!(przycisk instanceof HTMLButtonElement)) throw new Error("brak przycisku odtwarzania");
    przycisk.focus();
    act(() => przycisk.click());
    expect(document.activeElement?.tagName).toBe("VIDEO");
    expect(kontener.querySelector('[data-qa="odtworz"]')).toBeNull();
    expect(kontener.querySelector("video")?.hasAttribute("controls")).toBe(true);
  });
});

describe("film systemu bez pliku", () => {
  it("plakat z podpisem „Film wkrótce” i bez martwego przycisku play, bo filmów jeszcze nie ma", () => {
    const kontener = film(HOME_V4.dzialy.lista.telefony.karty[0]);
    expect(kontener.querySelector("button")).toBeNull();
    expect(kontener.querySelector("video")).toBeNull();
    expect(kontener.textContent).toContain(HOME_V4.dzialy.panel.filmWkrotce);
    expect(kontener.textContent).toContain(HOME_V4.dzialy.lista.telefony.karty[0].tytul);
  });
});

describe("trzy obrazki", () => {
  it("Przed, System i Efekt z problemem, rozwiązaniem i jedną dużą liczbą", () => {
    const k = HOME_V4.dzialy.lista.marketing.karty[0];
    const kontener = wyrenderuj(createElement(TrzyObrazki, { karta: k, dzial: "marketing" }));
    const [przed, system, efekt] = HOME_V4.dzialy.etykiety;
    const etykiety = [...kontener.querySelectorAll("dt")].map((dt) => dt.textContent);
    expect(etykiety).toEqual([przed, system, efekt]);
    expect(kontener.textContent).toContain(k.problem);
    expect(kontener.textContent).toContain(k.rozwiazanie);
    expect(kontener.querySelector('[data-qa="liczba"]')?.textContent).toBe("2 906");
  });
});
