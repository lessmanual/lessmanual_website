import type { OdpowiedziZgloszenia, WybranaOdpowiedz } from "./typy";

// Wspólne dane do testów: poprawny komplet odpowiedzi na 6 pytań (właściciel firmy 31-100 osób, droga A).

export function odpowiedz(...ids: string[]): WybranaOdpowiedz {
  return { ids, teksty: {} };
}

export function odpowiedziPodstawowe(
  zmiany: Readonly<Record<string, WybranaOdpowiedz>> = {},
): OdpowiedziZgloszenia {
  return {
    bol: odpowiedz("dokumenty", "zamowienia"),
    etap: odpowiedz("wiem_co_boli"),
    rola: odpowiedz("wlasciciel"),
    wielkosc: odpowiedz("os_31_100"),
    budzet: odpowiedz("15_25k"),
    termin: odpowiedz("3_miesiace"),
    ...zmiany,
  };
}

/** Pola pytań usuniętych 01.12, które może jeszcze wysłać strona otwarta przed wdrożeniem (stary JS w karcie). */
export const ODPOWIEDZI_USUNIETYCH_PYTAN: Readonly<Record<string, WybranaOdpowiedz>> = {
  decyzja: odpowiedz("ja_sam"),
  programy: { ids: ["erp"], teksty: { erp: "Subiekt" } },
  powod: odpowiedz("konkurencja"),
  zrodlo: odpowiedz("chatgpt"),
};

export const KONTAKT_PRZYKLADOWY = {
  imie: "Jan Kowalski",
  firma: "Kowalski Logistyka",
  strona: "kowalski-logistyka.pl",
  email: "Jan@Kowalski-Logistyka.pl",
  telefon: "",
} as const;
