// Źródło pierwszego wejścia na stronę (R1): `utm_*` z adresu i zewnętrzna strona odsyłająca.
//
// Dlaczego sessionStorage: formularz stoi na stronie głównej, a osoba z kampanii często ląduje na innej podstronie
// (np. `/systemy?utm_source=linkedin`), przechodzi dalej i dopiero wtedy wypełnia formularz. Adres `/` nie ma już
// wtedy parametrów, więc źródło ginęło (QA 08.12, P3). Zapis żyje tylko w karcie i znika z jej zamknięciem.
// Pierwsze źródło wygrywa: późniejsze wejścia w tej samej karcie (wewnętrzne linki, powrót) niczego nie nadpisują.

export const KLUCZ_ZRODLA_WEJSCIA = "lm_zrodlo_wejscia";

export type ZrodloWejscia = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer: string | null;
};

const PUSTE_ZRODLO: ZrodloWejscia = { utm_source: null, utm_medium: null, utm_campaign: null, referrer: null };

function niepusty(wartosc: unknown): string | null {
  return typeof wartosc === "string" && wartosc.trim().length > 0 ? wartosc.trim() : null;
}

/** Odczyt z adresu strony i `document.referrer`; odsyłająca z tego samego hosta (nawigacja wewnętrzna) jest pomijana. */
export function zrodloZAdresu(search: string, referrer: string, host: string): ZrodloWejscia {
  const parametry = new URLSearchParams(search);
  let zewnetrzny: string | null = niepusty(referrer);
  if (zewnetrzny !== null) {
    try {
      zewnetrzny = new URL(zewnetrzny).host === host ? null : zewnetrzny;
    } catch {
      zewnetrzny = null;
    }
  }
  return {
    utm_source: niepusty(parametry.get("utm_source")),
    utm_medium: niepusty(parametry.get("utm_medium")),
    utm_campaign: niepusty(parametry.get("utm_campaign")),
    referrer: zewnetrzny,
  };
}

export function maZrodlo(zrodlo: ZrodloWejscia): boolean {
  return Object.values(zrodlo).some((wartosc) => wartosc !== null);
}

/** Pierwsze źródło wygrywa: zapisane wcześniej zostaje, nowe liczy się tylko wtedy, gdy czegokolwiek dotyczy. */
export function polacz(zapisane: ZrodloWejscia | null, biezace: ZrodloWejscia): ZrodloWejscia | null {
  if (zapisane !== null && maZrodlo(zapisane)) {
    return zapisane;
  }
  return maZrodlo(biezace) ? biezace : null;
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

/** Źródło do wysłania z formularzem: zapamiętane z pierwszego wejścia, a przy jego braku to z bieżącej strony. */
export function zrodloDoFormularza(magazyn: Storage | null, biezace: ZrodloWejscia): ZrodloWejscia {
  const zapisane = magazyn === null ? null : odczytajZapisane(magazyn);
  return polacz(zapisane, biezace) ?? PUSTE_ZRODLO;
}
