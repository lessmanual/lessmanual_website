// Stan autoodpowiedzi w odpowiedzi /api/formularz: serwer zna szczegółowy stan agenta (podsumowanie.ts), klient dostaje
// tylko to, od czego zależy tekst na ekranie: czy mail „w kilka minut” jest realną obietnicą.

import type { StanAutoodpowiedziKlienta } from "@/content/formularz";
import type { StanAutoodpowiedzi } from "./podsumowanie";

/**
 * Serwer: tylko „agent przyjął zgłoszenie” pozwala obiecać mail. Duplikat to ponowna próba tego samego zgłoszenia,
 * więc też nie obiecujemy (pierwsza odpowiedź mogła już wyjść albo nie wyjść).
 */
export function stanDlaKlienta(stan: StanAutoodpowiedzi): StanAutoodpowiedziKlienta {
  return stan === "przyjete" ? "przyjeta" : "brak";
}

/** Klient: parsowanie na granicy. Brak pola, stara wersja serwera albo obca wartość to „brak”, czyli tekst bez obietnicy. */
export function czytajStanAutoodpowiedzi(json: unknown): StanAutoodpowiedziKlienta {
  if (typeof json === "object" && json !== null && "autoodpowiedz" in json) {
    return json.autoodpowiedz === "przyjeta" ? "przyjeta" : "brak";
  }
  return "brak";
}
