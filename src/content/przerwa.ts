// Przerwa świąteczna Bartka: te same daty i zasada odpowiedzi co na ocena.lessmanual.ai i w regulaminie. Po ostatnim dniu
// przerwy zdania same wracają do zwykłej obietnicy (strona główna odświeża się co godzinę).
export const PRZERWA = {
  od: "2026-12-24",
  do: "2027-01-06",
  zdanie:
    "Od 24 grudnia do 6 stycznia Bartek ma przerwę. Zgłoszenia z tego czasu czyta od 7 stycznia i odpisuje w ciągu 1 dnia roboczego.",
} as const;

/** Czy dany moment wypada w przerwie, licząc dni według czasu polskiego. */
export function trwaPrzerwa(teraz: Date = new Date()): boolean {
  const dzien = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(teraz);
  return dzien >= PRZERWA.od && dzien <= PRZERWA.do;
}
