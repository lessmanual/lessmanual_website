import {
  ID_OPISU,
  PYTANIA,
  type Decyzja,
  type OdpowiedzKonfig,
  type Poziom,
  type PytanieKonfig,
  type Trasa,
} from "@/content/formularz";
import type { OdpowiedziZgloszenia, Zgloszenie } from "./typy";

const ETYKIETY_TRAS: Readonly<Record<Trasa, string>> = {
  A: "droga A",
  B: "droga B (Mapa AI firmy)",
  C: "droga C (pilot)",
  wczesnie: "wcześnie (Mapa AI firmy albo przykłady)",
  duza_firma: "duża firma, bez kalendarza",
  odsiew: "odsiew",
};

export function etykietaTrasy(trasa: Trasa): string {
  return ETYKIETY_TRAS[trasa];
}

/** Maks. długość opisu klienta w jednozdaniowym summary w CRM (R1: pierwsze 200 znaków). */
const MAKS_OPIS_W_SUMMARY = 200;

function odpowiedzKonfig(pytanie: PytanieKonfig, id: string): OdpowiedzKonfig | undefined {
  return pytanie.odpowiedzi.find((odpowiedz) => odpowiedz.id === id);
}

/**
 * Tekst wpisany przez klienta wygrywa nad etykietą, gdy odpowiedź go potrzebuje („inna”)
 * albo gdy to nazwa programu (Subiekt zamiast „ERP”). W pozostałych przypadkach krótka etykieta.
 */
function krotkoOdpowiedzi(odpowiedz: OdpowiedzKonfig, wpis: string | undefined): string {
  if (wpis !== undefined && (odpowiedz.krotko === undefined || odpowiedz.pole?.wymagane === false)) {
    return wpis;
  }
  return odpowiedz.krotko ?? odpowiedz.etykieta;
}

export function polaczPoPolsku(czesci: readonly string[]): string {
  if (czesci.length <= 1) {
    return czesci.join("");
  }
  return `${czesci.slice(0, -1).join(", ")} i ${czesci[czesci.length - 1]}`;
}

function krotkoPytania(pytanieId: string, odpowiedzi: OdpowiedziZgloszenia): string {
  const pytanie = PYTANIA.find((kandydat) => kandydat.id === pytanieId);
  const wybrane = odpowiedzi[pytanieId];
  if (pytanie === undefined || wybrane === undefined) {
    return "";
  }
  const czesci = wybrane.ids.flatMap((id) => {
    const odpowiedz = odpowiedzKonfig(pytanie, id);
    return odpowiedz === undefined ? [] : [krotkoOdpowiedzi(odpowiedz, wybrane.teksty[id])];
  });
  return polaczPoPolsku(czesci);
}

function zWielkiejLitery(wpis: string): string {
  return wpis.length === 0 ? wpis : wpis.charAt(0).toUpperCase() + wpis.slice(1);
}

/** Opis klienta słowami klienta (pytanie 7), w jednej linii; pusty, gdy go nie ma. */
export function opisKlienta(odpowiedzi: OdpowiedziZgloszenia): string {
  return (odpowiedzi.opis?.teksty[ID_OPISU] ?? "").replace(/\s+/g, " ").trim();
}

/** Skrót opisu do pytania otwierającego rozmowę: do `maks` znaków, ucięty na granicy słowa. */
function skrotOpisu(opis: string, maks = 90): string {
  if (opis.length <= maks) {
    return opis.replace(/[.!?]+$/, "");
  }
  const uciety = opis.slice(0, maks);
  return `${uciety.slice(0, Math.max(uciety.lastIndexOf(" "), 1))}…`;
}

/** Jedno zdanie do `crm_interactions.summary` (wzór: FORMULARZ.md sekcja 3) plus pierwsze 200 znaków opisu (R1). */
export function zbudujPodsumowanie(zgloszenie: Zgloszenie, decyzja: Decyzja): string {
  const { odpowiedzi } = zgloszenie;
  const opis = opisKlienta(odpowiedzi).slice(0, MAKS_OPIS_W_SUMMARY);
  const dopisek = opis.length > 0 ? ` Opis klienta: „${opis}”` : "";
  if (zgloszenie.rodzaj === "odsiew") {
    const czesci = ["wielkosc", "budzet", "termin"].map((id) => krotkoPytania(id, odpowiedzi));
    return `${zWielkiejLitery(czesci.filter((c) => c.length > 0).join(", "))}, prośba o przykłady.${dopisek}`;
  }
  const czesci = ["rola", "wielkosc", "bol", "budzet", "termin"]
    .map((id) => krotkoPytania(id, odpowiedzi))
    .filter((czesc) => czesc.length > 0);
  return `${zWielkiejLitery(czesci.join(", "))}, ${ETYKIETY_TRAS[decyzja.trasa]}.${dopisek}`;
}

/** Odpowiedzi do czytania przez człowieka (mail) i do `metadata` (etykiety obok id). */
export function opiszOdpowiedzi(odpowiedzi: OdpowiedziZgloszenia): readonly { pytanie: string; odpowiedz: string }[] {
  return PYTANIA.map((pytanie) => {
    const wybrane = odpowiedzi[pytanie.id];
    if (pytanie.typ === "tekst") {
      return { pytanie: pytanie.tekst, odpowiedz: opisKlienta(odpowiedzi) };
    }
    const opis = (wybrane?.ids ?? [])
      .map((id) => {
        const etykieta = odpowiedzKonfig(pytanie, id)?.etykieta ?? id;
        const wpis = wybrane?.teksty[id];
        return wpis === undefined ? etykieta : `${etykieta} (${wpis})`;
      })
      .join("; ");
    return { pytanie: pytanie.tekst, odpowiedz: opis };
  });
}

export type IdentyfikatoryCrm = {
  companyId: string | null;
  contactId: string;
  dealId: string;
  interactionId: string;
};

export type TrescMaila = {
  temat: string;
  tekst: string;
};

const NAZWY_POZIOMOW: Readonly<Record<Poziom, string>> = {
  zdecydowany: "ZDECYDOWANY",
  wczesnie: "WCZEŚNIE",
  szum: "SZUM",
  duza_firma: "DUŻA FIRMA",
};

// Etykiety składowych w kolejności z karty leada z R1.
const SKLADOWE_W_KARCIE: readonly { id: string; etykieta: string }[] = [
  { id: "rola", etykieta: "rola" },
  { id: "wielkosc", etykieta: "wielkość" },
  { id: "etap", etykieta: "decyzja" },
  { id: "budzet", etykieta: "budżet" },
  { id: "termin", etykieta: "termin" },
  { id: "opis", etykieta: "opis" },
  { id: "bol", etykieta: "ból" },
];

// Skrzynki prywatne: adres z takiej domeny to słabszy sygnał niż adres w domenie firmy (R1, sygnały dodatkowe).
const DOMENY_PRYWATNE: ReadonlySet<string> = new Set([
  "gmail.com",
  "wp.pl",
  "o2.pl",
  "onet.pl",
  "onet.eu",
  "interia.pl",
  "op.pl",
  "poczta.fm",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "yahoo.com",
]);

export function jestAdresemWDomenieFirmy(email: string): boolean {
  const domena = email.split("@")[1]?.toLowerCase() ?? "";
  return domena.length > 0 && !DOMENY_PRYWATNE.has(domena);
}

/** Otwarta szansa klienta, który wypełnił formularz. */
export type OtwartaSprawa = {
  tytul: string;
  telefonZCrm: string | null;
};

/** Ostatnie 9 cyfr: „+48 600 700 800” i „600-700-800” to ten sam numer. */
function cyfryNumeru(telefon: string): string {
  return telefon.replace(/\D/g, "").slice(-9);
}

/**
 * Adres e-mail w formularzu nie jest potwierdzony, więc obcy może wpisać adres klienta i własny numer, żeby Bartek
 * zadzwonił do niego i opowiedział o wycenie (QA 22.12). Dlatego karta wskazuje numer z CRM.
 */
function telefonKlienta(zgloszenie: Zgloszenie, telefonZCrm: string | null): string {
  const podany = zgloszenie.rodzaj === "zgloszenie" ? zgloszenie.kontakt.telefon : null;
  const zCrm = telefonZCrm === null ? "Numeru nie ma w CRM." : `Dzwoń na numer z CRM: ${telefonZCrm}.`;
  if (podany === null || (telefonZCrm !== null && cyfryNumeru(podany) === cyfryNumeru(telefonZCrm))) {
    return zCrm;
  }
  return `${zCrm} UWAGA: numer z formularza (${podany}) jest niepotwierdzony, nie omawiaj pod nim wyceny bez sprawdzenia.`;
}

function wniosek(zgloszenie: Zgloszenie, decyzja: Decyzja, sprawa: OtwartaSprawa | null): string {
  if (sprawa !== null) {
    return `KLIENT Z OTWARTĄ SPRAWĄ („${sprawa.tytul}”): odezwij się osobiście najpóźniej następnego dnia roboczego. ${telefonKlienta(zgloszenie, sprawa.telefonZCrm)}`;
  }
  const { poziom } = decyzja.ocena;
  if (poziom === "szum") {
    return "SZUM: ekran „Na razie przykłady zamiast rozmowy”, prośba o przykłady systemów.";
  }
  if (poziom === "duza_firma") {
    return "DUŻA FIRMA: bez kalendarza. Odpisz mailem w ciągu 1 dnia roboczego.";
  }
  if (poziom === "wczesnie") {
    return zgloszenie.rodzaj === "odsiew"
      ? "WCZEŚNIE: wybrał przykłady zamiast Mapy AI firmy. Wyślij przykłady."
      : "WCZEŚNIE: Mapa AI firmy, rozmowa 30 min. Sprawdź za 3 dni robocze, czy umówił Mapę.";
  }
  const czas = decyzja.trasa === "A" ? "45 min" : "30 min";
  const priorytet = decyzja.znaczniki.includes("priorytet") ? ", priorytet" : "";
  return `rozmowa ${czas}, ${etykietaTrasy(decyzja.trasa)}${priorytet}.`;
}

function temat(zgloszenie: Zgloszenie, decyzja: Decyzja, sprawa: OtwartaSprawa | null): string {
  if (sprawa !== null) {
    // Format czyta też paczka CSO (AI-OS, scripts/cso_paczka/klasyfikacja.py): firma do pierwszego przecinka.
    const poczatek = zgloszenie.rodzaj === "odsiew" ? "Formularz www: " : `${zgloszenie.kontakt.firma}, otwarta sprawa: `;
    return `[PILNE, KLIENT] ${poczatek}${sprawa.tytul}`.replace(/[\r\n]+/g, " ");
  }
  const { punkty, poziom } = decyzja.ocena;
  const znacznik = punkty === null ? NAZWY_POZIOMOW[poziom] : `${punkty} ${NAZWY_POZIOMOW[poziom]}`;
  if (zgloszenie.rodzaj === "odsiew") {
    return `[${znacznik}] Formularz www: prośba o przykłady`;
  }
  const firma = zgloszenie.kontakt.firma.replace(/[\r\n]+/g, " ");
  const czesci = ["wielkosc", "budzet", "termin"]
    .map((id) => krotkoPytania(id, zgloszenie.odpowiedzi))
    .filter((czesc) => czesc.length > 0);
  return `[${znacznik}] ${[firma, ...czesci].join(", ")}`;
}

/** Wynik powiadomienia agenta autoodpowiedzi na AWS (route.ts). */
export type StanAutoodpowiedzi =
  | "przyjete"
  | "duplikat"
  | "pominiete"
  | "blad"
  | "wstrzymana_bot"
  | "wstrzymana_blad_ochrony"
  | "wstrzymana_bez_ochrony";

const LINIE_AUTOODPOWIEDZI: Readonly<Record<StanAutoodpowiedzi, string>> = {
  // 202 znaczy tylko „agent przyjął”: w trybie próbnym, przy limicie albo w DLQ lead nic nie dostaje (QA 10.12),
  // więc linia nie obiecuje odpowiedzi do klienta; wynik wysyłki jest w alercie Telegram.
  przyjete: "Autoodpowiedź: przyjęta przez agenta (wynik wysyłki w alercie na Telegramie)",
  duplikat: "Autoodpowiedź: agent już miał to zgłoszenie (wynik w alercie na Telegramie)",
  pominiete: "Autoodpowiedź: wyłączona",
  blad: "Autoodpowiedź: NIE WYSZŁA, odpisz ręcznie",
  wstrzymana_bot: "Autoodpowiedź: WSTRZYMANA, ochrona przed botami nie potwierdziła człowieka; jeśli to człowiek, odpisz ręcznie",
  wstrzymana_blad_ochrony:
    "Autoodpowiedź: WSTRZYMANA, ochrona przed botami nie odpowiedziała (błąd albo limit czasu); odpisz ręcznie, a jeśli to się powtarza, ochrona nie działa",
  wstrzymana_bez_ochrony:
    "Autoodpowiedź: WSTRZYMANA, przeglądarka nie przeszła ochrony przed botami (adblock, błąd skryptu albo bot); jeśli to człowiek, odpisz ręcznie, a przy serii takich zgłoszeń ochrona nie działa",
};

/** Wynik wywołania z kontekstem z zapisu do CRM, którego sam mail nie zna. */
export type KontekstMaila = {
  /** Czy kontakt o tym adresie już był w CRM (sygnał z R1: „w CRM”). */
  kontaktJuzWCrm: boolean;
  /** null = zwykłe zgłoszenie. */
  otwartaSprawa: OtwartaSprawa | null;
  /** Stan autoodpowiedzi agenta; brak = linia w mailu pominięta. */
  autoodpowiedz?: StanAutoodpowiedzi;
};

/**
 * Mail do Bartka jako karta leada (R1): wniosek, opis słowami klienta, punkty, sygnały i pytanie na otwarcie rozmowy.
 * Ma wystarczyć do decyzji bez otwierania CRM. Bez HTML, żeby nic nie wstrzyknąć.
 */
export function zbudujMail(
  zgloszenie: Zgloszenie,
  decyzja: Decyzja,
  podsumowanie: string,
  identyfikatory: IdentyfikatoryCrm | null,
  kontekst: KontekstMaila,
): TrescMaila {
  const opis = opisKlienta(zgloszenie.odpowiedzi);
  const email = zgloszenie.rodzaj === "odsiew" ? zgloszenie.email : zgloszenie.kontakt.email;
  const wiersze: string[] = [`Wniosek: ${wniosek(zgloszenie, decyzja, kontekst.otwartaSprawa)}`];
  if (kontekst.autoodpowiedz !== undefined) {
    wiersze.push(LINIE_AUTOODPOWIEDZI[kontekst.autoodpowiedz]);
  }
  wiersze.push("", `Co napisał: „${opis}”`, "");

  const { punkty, skladowe, reguly } = decyzja.ocena;
  if (punkty !== null && skladowe !== null) {
    const rozbicie = SKLADOWE_W_KARCIE.map(({ id, etykieta }) => `${etykieta} ${skladowe[id] ?? 0}`).join(" · ");
    wiersze.push(`Punkty (${punkty}/100): ${rozbicie}`);
  } else {
    wiersze.push("Punkty: nie liczone (zadziałała reguła twarda)");
  }
  if (reguly.length > 0) {
    wiersze.push(`Reguły: ${reguly.join(", ")}`);
  }
  wiersze.push(
    `Sygnały: e-mail w domenie firmy: ${jestAdresemWDomenieFirmy(email) ? "tak" : "nie"} · w CRM: ${
      kontekst.kontaktJuzWCrm ? "tak" : "nie"
    } · polecenie: brak danych · kanał: ${zgloszenie.kanal ?? "brak danych"} · strona wejścia: ${
      zgloszenie.stronaWejscia ?? "brak danych"
    }`,
    `Znaczniki: ${decyzja.znaczniki.length > 0 ? decyzja.znaczniki.join(", ") : "brak"}`,
    `Droga: ${etykietaTrasy(decyzja.trasa)}`,
  );

  if (zgloszenie.rodzaj === "odsiew") {
    wiersze.push("", `E-mail: ${zgloszenie.email}`);
  } else {
    wiersze.push(
      `Osoba decyzyjna: ${decyzja.decydent ? "tak" : "nie"}`,
      "",
      "Dane kontaktowe",
      `Imię i nazwisko: ${zgloszenie.kontakt.imie}`,
      `Firma: ${zgloszenie.kontakt.firma}`,
      `Strona: ${zgloszenie.kontakt.strona}`,
      `E-mail: ${zgloszenie.kontakt.email}`,
      `Telefon: ${zgloszenie.kontakt.telefon ?? "brak"}`,
      `Skąd o nas wie: ${zgloszenie.kontakt.skad ?? "brak"}`,
    );
  }

  if (decyzja.ocena.poziom !== "szum" && opis.length > 0) {
    wiersze.push(
      "",
      "Przed rozmową: strona firmy, CRM, wcześniejsze maile (HR18).",
      `Pytanie na otwarcie: „Napisałeś, że ${skrotOpisu(opis)}. Ile godzin w tygodniu to dziś zabiera?”`,
    );
  }

  wiersze.push("", "Odpowiedzi");
  opiszOdpowiedzi(zgloszenie.odpowiedzi).forEach(({ pytanie, odpowiedz }, indeks) => {
    wiersze.push(`${indeks + 1}. ${pytanie} ${odpowiedz}`);
  });
  wiersze.push("", `Podsumowanie: ${podsumowanie}`, "", "CRM");
  if (identyfikatory === null) {
    // Zapis do CRM się nie udał: mail jest jedynym śladem zgłoszenia, więc mówi to wprost.
    wiersze.push("ZAPIS DO CRM NIE POWIÓDŁ SIĘ. Dopisz zgłoszenie ręcznie z tego maila.");
  } else {
    wiersze.push(
      `company_id: ${identyfikatory.companyId ?? "brak"}`,
      `contact_id: ${identyfikatory.contactId}`,
      `deal_id: ${identyfikatory.dealId}`,
      `interaction_id: ${identyfikatory.interactionId}`,
    );
  }
  wiersze.push("", `Wersja formularza: ${zgloszenie.wersja}, wersja progów: ${decyzja.ocena.wersjaProgow}`);
  const tematMaila = temat(zgloszenie, decyzja, kontekst.otwartaSprawa);
  return { temat: identyfikatory === null ? `[BRAK ZAPISU W CRM] ${tematMaila}` : tematMaila, tekst: wiersze.join("\n") };
}
