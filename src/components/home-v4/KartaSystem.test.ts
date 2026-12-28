// @vitest-environment jsdom
import { act, createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { HOME_V4, type KartaFilm } from "@/content/home-v4";
import { filmSeo } from "@/content/filmy-seo";
import { twardeSpacje } from "@/lib/twarde-spacje";
import { FilmSystemu, TrzyObrazki, WarunkiSystemu } from "./KartaSystem";

// Warianty z filmem i bez niego (pole `film` = null) testujemy tu, na własnych kartach, niezależnie od treści strony.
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

  // Atrybut `poster` pobierałby surowy JPG 1920x1080; plakat jako obraz Next idzie przez /_next/image (AVIF/WebP) i leniwie.
  it("plakat jest leniwym obrazem Next, a nie atrybutem poster, i znika po starcie filmu", () => {
    const z: KartaFilm = { ...karta, film: { src: "/film.mp4", poster: "/poster.jpg", napisy: "/napisy.vtt" } };
    const kontener = film(z);
    expect(kontener.querySelector("video")?.hasAttribute("poster")).toBe(false);
    const plakat = kontener.querySelector("img");
    expect(plakat?.getAttribute("src")).toContain("/_next/image?url=%2Fposter.jpg");
    expect(plakat?.getAttribute("loading")).toBe("lazy");
    const przycisk = kontener.querySelector('[data-qa="odtworz"]');
    if (!(przycisk instanceof HTMLButtonElement)) throw new Error("brak przycisku odtwarzania");
    act(() => przycisk.click());
    expect(kontener.querySelector("img")).toBeNull();
  });

  it("lekki plakat webp idzie wprost, bez /_next/image (402 po limicie Vercela)", () => {
    const z: KartaFilm = { ...karta, film: { src: "/film.mp4", poster: "/poster.webp", napisy: "/napisy.vtt" } };
    expect(film(z).querySelector("img")?.getAttribute("src")).toBe("/poster.webp");
  });

  it("napisy z pola film trafiają do odtwarzacza", () => {
    const z: KartaFilm = { ...karta, film: { src: "/film.mp4", poster: "/poster.jpg", napisy: "/napisy.vtt" } };
    expect(film(z).querySelector("video track")?.getAttribute("src")).toBe("/napisy.vtt");
  });

  it("ścieżka napisów jest kind=captions bez default, bo napisy są wypalone w obrazie i nie mogą się dublować", () => {
    const z: KartaFilm = { ...karta, film: { src: "/film.mp4", poster: "/poster.jpg", napisy: "/napisy.vtt" } };
    const sciezka = film(z).querySelector("track");
    expect(sciezka?.getAttribute("kind")).toBe("captions");
    expect(sciezka?.hasAttribute("default")).toBe(false);
  });

  it("film startuje po kliknięciu, z plakatem i bez wczytywania z góry", () => {
    const wideo = film(karta).querySelector("video");
    expect(wideo?.getAttribute("preload")).toBe("none");
    expect(wideo?.hasAttribute("autoplay")).toBe(false);
    expect(wideo?.hasAttribute("muted")).toBe(false);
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

describe("trzy obrazki", () => {
  it("Przed, System, Efekt i Czego nie zrobi: problem, rozwiązanie, jedna duża liczba i dwa zakazy", () => {
    const k = HOME_V4.dzialy.lista.logistyka.karty[0];
    const kontener = wyrenderuj(createElement(TrzyObrazki, { karta: k, dzial: "logistyka" }));
    const [przed, system, efekt, czegoNieZrobi] = HOME_V4.dzialy.etykiety;
    const etykiety = [...kontener.querySelectorAll("dt")].map((dt) => dt.textContent);
    expect(etykiety).toEqual([przed, system, efekt, czegoNieZrobi]);
    expect(kontener.textContent).toContain(k.problem);
    expect(kontener.textContent).toContain(k.rozwiazanie);
    expect(kontener.querySelector('[data-qa="liczba"]')?.textContent).toBe("325");
    const zakazy = [...kontener.querySelectorAll('[data-qa="czego-nie-zrobi"] li')].map((li) => li.textContent);
    expect(zakazy).toEqual([...k.czegoNieZrobi]);
  });

  it("warunki oferty z filmu są widoczne jako zwykły tekst, a system bez warunków nie rysuje nic", () => {
    const k = HOME_V4.dzialy.lista.sprzedaz.karty[0];
    const kontener = wyrenderuj(createElement(WarunkiSystemu, { karta: k }));
    expect([...kontener.querySelectorAll("li")].map((li) => li.textContent)).toEqual([...k.warunki]);
    sprzatanie?.();
    const pusty = wyrenderuj(createElement(WarunkiSystemu, { karta: { ...k, warunki: [] } }));
    expect(pusty.innerHTML).toBe("");
  });
});

describe("transkrypcja pod filmem", () => {
  it("jest zwiniętym <details> z pełnym tekstem lektora, bez atrybutu hidden, bo ma być dostępna dla człowieka", () => {
    const dane = filmSeo("telefony");
    if (dane === null) throw new Error("brak filmu Telefonów");
    const kontener = film(karta);
    const szczegoly = kontener.querySelector("details");
    expect(szczegoly?.hasAttribute("open")).toBe(false);
    expect(szczegoly?.hasAttribute("hidden")).toBe(false);
    expect(szczegoly?.querySelector("summary")?.textContent).toBe(HOME_V4.dzialy.panel.transkrypcja);
    expect(szczegoly?.querySelector("p")?.textContent).toBe(twardeSpacje(dane.transkrypcja));
  });
});
