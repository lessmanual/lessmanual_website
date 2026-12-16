import type { OdpowiedziZgloszenia, WybranaOdpowiedz } from "./typy";

// Wspólne dane do testów: poprawny komplet odpowiedzi na 7 pytań (właściciel firmy 31-100 osób, droga A).

export function odpowiedz(...ids: string[]): WybranaOdpowiedz {
  return { ids, teksty: {} };
}

/** Odpowiedź na pytanie „Opisz w 1-2 zdaniach”: tekst leży w `teksty.opis`. */
export function opis(tresc: string): WybranaOdpowiedz {
  return { ids: ["opis"], teksty: { opis: tresc } };
}

// Cztery opisy z profili kontrolnych R1 (punkty za opis: 10, 7, 4, 0).
/** Od 80 znaków, z liczbą i nazwą programu: 4 + 3 + 3 = 10 pkt. */
export const OPIS_PELNY =
  "Zamówienia przychodzą mailem i SMS-em, dwie osoby przepisują je do Subiektu, około 3 godzin dziennie.";
/** Od 80 znaków i z liczbą, bez programu i dokumentu: 4 + 3 = 7 pkt. */
export const OPIS_Z_LICZBA =
  "Mamy mnóstwo powtarzalnej roboty, która codziennie zajmuje nam około 3 godziny pracy dwóch osób.";
/** Od 80 znaków, bez liczb i programów: 4 pkt. */
export const OPIS_DLUGI_BEZ_KONKRETU =
  "Mamy dużo ręcznej roboty i chcielibyśmy to jakoś ogarnąć, bo ciągle brakuje nam czasu na ważne sprawy.";
/** Poniżej 80 znaków, bez liczb i programów: 0 pkt. */
export const OPIS_KROTKI = "Za dużo pracy ręcznej, chcemy to usprawnić.";

export function odpowiedziPodstawowe(
  zmiany: Readonly<Record<string, WybranaOdpowiedz>> = {},
): OdpowiedziZgloszenia {
  return {
    bol: odpowiedz("dokumenty", "zamowienia"),
    rola: odpowiedz("wlasciciel"),
    wielkosc: odpowiedz("os_31_100"),
    etap: odpowiedz("rozmowa_i_zakres"),
    budzet: odpowiedz("15_30k"),
    termin: odpowiedz("3_miesiace"),
    opis: opis(OPIS_PELNY),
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
