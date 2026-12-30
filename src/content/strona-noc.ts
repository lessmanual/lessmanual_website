// Napisy interfejsu nowej strony głównej (D + A, wybór Bartka 30.12.2026) i położenie pokoi na obrazie firmy nocą.
// Treść o firmie, systemach i współpracy zostaje w home-v4.ts; tu są tylko podpisy przycisków i wzór dokumentu.
import { HOME_V4, type DzialId } from "./home-v4";
import { utwardz } from "@/lib/twarde-spacje";

export const NAPISY_NOC = utwardz({
  kliknijPokoj: "Kliknij pokój",
  kliknijPokojDalej: "i obejrzyj system na filmie",
  nastepnyPokoj: "Następny pokój:",
  calaFirma: "Wróć do całej firmy",
  listaFilmow: "Filmy systemów",
  wlaczDzwiek: "Włącz dźwięk",
  wycisz: "Wycisz",
  zamknijFilm: "Zamknij film",
  wszystkieNarzedzia: "Zobacz wszystkie narzędzia",
  tytulFilmuHero: "Kim jesteśmy i jak zaczynamy",
  altFirmy: "Firma widziana z góry po zmroku: recepcja, marketing, sprzedaż, operacje i logistyka",
  altSortowni: "Sortownia: koperty, telefony, dokumenty i paczki rozjeżdżają się na pięć torów",
  rodzajWiadomosci: "Rodzaj wiadomości",
  // Wzór dokumentu z filmu o współpracy. Pola bez liczb, bo to wzór, a nie zakres konkretnego klienta.
  zakres: {
    opis: "Wzór zakresu na piśmie z polami: efekt, pomiar, etapy i cena etapu",
    tytul: "Zakres systemu",
    efekt: ["Efekt", "z", "h do", "h ręcznej pracy tygodniowo"],
    wiersze: [
      ["Pomiar", "metoda i źródło liczb"],
      ["Etap 1", "osobny odbiór"],
      ["Etap 2", "osobny odbiór"],
      ["Cena etapu", "zapisana przed startem"],
    ],
    podpis: "Wzór dokumentu",
  },
} as const);

type Pokoj = {
  /** Wielokąt podłogi w ułamkach szerokości i wysokości obrazu (rzut kamery z Blendera). */
  podloga: string;
  /** Środek etykiety w procentach obrazu. */
  etykieta: readonly [number, number];
};

export const POKOJE: Readonly<Record<DzialId, Pokoj>> = {
  telefony: { podloga: "0.241,0.7939 0.424,0.6392 0.563,0.7842 0.38,0.9389", etykieta: [38.5, 83.5] },
  marketing: { podloga: "0.0712,0.6167 0.2541,0.462 0.424,0.6392 0.241,0.7939", etykieta: [21.5, 70] },
  sprzedaz: { podloga: "0.2541,0.462 0.4428,0.3025 0.6126,0.4797 0.424,0.6392", etykieta: [43, 52] },
  zamowienia: { podloga: "0.424,0.6392 0.6126,0.4797 0.7516,0.6246 0.563,0.7842", etykieta: [60, 68.5] },
  logistyka: { podloga: "0.4428,0.3025 0.62,0.1527 0.9288,0.4748 0.7516,0.6246", etykieta: [74, 43] },
};

/** Efekt systemu w pokoju: zdanie z liczbą z wdrożenia, a gdy dział jej nie ma, efekt z karty filmu. */
export function efektPokoju(id: DzialId): string {
  const { karty } = HOME_V4.dzialy.lista[id];
  const { efekt } = karty[0];
  const przyklad = karty.find((k) => k.rodzaj === "przyklad");
  const dowod = przyklad?.rodzaj === "przyklad" ? przyklad.drugiDowod : null;
  return dowod && /\d/.test(dowod) && !/\d/.test(efekt) ? dowod : efekt;
}

/** „SMS-a” i liczba z jednostką nie łamią się między wierszami. */
export function bezLamania(tekst: string): string {
  return tekst.replace(/SMS-(a|em)/g, "SMS\u2060-\u2060$1").replace(/(\d) (l|kart|zgrz|opini)/g, "$1\u00a0$2");
}
