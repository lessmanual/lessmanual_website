// Zdarzenie dla agenta autoodpowiedzi na AWS (kontrakt `lead-responder/1`, ARCHITEKTURA.md sekcja 4).
// Czysty rdzeń: budowa ciała i podpis HMAC. Wysyłka (sieć, env) jest w src/app/api/formularz/agent.ts.

import { createHmac } from "node:crypto";
import {
  ekranWynikuDrogi,
  KALENDARZ_BAZA,
  PYTANIA,
  slugKalendarza,
  type Decyzja,
  type Poziom,
  type Trasa,
  type TrasaZKalendarzem,
  type Znacznik,
} from "@/content/formularz";
import type { IdentyfikatoryCrm } from "./podsumowanie";
import type { OdpowiedziZgloszenia, Zgloszenie } from "./typy";

export const WERSJA_ZDARZENIA = "lead-responder/1";
/** Limit ciała po stronie AWS (ingest odrzuca więcej kodem 413). */
export const MAKS_ROZMIAR_CIALA_B = 16 * 1024;

export type SrodowiskoWdrozenia = "production" | "preview" | "development";

export type OdpowiedzWZdarzeniu = {
  id: string;
  etykieta: string;
  tekst_wlasny: string | null;
};

export type PytanieWZdarzeniu = {
  pytanie_id: string;
  pytanie: string;
  odpowiedzi: readonly OdpowiedzWZdarzeniu[];
};

export type ZdarzenieLeada = {
  wersja_zdarzenia: typeof WERSJA_ZDARZENIA;
  id_zdarzenia: string;
  wyslano_o: string;
  srodowisko: SrodowiskoWdrozenia;
  formularz: { wersja: string; rodzaj: Zgloszenie["rodzaj"] };
  kontakt: {
    imie: string | null;
    firma: string | null;
    strona: string | null;
    email: string;
    telefon: string | null;
  };
  odpowiedzi: readonly PytanieWZdarzeniu[];
  decyzja: {
    trasa: Trasa;
    znaczniki: readonly Znacznik[];
    decydent: boolean;
    poziom: Poziom;
    punkty: number | null;
    reguly: readonly string[];
  };
  kalendarz: { url: string; opis: string } | null;
  crm: {
    company_id: string | null;
    contact_id: string;
    deal_id: string;
    interaction_id: string;
    kontakt_juz_w_crm: boolean;
    /** Klient ma u nas otwartą sprawę: agent wysyła stały mail „jesteśmy już w kontakcie” i pilny alert, bez odmowy. */
    otwarta_sprawa: boolean;
    /** Numer jest w CRM (sam numer nie wychodzi): agent wie, czy może obiecać telefon. */
    telefon_w_crm: boolean;
  } | null;
  kanal: string | null;
  zgoda_marketing: boolean;
};

/** Co CRM wiedział o tej osobie przed zgłoszeniem. */
export type KontaktWCrm = {
  juzWCrm: boolean;
  otwartaSprawa: boolean;
  maTelefon: boolean;
};

export const NIEZNANY_KONTAKT: KontaktWCrm = { juzWCrm: false, otwartaSprawa: false, maTelefon: false };

function odpowiedziZEtykietami(odpowiedzi: OdpowiedziZgloszenia): readonly PytanieWZdarzeniu[] {
  return PYTANIA.flatMap((pytanie) => {
    const wybrane = odpowiedzi[pytanie.id];
    if (wybrane === undefined || wybrane.ids.length === 0) {
      return [];
    }
    const wybrany = wybrane.ids.map((id): OdpowiedzWZdarzeniu => {
      const konfig = pytanie.odpowiedzi.find((kandydat) => kandydat.id === id);
      return { id, etykieta: konfig?.etykieta ?? id, tekst_wlasny: wybrane.teksty[id] ?? null };
    });
    return [{ pytanie_id: pytanie.id, pytanie: pytanie.tekst, odpowiedzi: wybrany }];
  });
}

function trasaZKalendarzem(trasa: Trasa): trasa is TrasaZKalendarzem {
  return trasa === "A" || trasa === "B" || trasa === "C" || trasa === "wczesnie";
}

/** Adres kalendarza bez parametrów i danych osobowych; tylko trasy z kalendarzem i pełne zgłoszenie. */
function kalendarzDlaZgloszenia(zgloszenie: Zgloszenie, decyzja: Decyzja): ZdarzenieLeada["kalendarz"] {
  if (zgloszenie.rodzaj !== "zgloszenie" || !trasaZKalendarzem(decyzja.trasa)) {
    return null;
  }
  return {
    url: `${KALENDARZ_BAZA}/${slugKalendarza(decyzja.trasa, decyzja.znaczniki)}`,
    opis: ekranWynikuDrogi(decyzja.trasa, decyzja.znaczniki).tytul,
  };
}

export function zbudujZdarzenie(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja,
  crm: IdentyfikatoryCrm | null,
  kontaktWCrm: KontaktWCrm,
  idZdarzenia: string,
  terazIso: string,
  srodowisko: SrodowiskoWdrozenia,
): ZdarzenieLeada {
  const kontakt: ZdarzenieLeada["kontakt"] =
    zgloszenie.rodzaj === "odsiew"
      ? { imie: null, firma: null, strona: null, email: zgloszenie.email, telefon: null }
      : {
          imie: zgloszenie.kontakt.imie,
          firma: zgloszenie.kontakt.firma,
          strona: zgloszenie.kontakt.strona,
          email: zgloszenie.kontakt.email,
          telefon: zgloszenie.kontakt.telefon,
        };
  return {
    wersja_zdarzenia: WERSJA_ZDARZENIA,
    id_zdarzenia: idZdarzenia,
    wyslano_o: terazIso,
    srodowisko,
    formularz: { wersja: zgloszenie.wersja, rodzaj: zgloszenie.rodzaj },
    kontakt,
    odpowiedzi: odpowiedziZEtykietami(zgloszenie.odpowiedzi),
    decyzja: {
      trasa: decyzja.trasa,
      znaczniki: decyzja.znaczniki,
      decydent: decyzja.decydent,
      poziom: decyzja.ocena.poziom,
      punkty: decyzja.ocena.punkty,
      reguly: decyzja.ocena.reguly,
    },
    kalendarz: kalendarzDlaZgloszenia(zgloszenie, decyzja),
    crm:
      crm === null
        ? null
        : {
            company_id: crm.companyId,
            contact_id: crm.contactId,
            deal_id: crm.dealId,
            interaction_id: crm.interactionId,
            kontakt_juz_w_crm: kontaktWCrm.juzWCrm,
            otwarta_sprawa: kontaktWCrm.otwartaSprawa,
            telefon_w_crm: kontaktWCrm.maTelefon,
          },
    kanal: zgloszenie.kanal,
    zgoda_marketing: zgloszenie.zgodaMarketing,
  };
}

/** Wartość nagłówka X-LM-Signature: `v1=` + hex(HMAC-SHA256(sekret, "{timestamp}.{surowe ciało}")). */
export function podpisz(sekret: string, timestamp: string, cialo: string): string {
  return `v1=${createHmac("sha256", sekret).update(`${timestamp}.${cialo}`).digest("hex")}`;
}

/** Wynik niewidocznej weryfikacji BotID (tryb podstawowy Vercela, bez Deep Analysis). */
export type WynikBotId = "czlowiek" | "bot" | "blad" | "bez_ochrony";

/** Powód wstrzymania autoodpowiedzi; trafia do maila Bartka (podsumowanie.ts). */
export type WstrzymanieAutoodpowiedzi = "wstrzymana_bot" | "wstrzymana_blad_ochrony" | "wstrzymana_bez_ochrony";

/**
 * Czy agent może napisać do adresu wpisanego w formularz (null = może).
 *
 * Formularz pozwala wpisać cudzy adres, a agent wysyła na niego mail z kontakt@ (QA 10.12). Dlatego autoodpowiedź
 * idzie tylko po potwierdzeniu człowieka; przy bocie i przy błędzie weryfikacji jej nie ma, ale zgłoszenie i tak
 * trafia do CRM i do Bartka, więc człowiek uznany omyłkowo za bota nie ginie. Błąd ma osobny stan, bo powtarzany
 * znaczy, że ochrona nie działa i autoodpowiedź po cichu przestała wychodzić wszystkim.
 */
export function wstrzymanieAutoodpowiedzi(wynik: WynikBotId): WstrzymanieAutoodpowiedzi | null {
  switch (wynik) {
    case "czlowiek":
      return null;
    case "bot":
      return "wstrzymana_bot";
    case "blad":
      return "wstrzymana_blad_ochrony";
    case "bez_ochrony":
      return "wstrzymana_bez_ochrony";
  }
}
