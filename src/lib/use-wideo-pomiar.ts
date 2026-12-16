"use client";

import { useEffect, type RefObject } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  dodajPrzedzial,
  pokrycieSekundy,
  przyrostObejrzany,
  progiDoWyslania,
  zdarzenieDlaProgu,
  type Prog,
  type Przedzial,
} from "@/lib/wideo-pomiar";

export type OpisFilmu = {
  // Stały identyfikator filmu w GA4: `hero`, `system_<id działu>`.
  film: string;
  // Nazwa pliku źródła (np. `hero-v2-1-169.mp4`): po podmianie renderu da się porównać wersje w raporcie.
  wersja: string;
};

type StanOgladania = {
  wyslane: Prog[];
  przedzialy: Przedzial[];
  // Suma czasu oglądania z powtórkami (do `wideo_obejrzane_s`); progi liczy pokrycie osi, nie ta suma.
  obejrzane: number;
  ostatniCzas: number | null;
  wyslaneSekundy: number;
  dzwiekWyslany: boolean;
};

const TELEFON = "(max-width: 600px)";

// „Na wizytę”: stan żyje w module, więc przeżywa odmontowanie panelu systemu i nie dubluje progów po powrocie.
// Przeładowanie strony zaczyna nową wizytę.
const STANY = new Map<string, StanOgladania>();

function stanFilmu(film: string): StanOgladania {
  const istniejacy = STANY.get(film);
  if (istniejacy) return istniejacy;
  const nowy: StanOgladania = { wyslane: [], przedzialy: [], obejrzane: 0, ostatniCzas: null, wyslaneSekundy: 0, dzwiekWyslany: false };
  STANY.set(film, nowy);
  return nowy;
}

export function nazwaPliku(src: string): string {
  return src.split("/").pop() ?? src;
}

// Adapter: podpina pomiar pod element <video>. Zdarzenia idą przez `trackEvent`, czyli tylko po zgodzie na analitykę
// (bez zgody gtag nie istnieje i `trackEvent` zwraca false). Próg zaliczamy dopiero po udanej wysyłce, więc zgoda
// udzielona w trakcie filmu nie gubi startu. W params są tylko dane techniczne, zero adresów i danych osobowych.
export function useWideoPomiar(ref: RefObject<HTMLVideoElement | null>, opis: OpisFilmu): void {
  const { film, wersja } = opis;

  useEffect(() => {
    const wideo = ref.current;
    if (!wideo) return;
    const stan = stanFilmu(film);
    let bylWyciszony = wideo.muted;

    const wspolne = () => ({
      film,
      wersja,
      dlugosc_s: Math.round(Number.isFinite(wideo.duration) ? wideo.duration : 0),
      wyciszony: wideo.muted,
      ekran: window.matchMedia(TELEFON).matches ? "mobile" : "desktop",
    });

    const wyslijProgi = () => {
      for (const prog of progiDoWyslania(pokrycieSekundy(stan.przedzialy), wideo.duration, stan.wyslane)) {
        const zdarzenie = zdarzenieDlaProgu(prog);
        const params = {
          ...wspolne(),
          ...("procent" in zdarzenie ? { procent: zdarzenie.procent } : {}),
          ...(prog === "start" ? { autostart: wideo.autoplay } : {}),
        };
        if (!trackEvent(zdarzenie.nazwa, params)) return;
        stan.wyslane.push(prog);
      }
    };

    const wyslijObejrzane = () => {
      // GA4 sumuje `obejrzane_s` między zdarzeniami, więc wysyłamy przyrost od ostatniej udanej wysyłki.
      // Suma narastająca idzie osobno (`obejrzane_lacznie_s`) i nie wolno jej sumować w raporcie.
      const lacznie = Math.round(stan.obejrzane);
      const przyrost = lacznie - stan.wyslaneSekundy;
      if (przyrost <= 0) return;
      if (trackEvent("wideo_obejrzane_s", { ...wspolne(), obejrzane_s: przyrost, obejrzane_lacznie_s: lacznie })) {
        stan.wyslaneSekundy = lacznie;
      }
    };

    const naPostepie = () => {
      const przyrost = przyrostObejrzany(stan.ostatniCzas, wideo.currentTime);
      if (przyrost > 0 && stan.ostatniCzas !== null) {
        stan.obejrzane += przyrost;
        stan.przedzialy = dodajPrzedzial(stan.przedzialy, stan.ostatniCzas, wideo.currentTime);
      }
      stan.ostatniCzas = wideo.currentTime;
      wyslijProgi();
    };
    // Skok, start i pauza zrywają ciągłość: następny odczyt nie liczy przyrostu od starej pozycji.
    const zerwijCiaglosc = () => {
      stan.ostatniCzas = null;
    };
    const naStarcie = () => {
      stan.ostatniCzas = wideo.currentTime;
    };
    const naPauzie = () => {
      stan.ostatniCzas = null;
      const udzial = Number.isFinite(wideo.duration) && wideo.duration > 0 ? stan.obejrzane / wideo.duration : 0;
      if (udzial > 0.5) wyslijObejrzane();
    };
    const naGlosnosci = () => {
      if (bylWyciszony && !wideo.muted && !stan.dzwiekWyslany) {
        if (trackEvent("wideo_dzwiek_wlaczony", wspolne())) stan.dzwiekWyslany = true;
      }
      bylWyciszony = wideo.muted;
    };
    const naUkryciu = () => {
      if (document.visibilityState === "hidden") wyslijObejrzane();
    };
    const naWyjsciu = () => wyslijObejrzane();

    wideo.addEventListener("timeupdate", naPostepie);
    wideo.addEventListener("seeking", zerwijCiaglosc);
    wideo.addEventListener("play", naStarcie);
    wideo.addEventListener("playing", naStarcie);
    wideo.addEventListener("pause", naPauzie);
    wideo.addEventListener("ended", naPauzie);
    wideo.addEventListener("volumechange", naGlosnosci);
    document.addEventListener("visibilitychange", naUkryciu);
    window.addEventListener("pagehide", naWyjsciu);

    return () => {
      // Odmontowanie panelu to też wyjście z filmu.
      wyslijObejrzane();
      wideo.removeEventListener("timeupdate", naPostepie);
      wideo.removeEventListener("seeking", zerwijCiaglosc);
      wideo.removeEventListener("play", naStarcie);
      wideo.removeEventListener("playing", naStarcie);
      wideo.removeEventListener("pause", naPauzie);
      wideo.removeEventListener("ended", naPauzie);
      wideo.removeEventListener("volumechange", naGlosnosci);
      document.removeEventListener("visibilitychange", naUkryciu);
      window.removeEventListener("pagehide", naWyjsciu);
    };
  }, [ref, film, wersja]);
}
