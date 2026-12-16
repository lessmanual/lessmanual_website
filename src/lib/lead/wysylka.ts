// Wysyłka zgłoszenia z przeglądarki: najpierw adresem chronionym przez BotID, a gdy ochrona nie zdąży albo jej skrypt
// się nie załaduje, adresem zapasowym. Skrypt BotID podmienia fetch i przed wysłaniem czeka na wyzwanie bez limitu
// czasu; bez drogi zapasowej adblock albo zerwana sieć dawałyby leadowi błąd i zgłoszenie nie trafiałoby do CRM.
// Adres zapasowy nie jest na liście ochrony (src/instrumentation-client.ts), więc serwer uzna go za niepotwierdzony:
// zgłoszenie i mail do Bartka zostają, autoodpowiedź agenta nie wychodzi. Bot nic więc nie zyskuje na tej drodze.

export const ADRES_CHRONIONY = "/api/formularz";
export const ADRES_ZAPASOWY = "/api/formularz/zapasowy";

/**
 * Limit na wyzwanie ochrony razem z odpowiedzią serwera. Serwer zwykle odpowiada w kilka sekund (CRM, mail, agent do 6 s,
 * BotID 3 s równolegle). Gdy limit minie w trakcie zwykłego żądania, serwer może je dokończyć, a droga zapasowa da drugie
 * zgłoszenie w CRM i drugi mail do Bartka: wolimy duplikat do scalenia niż zgubionego leada. Droga zapasowa nie uruchamia
 * agenta, więc lead nie dostanie drugiej autoodpowiedzi. Druga próba wysłania z tej samej strony po błędzie skryptu
 * czeka cały limit (botid uznaje nieudany skrypt za załadowany), potem idzie drogą zapasową.
 */
export const LIMIT_OCHRONY_MS = 12_000;

/** Port wysyłki: w przeglądarce fetch z treścią formularza, w testach podróbka w pamięci. */
export type Wyslij = (adres: string, sygnal: AbortSignal | undefined) => Promise<Response>;

export async function wyslijZZapasem(wyslij: Wyslij, limitMs: number = LIMIT_OCHRONY_MS): Promise<Response> {
  const przerwij = new AbortController();
  let zegar: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, odrzuc) => {
    zegar = setTimeout(() => {
      // Przerwany sygnał: fetch, który ruszy po spóźnionym wyzwaniu, odrzuci się od razu i nie wyśle drugiego zgłoszenia.
      przerwij.abort();
      odrzuc(new Error("limit ochrony przed botami"));
    }, limitMs);
  });
  try {
    return await Promise.race([wyslij(ADRES_CHRONIONY, przerwij.signal), limit]);
  } catch {
    return wyslij(ADRES_ZAPASOWY, undefined);
  } finally {
    clearTimeout(zegar);
  }
}

/** Serwer (route.ts): czy zgłoszenie przyszło drogą zapasową, czyli bez wyniku ochrony z przeglądarki. */
export function czyDrogaZapasowa(adresZadania: string): boolean {
  return new URL(adresZadania).pathname === ADRES_ZAPASOWY;
}
