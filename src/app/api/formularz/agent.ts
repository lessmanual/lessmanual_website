import "server-only";
// Powiadomienie agenta autoodpowiedzi na AWS (kontrakt: PROJEKTY/AUTOFIRMA/CLOUDCSO/lead-responder/ARCHITEKTURA.md, sekcja 4).
// Błąd agenta nie może zepsuć odpowiedzi dla klienta ani zgubić zgłoszenia, więc funkcja nigdy nie rzuca
// i nie czeka dłużej niż TIMEOUT_MS. W logach tylko status albo nazwa błędu, bez danych leada.

import { podpisz, type SrodowiskoWdrozenia, type ZdarzenieLeada } from "@/lib/lead/autoodpowiedz";

export type WynikAgenta = "przyjete" | "duplikat" | "pominiete" | "blad";

// 6 s, nie 3 s: pierwsze wywołanie ingestu po przerwie ładuje biblioteki AWS i trwa 2,5-2,9 s (logi Lambdy 06-16.12),
// a leady przychodzą rzadko, więc prawie każdy trafia na ten start. Przy 3 s zgłoszenie testowe z 16.12 dostało „blad”
// mimo przyjęcia przez agenta i strona nie pokazała obietnicy odpowiedzi. Górna granica: przeglądarka czeka 12 s na
// całość (LIMIT_OCHRONY_MS w src/lib/lead/wysylka.ts), więc CRM, agent i mail muszą się w tym zmieścić.
const TIMEOUT_MS = 6000;
const MIN_DLUGOSC_SEKRETU = 32;

function jestObiektem(wartosc: unknown): wartosc is Record<string, unknown> {
  return typeof wartosc === "object" && wartosc !== null && !Array.isArray(wartosc);
}

export function srodowiskoWdrozenia(): SrodowiskoWdrozenia {
  const srodowisko = process.env.VERCEL_ENV;
  return srodowisko === "production" || srodowisko === "preview" ? srodowisko : "development";
}

export async function powiadomAgenta(zdarzenie: ZdarzenieLeada): Promise<WynikAgenta> {
  const url = process.env.LEAD_RESPONDER_URL;
  const sekret = process.env.LEAD_RESPONDER_SECRET;
  if (!url) {
    console.info("[formularz] Autoodpowiedź pominięta: brak LEAD_RESPONDER_URL");
    return "pominiete";
  }
  // Adres ustawiony, ale zły sekret albo adres bez HTTPS = błąd konfiguracji, nie celowe wyłączenie:
  // Bartek ma dostać „odpisz ręcznie”, a nie „wyłączona” (QA 10.12).
  if (!sekret || sekret.length < MIN_DLUGOSC_SEKRETU || !url.startsWith("https://")) {
    console.error("[formularz] Agent autoodpowiedzi: zła konfiguracja (sekret min. 32 znaki, adres https)");
    return "blad";
  }
  const cialo = JSON.stringify(zdarzenie);
  const timestamp = String(Math.floor(Date.now() / 1000));
  try {
    const odpowiedz = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-LM-Timestamp": timestamp,
        "X-LM-Signature": podpisz(sekret, timestamp, cialo),
      },
      body: cialo,
      // Bez przekierowań: podpisane ciało z danymi leada nie może pójść pod inny adres.
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (odpowiedz.status === 202) {
      return "przyjete";
    }
    if (odpowiedz.status === 200) {
      const tresc: unknown = await odpowiedz.json().catch(() => null);
      if (jestObiektem(tresc) && tresc.duplikat === true) {
        return "duplikat";
      }
    }
    console.error(`[formularz] Agent autoodpowiedzi: HTTP ${odpowiedz.status}`);
    return "blad";
  } catch (przyczyna) {
    const nazwa = przyczyna instanceof Error ? przyczyna.name : "nieznany";
    console.error(`[formularz] Agent autoodpowiedzi: błąd (${nazwa})`);
    return "blad";
  }
}
