// Czysty stan modułu działu (hero, rzut, kotwice). Bez I/O: zdarzenia i przewijanie robi DzialProvider.
import { DZIALY, type DzialId } from "@/content/home-v4";

export type SposobZmiany = "hero" | "rzut" | "kotwica";

export type StanDzialu = {
  aktywny: DzialId;
  /** Panel działu otwarty w miejscu rzutu (uwaga Bartka 01.12: jedno miejsce na dział). Każdy wybór go otwiera. */
  panelOtwarty: boolean;
  /** Dział wybrany w hero; inne źródła go nie ruszają. */
  wybranyWHero: DzialId | null;
  /** Przybliżenie pokoju dzieje się tylko przy pierwszym wyborze. */
  byloPierwszeWybranie: boolean;
  przejscieZaliczone: boolean;
};

export type AkcjaDzialu =
  | { typ: "wybierz"; dzial: DzialId; z: SposobZmiany }
  | { typ: "zamknij" }
  | { typ: "przejscie_zaliczone" };

// `#system-<id>` to kotwica od 08.12 (Systemy zamiast Działów); `#dzial-<id>` zostaje, bo stare linki mogły się rozejść.
const KOTWICA = /^#(?:system|dzial)-([a-z]+)$/;

export function dzialZHasha(hash: string): DzialId | null {
  const id = KOTWICA.exec(hash)?.[1];
  return DZIALY.find((dzial) => dzial === id) ?? null;
}

export function stanPoczatkowy(hash: string): StanDzialu {
  const zKotwicy = dzialZHasha(hash);
  return {
    aktywny: zKotwicy ?? "telefony",
    panelOtwarty: zKotwicy !== null,
    wybranyWHero: null,
    byloPierwszeWybranie: false,
    przejscieZaliczone: false,
  };
}

export function zmienStan(stan: StanDzialu, akcja: AkcjaDzialu): StanDzialu {
  switch (akcja.typ) {
    case "wybierz":
      return {
        ...stan,
        aktywny: akcja.dzial,
        // Hero, pokój i link działu prowadzą do tego samego panelu, więc każde źródło go otwiera.
        panelOtwarty: true,
        wybranyWHero: akcja.z === "hero" ? akcja.dzial : stan.wybranyWHero,
        byloPierwszeWybranie: true,
        // Klawisz w hero od razu przewija do działów (uwaga Bartka 30.11: jeden klik). Przejście z obiektem leży po drodze
        // i w trybie obrotu ma ok. 230 svh, które w czasie płynnego przewijania skracają się do pasa; cel by uciekał.
        // Wybór w hero zalicza więc przejście przed przewinięciem (decyzja: animacja wtedy pomijana).
        przejscieZaliczone: stan.przejscieZaliczone || akcja.z === "hero",
      };
    // „Inny dział” wraca do rzutu; aktywny dział zostaje podświetlony na planie.
    case "zamknij":
      return { ...stan, panelOtwarty: false };
    case "przejscie_zaliczone":
      return { ...stan, przejscieZaliczone: true };
  }
}

export function zdarzenieRoomOpen(
  przed: StanDzialu,
  po: StanDzialu,
  z: SposobZmiany,
): { nazwa: "room_open"; params: { dzial: DzialId; z: SposobZmiany } } | null {
  // Otwarcie panelu tego samego działu (np. Telefony, aktywne od wejścia) też jest wejściem do pokoju.
  const otwarcie = !przed.panelOtwarty && po.panelOtwarty;
  if (przed.aktywny === po.aktywny && !otwarcie) return null;
  return { nazwa: "room_open", params: { dzial: po.aktywny, z } };
}
