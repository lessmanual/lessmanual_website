// @vitest-environment jsdom
import { act, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FilmSystemu } from "@/components/home-v4/KartaSystem";
import { HOME_V4 } from "@/content/home-v4";
import { useWideoPomiar } from "@/lib/use-wideo-pomiar";

// Test adaptera na prawdziwym elemencie <video> sterowanym zdarzeniami i fałszywym `window.gtag` (bez mocków trackEvent).
// Stan pomiaru żyje w module na wizytę, więc każdy test używa własnej nazwy filmu.
Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

type Wywolanie = { nazwa: string; params: Record<string, unknown> };

let wywolania: Wywolanie[] = [];
let korzen: Root | null = null;
let kontener: HTMLElement | null = null;

function podlaczGtag(): void {
  window.gtag = (...args: unknown[]) => {
    const [typ, nazwa, params] = args;
    if (typ === "event" && typeof nazwa === "string" && typeof params === "object" && params !== null) {
      wywolania.push({ nazwa, params: Object.fromEntries(Object.entries(params)) });
    }
  };
}

function Odtwarzacz({ film }: { film: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useWideoPomiar(ref, { film, wersja: "test.mp4" });
  return <video ref={ref} />;
}

function zamontuj(element: React.ReactElement): HTMLVideoElement {
  kontener = document.createElement("div");
  document.body.appendChild(kontener);
  korzen = createRoot(kontener);
  act(() => korzen?.render(element));
  const wideo = kontener.querySelector("video");
  if (!wideo) throw new Error("brak elementu video");
  let czas = 0;
  Object.defineProperty(wideo, "duration", { configurable: true, value: 40 });
  Object.defineProperty(wideo, "currentTime", { configurable: true, get: () => czas, set: (v: number) => (czas = v) });
  return wideo;
}

// Odtwarza fragment [od, do] krokami po 0,25 s jak `timeupdate`; kończy pauzą.
function graj(wideo: HTMLVideoElement, od: number, doKonca: number): void {
  act(() => {
    wideo.currentTime = od;
    wideo.dispatchEvent(new Event("play"));
    for (let t = od + 0.25; t <= doKonca; t += 0.25) {
      wideo.currentTime = t;
      wideo.dispatchEvent(new Event("timeupdate"));
    }
    wideo.dispatchEvent(new Event("pause"));
  });
}

function ukryjKarte(): void {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
}

const obejrzane = () => wywolania.filter((w) => w.nazwa === "wideo_obejrzane_s");
const sumaObejrzanych = () => obejrzane().reduce((suma, w) => suma + Number(w.params.obejrzane_s), 0);

beforeEach(() => {
  wywolania = [];
  podlaczGtag();
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }),
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
});

afterEach(() => {
  act(() => korzen?.unmount());
  kontener?.remove();
  korzen = null;
  kontener = null;
  Reflect.deleteProperty(window, "gtag");
  vi.restoreAllMocks();
});

describe("useWideoPomiar", () => {
  it("F1: kolejne wysyłki obejrzane_s to przyrosty, a ich suma równa się realnie obejrzanym sekundom", () => {
    const wideo = zamontuj(<Odtwarzacz film="t_f1" />);
    graj(wideo, 0, 10);
    ukryjKarte();
    graj(wideo, 10, 20);
    ukryjKarte();
    graj(wideo, 20, 30);
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(obejrzane().map((w) => w.params.obejrzane_s)).toEqual([10, 10, 10]);
    expect(sumaObejrzanych()).toBe(30);
    expect(obejrzane().map((w) => w.params.obejrzane_lacznie_s)).toEqual([10, 20, 30]);
  });

  it("wideo_dzwiek_wlaczony idzie raz, mimo ponownego wyciszenia i włączenia", () => {
    const wideo = zamontuj(<Odtwarzacz film="t_dzwiek" />);
    const przelacz = (wyciszony: boolean) =>
      act(() => {
        wideo.muted = wyciszony;
        wideo.dispatchEvent(new Event("volumechange"));
      });
    przelacz(true);
    przelacz(false);
    przelacz(true);
    przelacz(false);
    expect(wywolania.filter((w) => w.nazwa === "wideo_dzwiek_wlaczony")).toHaveLength(1);
  });

  it("zgoda udzielona w trakcie filmu: start i progi dochodzą, surowe zdarzenia sprzed zgody nie", () => {
    Reflect.deleteProperty(window, "gtag");
    const wideo = zamontuj(<Odtwarzacz film="t_zgoda" />);
    graj(wideo, 0, 3);
    expect(wywolania).toEqual([]);
    podlaczGtag();
    graj(wideo, 3, 12);
    expect(wywolania.map((w) => w.nazwa)).toEqual(["wideo_start", "wideo_postep"]);
    expect(wywolania[1]?.params).toMatchObject({ film: "t_zgoda", procent: 25, dlugosc_s: 40 });
  });

  it("F2: ponowne obejrzenie 0-20 s z 40 s daje 50%, nie 75%", () => {
    const wideo = zamontuj(<Odtwarzacz film="t_f2" />);
    graj(wideo, 0, 20);
    graj(wideo, 0, 20);
    const procenty = wywolania.filter((w) => w.nazwa === "wideo_postep").map((w) => w.params.procent);
    expect(procenty).toEqual([25, 50]);
  });

  it("przewinięcie do końca nie zalicza progów", () => {
    const wideo = zamontuj(<Odtwarzacz film="t_skok" />);
    graj(wideo, 0, 2);
    graj(wideo, 38, 39);
    expect(wywolania.map((w) => w.nazwa)).toEqual(["wideo_start"]);
  });

  it("film systemu w KartaSystem: film `system_<dział>` i wersja z nazwy pliku", () => {
    const karta = HOME_V4.dzialy.lista.telefony.karty[0];
    if (karta.rodzaj !== "film") throw new Error("pierwsza karta telefonów to film");
    const wideo = zamontuj(<FilmSystemu karta={karta} dzial="telefony" />);
    graj(wideo, 0, 12);
    const start = wywolania.find((w) => w.nazwa === "wideo_start");
    expect(start?.params).toMatchObject({ film: "system_telefony", wersja: "recepcja-v2-169.mp4", ekran: "desktop" });
    expect(wywolania.some((w) => w.nazwa === "wideo_postep")).toBe(true);
  });
});
