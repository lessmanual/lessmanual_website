// Źródło pierwszego wejścia na stronę (R1): `utm_*` z adresu i zewnętrzna strona odsyłająca.
//
// Dlaczego sessionStorage: formularz stoi na stronie głównej, a osoba z kampanii często ląduje na innej podstronie
// (np. `/systemy?utm_source=linkedin`), przechodzi dalej i dopiero wtedy wypełnia formularz. Adres `/` nie ma już
// wtedy parametrów, więc źródło ginęło (QA 08.12, P3). Zapis żyje tylko w karcie i znika z jej zamknięciem.
// Pierwsze źródło wygrywa: późniejsze wejścia w tej samej karcie (wewnętrzne linki, powrót) niczego nie nadpisują.

import { stronaWejscia } from "@/lib/lead/zrodlo";

export const KLUCZ_ZRODLA_WEJSCIA = "lm_zrodlo_wejscia";

export type ZrodloWejscia = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer: string | null;
  /**
   * Pierwsza ścieżka w karcie (bez query), np. `/blog/ile-kosztuje-wdrozenie-ai-2026`. Znacznik UTM na linku wewnętrznym
   * nie zadziała (pierwsze źródło wygrywa, a osoba z bloga weszła z Google), więc karta leada pokazuje stąd, z którego
   * wpisu przyszedł. To nie jest „źródło” w sensie `maZrodlo`: samo wejście bez utm i odsyłającej nie blokuje
   * późniejszego wejścia z kampanii, ale sama ścieżka też zostaje z pierwszego wejścia.
   */
  strona_wejscia: string | null;
};

const PUSTE_ZRODLO: ZrodloWejscia = {
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  referrer: null,
  strona_wejscia: null,
};

function niepusty(wartosc: unknown): string | null {
  return typeof wartosc === "string" && wartosc.trim().length > 0 ? wartosc.trim() : null;
}

/** Odczyt z adresu strony i `document.referrer`; odsyłająca z tego samego hosta (nawigacja wewnętrzna) jest pomijana. */
export function zrodloZAdresu(
  search: string,
  referrer: string,
  host: string,
  sciezka: string | null = null,
): ZrodloWejscia {
  const parametry = new URLSearchParams(search);
  let zewnetrzny: string | null = niepusty(referrer);
  if (zewnetrzny !== null) {
    try {
      // Sam początek adresu (`https://www.google.com`): do kanału wystarczy host, a pełny adres strony odsyłającej
      // (ścieżka, zapytanie z wyszukiwarki) nie ma po co leżeć w karcie ani iść do serwera (QA polityki 12.12, uwaga 5).
      const adres = new URL(zewnetrzny);
      zewnetrzny = adres.host === host ? null : adres.origin;
    } catch {
      zewnetrzny = null;
    }
  }
  return {
    utm_source: niepusty(parametry.get("utm_source")),
    utm_medium: niepusty(parametry.get("utm_medium")),
    utm_campaign: niepusty(parametry.get("utm_campaign")),
    referrer: zewnetrzny,
    strona_wejscia: stronaWejscia(sciezka),
  };
}

/** Czy wejście niesie źródło ruchu (utm albo odsyłająca); sama ścieżka strony go nie tworzy. */
export function maZrodlo(zrodlo: ZrodloWejscia): boolean {
  return zrodlo.utm_source !== null || zrodlo.utm_medium !== null || zrodlo.utm_campaign !== null || zrodlo.referrer !== null;
}

/**
 * Pierwsze źródło wygrywa: zapisane wcześniej zostaje, nowe liczy się tylko wtedy, gdy czegokolwiek dotyczy.
 * Ścieżka wejścia ma własną regułę „pierwsza wygrywa”: zostaje ta z najwcześniejszego wejścia w karcie, także gdy
 * utm pojawi się dopiero na późniejszej stronie.
 */
export function polacz(zapisane: ZrodloWejscia | null, biezace: ZrodloWejscia): ZrodloWejscia | null {
  const strona = zapisane?.strona_wejscia ?? biezace.strona_wejscia;
  const ruch = zapisane !== null && maZrodlo(zapisane) ? zapisane : maZrodlo(biezace) ? biezace : null;
  if (ruch === null) {
    return strona === null ? null : { ...PUSTE_ZRODLO, strona_wejscia: strona };
  }
  return { ...ruch, strona_wejscia: strona };
}

function zParsowanego(surowe: unknown): ZrodloWejscia | null {
  if (typeof surowe !== "object" || surowe === null) {
    return null;
  }
  return {
    utm_source: niepusty(Reflect.get(surowe, "utm_source")),
    utm_medium: niepusty(Reflect.get(surowe, "utm_medium")),
    utm_campaign: niepusty(Reflect.get(surowe, "utm_campaign")),
    referrer: niepusty(Reflect.get(surowe, "referrer")),
    strona_wejscia: stronaWejscia(Reflect.get(surowe, "strona_wejscia")),
  };
}

function odczytajZapisane(magazyn: Storage): ZrodloWejscia | null {
  try {
    const surowe = magazyn.getItem(KLUCZ_ZRODLA_WEJSCIA);
    return surowe === null ? null : zParsowanego(JSON.parse(surowe));
  } catch {
    // Zablokowany magazyn albo uszkodzony wpis: działamy dalej na samym adresie bieżącej strony.
    return null;
  }
}

/** Wywołuj przy wejściu na każdą stronę: zapisuje źródło tylko przy pierwszym wejściu, które je ma. */
export function zapamietajZrodlo(magazyn: Storage, biezace: ZrodloWejscia): void {
  const wynik = polacz(odczytajZapisane(magazyn), biezace);
  if (wynik === null) {
    return;
  }
  try {
    magazyn.setItem(KLUCZ_ZRODLA_WEJSCIA, JSON.stringify(wynik));
  } catch {
    // Brak miejsca albo tryb prywatny: formularz użyje źródła z bieżącego adresu.
  }
}

/**
 * Zapis w karcie tylko po zgodzie na cookies analityczne (Polityka cookies § 4.1, art. 399 PKE): pierwsza podstrona i
 * źródło nie są niezbędne do usługi, o którą prosi odwiedzający, a łączą się z jego zgłoszeniem. Bez zgody (albo po jej
 * cofnięciu) wpis znika, a formularz bierze źródło i ścieżkę z bieżącej strony (QA polityki 12.12, uwaga 1).
 */
export function zapamietajZrodloZaZgoda(magazyn: Storage, biezace: ZrodloWejscia, zgodaAnalityczna: boolean): void {
  if (!zgodaAnalityczna) {
    try {
      magazyn.removeItem(KLUCZ_ZRODLA_WEJSCIA);
    } catch {
      // Zablokowany magazyn: i tak nic w nim nie zapisaliśmy.
    }
    return;
  }
  zapamietajZrodlo(magazyn, biezace);
}

/** Źródło do wysłania z formularzem: zapamiętane z pierwszego wejścia, a przy jego braku to z bieżącej strony. */
export function zrodloDoFormularza(magazyn: Storage | null, biezace: ZrodloWejscia): ZrodloWejscia {
  const zapisane = magazyn === null ? null : odczytajZapisane(magazyn);
  return polacz(zapisane, biezace) ?? PUSTE_ZRODLO;
}
