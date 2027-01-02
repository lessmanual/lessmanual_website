import {
  PYTANIA,
  WERSJA_ZGOD,
  type Decyzja,
  type Ocena,
  type RodzajZgody,
  type Trasa,
} from "@/content/formularz";
import type { OdpowiedziZgloszenia, Zgloszenie, ZgloszeniePelne } from "./typy";

// Rekordy w kształcie realnych kolumn tabel crm_* (odczyt schematu 11.11.2026, bez migracji).
// Wartości stałe (`tenant_id`, `direction`, `link_status`, `confidence`) zgodne z istniejącymi danymi.

export const TENANT_ID = "lessmanual";
export const NASTEPNY_KROK = "Rozmowa z kalendarza Cal.com (termin wybiera klient)";

/**
 * Etapy szans, przy których naprawdę rozmawiamy z klientem albo dla niego pracujemy (odczyt `crm_deals.stage` 22.12.2026).
 * Lista dozwolonych, nie wykluczonych: nieznany etap daje zwykłą ścieżkę formularza. Celowo bez `lead` (firma z naszej
 * listy, z którą nikt jeszcze nie rozmawiał) i bez `formularz*` (samo wcześniejsze zgłoszenie), bo mail do klienta mówi
 * „jesteśmy już w kontakcie”.
 */
export const ETAPY_OTWARTEJ_SPRAWY = [
  "interested",
  "qualification",
  "proposal",
  "negotiation",
  "trial",
  "in_progress",
  "won_active",
  "delivered-pending-feedback",
] as const;

export type SzansaWCrm = {
  id: string;
  contactId: string | null;
  tytul: string;
};

/** Szansa tej samej osoby ma pierwszeństwo przed szansą kogoś innego z jej firmy; dalej decyduje kolejność wejściowa (najnowsza). */
export function wybierzOtwartaSprawe(szanse: readonly SzansaWCrm[], contactId: string): SzansaWCrm | null {
  return szanse.find((szansa) => szansa.contactId === contactId) ?? szanse[0] ?? null;
}

export type MetadataZgloszenia = {
  wersja_formularza: string;
  rodzaj: Zgloszenie["rodzaj"];
  droga: Trasa;
  znaczniki: readonly string[];
  /** Ocena z R1: punkty, składowe per pytanie, poziom, reguła twarda albo sufit i wersja progów (kalibracja po 20 zgłoszeniach). */
  ocena: MetadataOceny;
  odpowiedzi: Readonly<
    Record<string, { ids: readonly string[]; etykiety: readonly string[]; teksty: Readonly<Record<string, string>> }>
  >;
  user_agent: string;
  /** Dowód zgód (art. 7 ust. 1 RODO): treść-zgód.md § 5. */
  zgody: readonly ZgodaWpis[];
  /** Pierwsza ścieżka w karcie (np. `/blog/ile-kosztuje-...`): skąd w serwisie przyszedł lead. Bez nowej kolumny, w istniejącym JSON. */
  strona_wejscia: string | null;
  /** Opcjonalna odpowiedź klienta z pola „Skąd o nas wiesz?” (Fala 1, 31.12.2026). */
  skad_wiedza: string | null;
};

export type MetadataOceny = {
  punkty: number | null;
  skladowe: Readonly<Record<string, number>> | null;
  poziom: Ocena["poziom"];
  reguly: readonly string[];
  wersja_progow: string;
};

export function zbudujMetadataOceny(ocena: Ocena): MetadataOceny {
  return {
    punkty: ocena.punkty,
    skladowe: ocena.skladowe,
    poziom: ocena.poziom,
    reguly: ocena.reguly,
    wersja_progow: ocena.wersjaProgow,
  };
}

export type ZgodaWpis = {
  rodzaj: RodzajZgody;
  wersja: string;
  /** Czy pole zostało zaznaczone. Zgoda na kontakt jest zawsze true (bez niej formularz nie przechodzi). */
  udzielona: boolean;
  czas: string;
};

/**
 * Zgody z formularza: pierwsza to wymagana (kontakt albo jednorazowe przykłady), druga to opcjonalna
 * marketingowa, zapisywana też gdy niezaznaczona, żeby w CRM był ślad, że o nią pytaliśmy.
 */
export function zbudujZgody(zgloszenie: Zgloszenie, terazIso: string): readonly ZgodaWpis[] {
  const wymagana: RodzajZgody = zgloszenie.rodzaj === "odsiew" ? "przyklady_jednorazowo" : "kontakt_zgloszenie";
  return [
    { rodzaj: wymagana, wersja: WERSJA_ZGOD, udzielona: true, czas: terazIso },
    { rodzaj: "marketing_email", wersja: WERSJA_ZGOD, udzielona: zgloszenie.zgodaMarketing, czas: terazIso },
  ];
}

export type FirmaDoZapisu = {
  tenant_id: string;
  name: string;
  website: string;
  size: string | null;
  source: string;
};

export type KontaktDoZapisu = {
  tenant_id: string;
  company_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  role: string | null;
  is_decision_maker: boolean;
  source: string;
  confidence: number;
  is_primary: boolean;
};

export type SzansaDoZapisu = {
  tenant_id: string;
  company_id: string | null;
  contact_id: string;
  title: string;
  product: string;
  stage: string;
  source: string;
  next_step: string;
  notes: string | null;
  metadata: MetadataZgloszenia;
};

export type InterakcjaDoZapisu = {
  tenant_id: string;
  company_id: string | null;
  contact_id: string;
  deal_id: string;
  type: string;
  channel: string;
  direction: string;
  link_status: string;
  title: string;
  summary: string;
  occurred_at: string;
  metadata: MetadataZgloszenia & { resend_id?: string };
};

function etykietaOdpowiedzi(pytanieId: string, odpowiedzi: OdpowiedziZgloszenia): string | null {
  const pytanie = PYTANIA.find((kandydat) => kandydat.id === pytanieId);
  const id = odpowiedzi[pytanieId]?.ids[0];
  return pytanie?.odpowiedzi.find((odpowiedz) => odpowiedz.id === id)?.etykieta ?? null;
}

/**
 * Źródło do `source`: `formularz_www:<kanał>`. Kanał pochodzi z `utm_source` albo strony odsyłającej (R1), bez pytania
 * w formularzu; bez danych zostaje samo `formularz_www`.
 */
export function zrodloZgloszenia(zgloszenie: Zgloszenie): string {
  return zgloszenie.kanal === null ? "formularz_www" : `formularz_www:${zgloszenie.kanal}`;
}

const PRODUKTY: Readonly<Record<Exclude<Trasa, "odsiew">, string>> = {
  A: "droga_A",
  duza_firma: "droga_A",
  B: "mapa_ai",
  wczesnie: "mapa_ai",
  C: "pilot",
};

export function produktDlaTrasy(trasa: Trasa): string {
  return trasa === "odsiew" ? "odsiew" : PRODUKTY[trasa];
}

/** User agent skrócony do 120 znaków; IP nie trafia do CRM. */
export function zbudujMetadata(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja,
  userAgent: string,
  terazIso: string,
): MetadataZgloszenia {
  return {
    wersja_formularza: zgloszenie.wersja,
    rodzaj: zgloszenie.rodzaj,
    droga: decyzja.trasa,
    znaczniki: decyzja.znaczniki,
    ocena: zbudujMetadataOceny(decyzja.ocena),
    odpowiedzi: Object.fromEntries(
      PYTANIA.map((pytanie) => {
        const wybrane = zgloszenie.odpowiedzi[pytanie.id];
        const etykiety = (wybrane?.ids ?? []).map(
          (id) => pytanie.odpowiedzi.find((odpowiedz) => odpowiedz.id === id)?.etykieta ?? id,
        );
        return [pytanie.id, { ids: wybrane?.ids ?? [], etykiety, teksty: wybrane?.teksty ?? {} }];
      }),
    ),
    user_agent: userAgent.slice(0, 120),
    zgody: zbudujZgody(zgloszenie, terazIso),
    strona_wejscia: zgloszenie.stronaWejscia,
    skad_wiedza: zgloszenie.rodzaj === "zgloszenie" ? zgloszenie.kontakt.skad : null,
  };
}

export function zbudujFirme(zgloszenie: ZgloszeniePelne): FirmaDoZapisu {
  return {
    tenant_id: TENANT_ID,
    name: zgloszenie.kontakt.firma,
    website: zgloszenie.kontakt.strona,
    size: etykietaOdpowiedzi("wielkosc", zgloszenie.odpowiedzi),
    source: zrodloZgloszenia(zgloszenie),
  };
}

function rolaKlienta(odpowiedzi: OdpowiedziZgloszenia): string | null {
  const wybrane = odpowiedzi.rola;
  const etykieta = etykietaOdpowiedzi("rola", odpowiedzi);
  const wpis = wybrane?.teksty[wybrane.ids[0] ?? ""];
  return wpis !== undefined ? wpis : etykieta;
}

export function zbudujKontakt(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja,
  companyId: string | null,
): KontaktDoZapisu {
  if (zgloszenie.rodzaj === "odsiew") {
    // Brak imienia na ekranie „Nie teraz”, więc w `full_name` ląduje adres e-mail.
    return {
      tenant_id: TENANT_ID,
      company_id: companyId,
      full_name: zgloszenie.email,
      email: zgloszenie.email,
      phone: null,
      role: rolaKlienta(zgloszenie.odpowiedzi),
      is_decision_maker: decyzja.decydent,
      source: "formularz_www",
      confidence: 1,
      is_primary: true,
    };
  }
  return {
    tenant_id: TENANT_ID,
    company_id: companyId,
    full_name: zgloszenie.kontakt.imie,
    email: zgloszenie.kontakt.email,
    phone: zgloszenie.kontakt.telefon,
    role: rolaKlienta(zgloszenie.odpowiedzi),
    is_decision_maker: decyzja.decydent,
    source: "formularz_www",
    confidence: 1,
    is_primary: true,
  };
}

const NAZWY_POZIOMOW: Readonly<Record<Ocena["poziom"], string>> = {
  zdecydowany: "zdecydowany",
  wczesnie: "wcześnie",
  szum: "odsiew",
  duza_firma: "duża firma",
};

const OPISY_TRAS: Readonly<Record<Trasa, string>> = {
  A: "droga A",
  B: "droga B",
  C: "droga C",
  wczesnie: "Mapa AI firmy",
  duza_firma: "bez kalendarza",
  odsiew: "prośba o przykłady",
};

/** Tytuł szansy z R1: „[firma]: 82/100, zdecydowany, droga A”; bez punktów (reguła twarda) sam poziom i droga. */
export function tytulSzansy(nazwa: string, decyzja: Decyzja): string {
  const { punkty, poziom } = decyzja.ocena;
  const wynik = punkty === null ? "" : `${punkty}/100, `;
  return `${nazwa}: ${wynik}${NAZWY_POZIOMOW[poziom]}, ${OPISY_TRAS[decyzja.trasa]}`;
}

const NASTEPNE_KROKI: Readonly<Record<Exclude<Trasa, "odsiew">, string>> = {
  A: NASTEPNY_KROK,
  B: NASTEPNY_KROK,
  C: NASTEPNY_KROK,
  wczesnie: "Mapa AI firmy: rozmowa 30 min z kalendarza albo przykłady; sprawdzić za 3 dni robocze, czy umówił Mapę",
  duza_firma: "Odpisać mailem w ciągu 1 dnia roboczego (bez kalendarza)",
};

export function zbudujSzanse(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja,
  companyId: string | null,
  contactId: string,
  userAgent: string,
  terazIso: string,
): SzansaDoZapisu {
  const metadata = zbudujMetadata(zgloszenie, decyzja, userAgent, terazIso);
  const source = zrodloZgloszenia(zgloszenie);
  if (zgloszenie.rodzaj === "odsiew") {
    return {
      tenant_id: TENANT_ID,
      company_id: companyId,
      contact_id: contactId,
      title: tytulSzansy(zgloszenie.email, { ...decyzja, trasa: "odsiew" }),
      product: produktDlaTrasy("odsiew"),
      // R1: `formularz_odsiew` tylko dla SZUM. WCZEŚNIE, które wybrało przykłady, to nadal zgłoszenie z formularza.
      stage: decyzja.trasa === "odsiew" ? "formularz_odsiew" : "formularz",
      source,
      next_step: "Wysłać przykłady systemów",
      notes: null,
      metadata,
    };
  }
  const notatki = [
    decyzja.trasa === "duza_firma" ? "duża firma, odpowiedź Bartka mailem bez kalendarza" : null,
    zgloszenie.kontakt.skad !== null ? `Skąd o nas wie: ${zgloszenie.kontakt.skad}` : null,
  ].filter((n): n is string => n !== null);
  return {
    tenant_id: TENANT_ID,
    company_id: companyId,
    contact_id: contactId,
    title: tytulSzansy(zgloszenie.kontakt.firma, decyzja),
    product: produktDlaTrasy(decyzja.trasa),
    stage: "formularz",
    source,
    next_step: decyzja.trasa === "odsiew" ? NASTEPNY_KROK : NASTEPNE_KROKI[decyzja.trasa],
    notes: notatki.length > 0 ? notatki.join(" · ") : null,
    metadata,
  };
}

export function zbudujInterakcje(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja,
  ids: { companyId: string | null; contactId: string; dealId: string },
  podsumowanie: string,
  terazIso: string,
  userAgent: string,
): InterakcjaDoZapisu {
  return {
    tenant_id: TENANT_ID,
    company_id: ids.companyId,
    contact_id: ids.contactId,
    deal_id: ids.dealId,
    type: "formularz",
    channel: "strona",
    direction: "inbound",
    link_status: "linked",
    title: "Formularz www",
    summary: podsumowanie,
    occurred_at: terazIso,
    metadata: zbudujMetadata(zgloszenie, decyzja, userAgent, terazIso),
  };
}
