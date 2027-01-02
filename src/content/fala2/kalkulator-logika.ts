// Logika kalkulatora kosztu ręcznej pracy i zwrotu z systemu AI (/narzedzia/kalkulator-zwrotu).
// Czysta matematyka po stronie przeglądarki, bez zewnętrznych API i bez twardego cennika klas.
// Wszystkie wyniki są jawnie oznaczone jako orientacyjny szacunek na danych użytkownika.

export type TypProcesuId =
  | "pozyskiwanie-leadow"
  | "zamowienia-i-oferty"
  | "dokumenty-i-faktury"
  | "obsluga-zapytan"
  | "raportowanie-i-arkusze";

export type SystemFormularzaSlug =
  | "sprzedaz"
  | "operacje"
  | "logistyka"
  | "recepcja";

export type WerdyktKod = "nie_teraz" | "na_granicy" | "ma_sens";

export interface LinkModuluProcesu {
  readonly href: string;
  readonly etykieta: string;
}

export interface TypProcesu {
  readonly id: TypProcesuId;
  readonly nazwa: string;
  readonly skrot: string;
  readonly dzialEtykieta: string;
  readonly systemSlug: SystemFormularzaSlug;
  readonly opis: string;
  readonly krokiAutomatu: readonly [string, string, string];
  readonly gdzieZostajeCzlowiek: string;
  readonly linkModulu: LinkModuluProcesu;
  readonly udzialAutomatyzacjiOd: number;
  readonly udzialAutomatyzacjiDo: number;
  readonly domyslne: {
    readonly godzinyTygodniowo: number;
    readonly liczbaOsob: number;
    readonly kosztGodzinyPln: number;
    readonly udzialPoprawekProcent: number;
  };
}

export interface WejscieKalkulatora {
  readonly procesId: TypProcesuId;
  readonly godzinyTygodniowo: number;
  readonly liczbaOsob: number;
  readonly kosztGodzinyPln: number;
  readonly udzialPoprawekProcent: number;
}

export interface WerdyktKalkulatora {
  readonly kod: WerdyktKod;
  readonly tytul: string;
  readonly opis: string;
  readonly orientacyjnyZwrot: string;
  readonly szacowanyZwrotMiesiace: string;
}

export interface WynikKalkulatora {
  readonly wejsciePoKorekcie: WejscieKalkulatora;
  readonly proces: TypProcesu;
  readonly godzinyBazoweTygodniowo: number;
  readonly godzinyPoprawekTygodniowo: number;
  readonly godzinyLacznieTygodniowo: number;
  readonly godzinyMiesiecznie: number;
  readonly godzinyRocznie: number;
  readonly dniRoboczeRocznie: number;
  readonly kosztTygodniaZwlokiPln: number;
  readonly kosztMiesiecznyPln: number;
  readonly kosztRocznyPln: number;
  readonly godzinyDoOdzyskaniaRocznieOd: number;
  readonly godzinyDoOdzyskaniaRocznieDo: number;
  readonly dniRoboczeDoOdzyskaniaOd: number;
  readonly dniRoboczeDoOdzyskaniaDo: number;
  readonly oszczednoscMiesiecznaPlnOd: number;
  readonly oszczednoscMiesiecznaPlnDo: number;
  readonly oszczednoscRocznaPlnOd: number;
  readonly oszczednoscRocznaPlnDo: number;
  readonly werdykt: WerdyktKalkulatora;
}

export const TYGODNIE_W_MIESIACU = 4.33;
export const TYGODNIE_W_ROKU = 52;
export const GODZINY_W_DNIU_ROBOCZYM = 8;
export const UDZIAL_AUTOMATYZACJI_OD = 0.7;
export const UDZIAL_AUTOMATYZACJI_DO = 0.8;

export const PROG_CENOWY_ZASADA =
  "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.";

export const LIMITY_KALKULATORA = {
  godzinyTygodniowo: { min: 0, max: 40, krok: 1 },
  liczbaOsob: { min: 0, max: 50, krok: 1 },
  kosztGodzinyPln: { min: 0, max: 500, krok: 5 },
  udzialPoprawekProcent: { min: 0, max: 50, krok: 1 },
} as const;

export const TYPY_PROCESOW: readonly TypProcesu[] = [
  {
    id: "pozyskiwanie-leadow",
    nazwa: "Pozyskiwanie leadów B2B i research firm",
    skrot: "Pozyskiwanie leadów B2B",
    dzialEtykieta: "Sprzedaż",
    systemSlug: "sprzedaz",
    opis: "Szukanie firm z sygnałem zakupu, weryfikacja kontaktów, notatki przed rozmową i aktualizacja CRM.",
    krokiAutomatu: [
      "Codziennie skanuje wybrane źródła (ogłoszenia, przetargi, zmiany w firmach) i wyłapuje firmy pasujące do Twojego profilu klienta.",
      "Weryfikuje stronę firmy, zbiera dane osoby decyzyjnej i układa zwięzłą notatkę z konkretnym powodem kontaktu przed rozmową.",
      "Zapisuje gotową kartę leada w CRM oraz przygotowuje szkic pierwszej wiadomości do szybkiego zatwierdzenia.",
    ],
    gdzieZostajeCzlowiek:
      "Handlowiec albo właściciel wybiera priorytetowe firmy, prowadzi rozmowę sprzedażową i negocjuje warunki.",
    linkModulu: {
      href: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
      etykieta: "Zobacz system dla sprzedaży i okazji B2B",
    },
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 6,
      liczbaOsob: 3,
      kosztGodzinyPln: 80,
      udzialPoprawekProcent: 10,
    },
  },
  {
    id: "zamowienia-i-oferty",
    nazwa: "Przyjmowanie zamówień z maili i przygotowywanie ofert",
    skrot: "Zamówienia i oferty",
    dzialEtykieta: "Operacje",
    systemSlug: "operacje",
    opis: "Odczyt zapytań i załączników, dobranie pozycji i cen, wpis do ERP/CRM oraz szkic oferty.",
    krokiAutomatu: [
      "Odczytuje zapytania i zamówienia z treści maila, PDF-ów i arkuszy klienta bez ręcznego przepisywania wiersz po wierszu.",
      "Dopasowuje indeksy towarów, dostępność i aktualne ceny z Twojego cennika lub programu ERP.",
      "Tworzy szkic zamówienia w ERP albo szkic oferty z wyraźnym oznaczeniem braków i pozycji wymagających uwagi.",
    ],
    gdzieZostajeCzlowiek:
      "Opiekun klienta lub handlowiec sprawdza nietypowe rabaty, brakujące indeksy i zatwierdza ofertę przed wysyłką.",
    linkModulu: {
      href: "/systemy/operacje/zamowienia-z-maili-subiekt-gt",
      etykieta: "Zobacz system zamówień z maili i ofert",
    },
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 8,
      liczbaOsob: 2,
      kosztGodzinyPln: 65,
      udzialPoprawekProcent: 12,
    },
  },
  {
    id: "dokumenty-i-faktury",
    nazwa: "Przepisywanie faktur, WZ i dokumentów do ERP/księgowości",
    skrot: "Faktury, WZ i dokumenty",
    dzialEtykieta: "Logistyka",
    systemSlug: "logistyka",
    opis: "Odczyt PDF-ów i skanów, dopasowanie towarów i kontrahentów oraz wykrywanie duplikatów.",
    krokiAutomatu: [
      "Pobiera faktury, WZ i dokumenty przewozowe ze skrzynki lub folderów i odczytuje nagłówki oraz wszystkie pozycje.",
      "Weryfikuje NIP, kwoty, stawki i indeksy towarów z bazą kontrahentów oraz blokuje duplikaty przed księgowaniem.",
      "Zapisuje zweryfikowany szkic dokumentu w ERP lub programie księgowym z pełną historią odczytu.",
    ],
    gdzieZostajeCzlowiek:
      "Księgowość albo magazyn zatwierdza dokumenty z niezgodną kwotą, nieczytelnym skanem i nowymi pozycjami.",
    linkModulu: {
      href: "/systemy/logistyka/odczyt-dokumentow",
      etykieta: "Zobacz system odczytu dokumentów",
    },
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 7,
      liczbaOsob: 2,
      kosztGodzinyPln: 65,
      udzialPoprawekProcent: 12,
    },
  },
  {
    id: "obsluga-zapytan",
    nazwa: "Obsługa powtarzalnych zapytań klientów (telefon, mail, czat)",
    skrot: "Obsługa zapytań klientów",
    dzialEtykieta: "Recepcja",
    systemSlug: "recepcja",
    opis: "Statusy, terminy, umawianie spotkań i przekazywanie wyjątków do właściwej osoby w zespole.",
    krokiAutomatu: [
      "Odbiera powtarzalne telefony, maile i zapytania o terminy, dostępność oraz status zlecenia przez całą dobę.",
      "Sprawdza aktualne dane w kalendarzu albo bazie i od razu umawia termin lub udziela precyzyjnej odpowiedzi.",
      "Zapisuje streszczenie kontaktu w CRM i przekazuje nietypowe sprawy prosto do odpowiedzialnego opiekuna.",
    ],
    gdzieZostajeCzlowiek:
      "Zespół przejmuje reklamacje, indywidualne wyceny oraz każdą rozmowę, w której klient prosi o człowieka.",
    linkModulu: {
      href: "/systemy/recepcja/agent-glosowy-ai-recepcja",
      etykieta: "Zobacz system dla recepcji i zapytań",
    },
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 8,
      liczbaOsob: 2,
      kosztGodzinyPln: 55,
      udzialPoprawekProcent: 15,
    },
  },
  {
    id: "raportowanie-i-arkusze",
    nazwa: "Ręczne raportowanie i spinanie danych między arkuszami",
    skrot: "Raportowanie i arkusze",
    dzialEtykieta: "Operacje",
    systemSlug: "operacje",
    opis: "Codzienne i tygodniowe zestawienia z kilku programów, kontrola marż, zaległości i statusów.",
    krokiAutomatu: [
      "Pobiera świeże dane z ERP, CRM, arkuszy i banku bez ręcznego eksportowania plików CSV i kopiowania kolumn.",
      "Łączy rekordy po wspólnych kluczach, wylicza marże oraz oznacza rozbieżności i zaległe zadania.",
      "Publikuje aktualny raport dzienny lub tygodniowy na jednym ekranie i wysyła zwięzły skrót dla zarządu.",
    ],
    gdzieZostajeCzlowiek:
      "Właściciel albo dyrektor ocenia odchylenia, ustala priorytety i podejmuje decyzje operacyjne.",
    linkModulu: {
      href: "/systemy/operacje/panel-firmy",
      etykieta: "Zobacz system raportowania i panelu firmy",
    },
    udzialAutomatyzacjiOd: UDZIAL_AUTOMATYZACJI_OD,
    udzialAutomatyzacjiDo: UDZIAL_AUTOMATYZACJI_DO,
    domyslne: {
      godzinyTygodniowo: 5,
      liczbaOsob: 2,
      kosztGodzinyPln: 85,
      udzialPoprawekProcent: 10,
    },
  },
] as const;

export const DOMYSLNE_WEJSCIE_KALKULATORA: WejscieKalkulatora = {
  procesId: TYPY_PROCESOW[0].id,
  ...TYPY_PROCESOW[0].domyslne,
};

export function znajdzTypProcesu(id: TypProcesuId): TypProcesu {
  return TYPY_PROCESOW.find((p) => p.id === id) ?? TYPY_PROCESOW[0];
}

function przytnij(wartosc: number, min: number, max: number): number {
  if (!Number.isFinite(wartosc)) return min;
  if (wartosc < min) return min;
  if (wartosc > max) return max;
  return wartosc;
}

export function normalizujWejscie(wejscie: WejscieKalkulatora): WejscieKalkulatora {
  return {
    procesId: znajdzTypProcesu(wejscie.procesId).id,
    godzinyTygodniowo: Math.round(
      przytnij(
        wejscie.godzinyTygodniowo,
        LIMITY_KALKULATORA.godzinyTygodniowo.min,
        LIMITY_KALKULATORA.godzinyTygodniowo.max,
      ),
    ),
    liczbaOsob: Math.round(
      przytnij(
        wejscie.liczbaOsob,
        LIMITY_KALKULATORA.liczbaOsob.min,
        LIMITY_KALKULATORA.liczbaOsob.max,
      ),
    ),
    kosztGodzinyPln: Math.round(
      przytnij(
        wejscie.kosztGodzinyPln,
        LIMITY_KALKULATORA.kosztGodzinyPln.min,
        LIMITY_KALKULATORA.kosztGodzinyPln.max,
      ),
    ),
    udzialPoprawekProcent: Math.round(
      przytnij(
        wejscie.udzialPoprawekProcent,
        LIMITY_KALKULATORA.udzialPoprawekProcent.min,
        LIMITY_KALKULATORA.udzialPoprawekProcent.max,
      ),
    ),
  };
}

function ocenWerdykt(
  kosztRocznyPln: number,
  oszczednoscRocznaPlnOd: number,
  oszczednoscRocznaPlnDo: number,
): WerdyktKalkulatora {
  if (kosztRocznyPln === 0 || oszczednoscRocznaPlnDo < 18000) {
    return {
      kod: "nie_teraz",
      tytul: "Na dziś skala jest za mała na system na miarę",
      opis:
        "Przy tych liczbach roczny koszt ręcznej pracy jest poniżej progu, przy którym wdrożenie szybko się zwraca (" +
        "pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto). " +
        "Lepiej na razie uprościć arkusz albo szablon i wrócić do automatyzacji, gdy liczba spraw urośnie.",
      orientacyjnyZwrot:
        kosztRocznyPln === 0
          ? "Brak danych kosztowych do wyliczenia zwrotu"
          : "Powyżej 12 miesięcy względem progu od kilkunastu tys. zł netto",
      szacowanyZwrotMiesiace:
        kosztRocznyPln === 0 ? "brak danych" : "powyżej 12 mies.",
    };
  }

  if (oszczednoscRocznaPlnOd < 36000) {
    return {
      kod: "na_granicy",
      tytul: "Na granicy opłacalności: warto policzyć też koszt pomyłek i opóźnień",
      opis:
        "Sama wartość odzyskanego czasu jest blisko progu wejścia (pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto). " +
        "Wdrożenie ma sens, jeśli proces blokuje sprzedaż, powoduje drogie pomyłki albo uzależnia firmę od jednej osoby. " +
        "Sprawdzimy to uczciwie na 45-minutowej rozmowie przed jakimkolwiek kosztem.",
      orientacyjnyZwrot:
        "Orientacyjnie 6-12 miesięcy (zależnie od zakresu integracji)",
      szacowanyZwrotMiesiace: "ok. 6-12 mies.",
    };
  }

  const duzaSkala = oszczednoscRocznaPlnOd >= 72000;
  const orientacyjnyZwrot = duzaSkala
    ? "Orientacyjnie 3-5 miesięcy (szacunek przy założeniu 70-80% odciążenia)"
    : "Orientacyjnie 4-8 miesięcy (szacunek przy założeniu 70-80% odciążenia)";
  const szacowanyZwrotMiesiace = duzaSkala ? "ok. 3-5 mies." : "ok. 4-8 mies.";

  return {
    kod: "ma_sens",
    tytul: "Wdrożenie ma wyraźny sens ekonomiczny",
    opis:
      "Na Twoich danych roczna wartość odzyskanego czasu przekracza orientacyjny próg pierwszego systemu " +
      "(pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto). " +
      "Przy tej skali warto zacząć od jednego procesu na próbce Twoich danych i sprawdzić integracje z programami firmy.",
    orientacyjnyZwrot,
    szacowanyZwrotMiesiace,
  };
}

export function obliczZwrot(wejscie: WejscieKalkulatora): WynikKalkulatora {
  const czyste = normalizujWejscie(wejscie);
  const proces = znajdzTypProcesu(czyste.procesId);

  const godzinyBazoweTygodniowo = czyste.godzinyTygodniowo * czyste.liczbaOsob;
  const godzinyPoprawekTygodniowo =
    godzinyBazoweTygodniowo * (czyste.udzialPoprawekProcent / 100);
  const godzinyLacznieTygodniowo =
    godzinyBazoweTygodniowo + godzinyPoprawekTygodniowo;

  const godzinyMiesiecznie =
    Math.round(godzinyLacznieTygodniowo * TYGODNIE_W_MIESIACU * 10) / 10;
  const godzinyRocznie = Math.round(godzinyLacznieTygodniowo * TYGODNIE_W_ROKU);
  const dniRoboczeRocznie = Math.round(
    godzinyRocznie / GODZINY_W_DNIU_ROBOCZYM,
  );

  const kosztMiesiecznyPln = Math.round(
    godzinyLacznieTygodniowo * TYGODNIE_W_MIESIACU * czyste.kosztGodzinyPln,
  );
  const kosztRocznyPln = Math.round(
    godzinyLacznieTygodniowo * TYGODNIE_W_ROKU * czyste.kosztGodzinyPln,
  );
  const kosztTygodniaZwlokiPln = Math.round(kosztRocznyPln / TYGODNIE_W_ROKU);

  const godzinyDoOdzyskaniaRocznieOd = Math.round(
    godzinyRocznie * proces.udzialAutomatyzacjiOd,
  );
  const godzinyDoOdzyskaniaRocznieDo = Math.round(
    godzinyRocznie * proces.udzialAutomatyzacjiDo,
  );
  const dniRoboczeDoOdzyskaniaOd = Math.round(
    godzinyDoOdzyskaniaRocznieOd / GODZINY_W_DNIU_ROBOCZYM,
  );
  const dniRoboczeDoOdzyskaniaDo = Math.round(
    godzinyDoOdzyskaniaRocznieDo / GODZINY_W_DNIU_ROBOCZYM,
  );

  const oszczednoscMiesiecznaPlnOd = Math.round(
    kosztMiesiecznyPln * proces.udzialAutomatyzacjiOd,
  );
  const oszczednoscMiesiecznaPlnDo = Math.round(
    kosztMiesiecznyPln * proces.udzialAutomatyzacjiDo,
  );

  const oszczednoscRocznaPlnOd = Math.round(
    kosztRocznyPln * proces.udzialAutomatyzacjiOd,
  );
  const oszczednoscRocznaPlnDo = Math.round(
    kosztRocznyPln * proces.udzialAutomatyzacjiDo,
  );

  const werdykt = ocenWerdykt(
    kosztRocznyPln,
    oszczednoscRocznaPlnOd,
    oszczednoscRocznaPlnDo,
  );

  return {
    wejsciePoKorekcie: czyste,
    proces,
    godzinyBazoweTygodniowo,
    godzinyPoprawekTygodniowo,
    godzinyLacznieTygodniowo,
    godzinyMiesiecznie,
    godzinyRocznie,
    dniRoboczeRocznie,
    kosztTygodniaZwlokiPln,
    kosztMiesiecznyPln,
    kosztRocznyPln,
    godzinyDoOdzyskaniaRocznieOd,
    godzinyDoOdzyskaniaRocznieDo,
    dniRoboczeDoOdzyskaniaOd,
    dniRoboczeDoOdzyskaniaDo,
    oszczednoscMiesiecznaPlnOd,
    oszczednoscMiesiecznaPlnDo,
    oszczednoscRocznaPlnOd,
    oszczednoscRocznaPlnDo,
    werdykt,
  };
}

export function formatujLiczbe(wartosc: number): string {
  const zaokraglona = Math.round(Number.isFinite(wartosc) ? wartosc : 0);
  const znak = zaokraglona < 0 ? "-" : "";
  const cyfry = String(Math.abs(zaokraglona));
  const grupy: string[] = [];
  for (let i = cyfry.length; i > 0; i -= 3) {
    grupy.unshift(cyfry.slice(Math.max(0, i - 3), i));
  }
  return `${znak}${grupy.join(" ")}`;
}

export function formatujPln(kwota: number): string {
  return `${formatujLiczbe(kwota)} zł`;
}

export function budujPodsumowanieKalkulatora(wynik: WynikKalkulatora): string {
  return (
    `Proces: ${wynik.proces.skrot} | ` +
    `ok. ${formatujPln(wynik.kosztRocznyPln)}/rok ` +
    `(${formatujLiczbe(wynik.dniRoboczeRocznie)} dni roboczych, ` +
    `ok. ${formatujPln(wynik.kosztTygodniaZwlokiPln)}/tydz. zwłoki)`
  );
}

export function budujLinkDoFormularza(wynik: WynikKalkulatora): string {
  const params = new URLSearchParams({
    system: wynik.proces.systemSlug,
    kalkulator: budujPodsumowanieKalkulatora(wynik),
  });
  return `/?${params.toString()}#formularz`;
}
