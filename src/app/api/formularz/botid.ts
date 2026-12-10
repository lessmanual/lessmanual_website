// Niewidoczna ochrona przed botami (Vercel BotID, tryb podstawowy, bezpłatny; Deep Analysis wyłączone).
// Klient dołącza wynik wyzwania do POST /api/formularz (src/instrumentation-client.ts); tu tylko odczyt wyniku.
import { checkBotId } from "botid/server";
import type { WynikBotId } from "@/lib/lead/autoodpowiedz";

/** checkBotId pyta API Vercela bez limitu czasu; dłużej nie czekamy, bo za tym czeka mail do Bartka (QA 10.12). */
const LIMIT_BOTID_MS = 3_000;

async function zapytajBotId(): Promise<WynikBotId> {
  try {
    const weryfikacja = await checkBotId();
    return weryfikacja.isBot ? "bot" : "czlowiek";
  } catch {
    // Np. brak OIDC na Vercelu. Błąd = brak autoodpowiedzi (nie wysyłamy maila na niepotwierdzony adres), zgłoszenie zostaje.
    console.error("[formularz] BotID: błąd weryfikacji");
    return "blad";
  }
}

/** Nigdy nie rzuca. Route uruchamia to na starcie i czeka na wynik dopiero przed agentem, więc zapis do CRM nie czeka. */
export async function sprawdzBotId(): Promise<WynikBotId> {
  let zegar: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<WynikBotId>((rozwiaz) => {
    zegar = setTimeout(() => {
      console.error("[formularz] BotID: brak odpowiedzi w limicie czasu");
      rozwiaz("blad");
    }, LIMIT_BOTID_MS);
  });
  try {
    return await Promise.race([zapytajBotId(), limit]);
  } finally {
    clearTimeout(zegar);
  }
}
