"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "@/components/site/Icons";
import styles from "./narzedzia-fala2.module.css";

type ZakladkaId = "dokumenty" | "okazje" | "recepcja";

/* ---------- Dane przykładowe (100% fikcyjne, deterministyczne, zero danych klientów) ---------- */

type DokumentDemoId = "dostawa-stali" | "brak-kodu" | "duplikat";

interface PozycjaDokumentu {
  readonly lp: number;
  readonly nazwa: string;
  readonly kodErp: string;
  readonly ilosc: string;
  readonly cenaNetto: string;
  readonly wartoscNetto: string;
  readonly status: "ok" | "uwaga" | "blad";
  readonly statusOpis: string;
}

interface DokumentDemo {
  readonly id: DokumentDemoId;
  readonly etykieta: string;
  readonly tytul: string;
  readonly opis: string;
  readonly numer: string;
  readonly nadawca: string;
  readonly zrodlo: string;
  readonly kroki: readonly {
    readonly nazwa: string;
    readonly wynik: string;
    readonly stan: "ok" | "uwaga" | "blad";
  }[];
  readonly pozycje: readonly PozycjaDokumentu[];
  readonly wynikKontroliTyp: "ok" | "uwaga" | "blad";
  readonly wynikKontroliTytul: string;
  readonly wynikKontroliOpis: string;
  readonly wpisErp: string;
  readonly etykietaZatwierdzenia: string;
}

const DOKUMENTY_DEMO: readonly DokumentDemo[] = [
  {
    id: "dostawa-stali",
    etykieta: "Dokument poprawny",
    tytul: "Dostawa stali (PZ-DEMO/2027/014)",
    opis: "Skan PDF z maila dostawcy: 4 pozycje, wagi i kwoty zgodne z zamówieniem zakupu.",
    numer: "PZ-DEMO/2027/014",
    nadawca: "Huta Przykładowa Północ sp. z o.o. (dane demo)",
    zrodlo: "Mail z załącznikiem PDF (skan z magazynu)",
    kroki: [
      { nazwa: "1. Odczyt PDF", wynik: "4 pozycje, 100% czytelnych pól", stan: "ok" },
      { nazwa: "2. Kartoteka ERP", wynik: "Dopasowano wszystkie 4 indeksy", stan: "ok" },
      { nazwa: "3. Kontrola duplikatów", wynik: "Brak wcześniejszego wpisu", stan: "ok" },
      { nazwa: "4. Szkic do ERP", wynik: "Gotowy do zatwierdzenia", stan: "ok" },
    ],
    pozycje: [
      {
        lp: 1,
        nazwa: "Blacha gorącowalcowana 4 mm (arkusz 1500x3000)",
        kodErp: "ST-BL-004",
        ilosc: "12 szt.",
        cenaNetto: "410,00 zł",
        wartoscNetto: "4 920,00 zł",
        status: "ok",
        statusOpis: "Zgodna",
      },
      {
        lp: 2,
        nazwa: "Profil zamknięty 60x40x3 (sztanga 6 m)",
        kodErp: "ST-PR-6040",
        ilosc: "30 szt.",
        cenaNetto: "118,00 zł",
        wartoscNetto: "3 540,00 zł",
        status: "ok",
        statusOpis: "Zgodna",
      },
      {
        lp: 3,
        nazwa: "Kątownik równoramienny 50x50x5 (sztanga 6 m)",
        kodErp: "ST-KT-5050",
        ilosc: "20 szt.",
        cenaNetto: "74,00 zł",
        wartoscNetto: "1 480,00 zł",
        status: "ok",
        statusOpis: "Zgodna",
      },
      {
        lp: 4,
        nazwa: "Transport dedykowany (rozładunek boczny)",
        kodErp: "USL-TR-01",
        ilosc: "1 usł.",
        cenaNetto: "650,00 zł",
        wartoscNetto: "650,00 zł",
        status: "ok",
        statusOpis: "Zgodna",
      },
    ],
    wynikKontroliTyp: "ok",
    wynikKontroliTytul: "Wszystkie pola i sumy są zgodne",
    wynikKontroliOpis:
      "Suma pozycji (10 590,00 zł netto) zgadza się z nagłówkiem dokumentu. Szkic PZ czeka wyłącznie na jedno kliknięcie pracownika przed księgowaniem w ERP.",
    wpisErp: `{
  "typ_dokumentu": "PZ_SZKIC",
  "numer": "PZ-DEMO/2027/014",
  "dostawca": "Huta Przykładowa Północ sp. z o.o. (demo)",
  "magazyn": "MAG-GLOWNY",
  "liczba_pozycji": 4,
  "suma_netto_pln": 10590.00,
  "status": "OCZEKUJE_NA_AKCEPTACJE_CZLOWIEKA"
}`,
    etykietaZatwierdzenia: "Zatwierdzono wpis PZ-DEMO/2027/014 jako człowiek (symulacja demo).",
  },
  {
    id: "brak-kodu",
    etykieta: "Wykryty brak danych",
    tytul: "Zamówienie z maila bez kodu towaru (ZAM-DEMO/089)",
    opis: "Klient opisał jedną pozycję potocznie w treści maila. System zatrzymuje zapis zamiast zgadywać.",
    numer: "ZAM-DEMO/089",
    nadawca: "Zakład Montażowy Brzoza sp. j. (dane demo)",
    zrodlo: "Treść wiadomości e-mail (zamowienia@firma-demo.pl)",
    kroki: [
      { nazwa: "1. Odczyt maila", wynik: "Wyciągnięto 3 pozycje", stan: "ok" },
      { nazwa: "2. Kartoteka ERP", wynik: "Brak kodu dla pozycji nr 2", stan: "uwaga" },
      { nazwa: "3. Kontrola duplikatów", wynik: "Nowe zamówienie", stan: "ok" },
      { nazwa: "4. Bramka człowieka", wynik: "Wstrzymane do decyzji", stan: "uwaga" },
    ],
    pozycje: [
      {
        lp: 1,
        nazwa: "Śruba nierdzewna M10x40 DIN 933",
        kodErp: "EL-SR-M1040",
        ilosc: "500 szt.",
        cenaNetto: "0,92 zł",
        wartoscNetto: "460,00 zł",
        status: "ok",
        statusOpis: "Dopasowano",
      },
      {
        lp: 2,
        nazwa: "Taśma uszczelniająca szara (opis klienta z maila)",
        kodErp: "BRAK KODU",
        ilosc: "40 rolek",
        cenaNetto: "do ustalenia",
        wartoscNetto: "wstrzymane",
        status: "uwaga",
        statusOpis: "Wymaga decyzji",
      },
      {
        lp: 3,
        nazwa: "Kotwa rozporowa M12x110 stal ocynk",
        kodErp: "EL-KT-M12110",
        ilosc: "120 szt.",
        cenaNetto: "3,40 zł",
        wartoscNetto: "408,00 zł",
        status: "ok",
        statusOpis: "Dopasowano",
      },
    ],
    wynikKontroliTyp: "uwaga",
    wynikKontroliTytul: "System nie zgaduje brakującego kodu towaru",
    wynikKontroliOpis:
      "W kartotece są 3 różne taśmy szare (15 mm, 25 mm i 50 mm). System przygotował szkic dla pewnych pozycji, oznaczył wiersz nr 2 i przygotował krótkie pytanie do opiekuna klienta.",
    wpisErp: `{
  "typ_dokumentu": "ZAMOWIENIE_SZKIC",
  "numer": "ZAM-DEMO/089",
  "klient": "Zakład Montażowy Brzoza sp. j. (demo)",
  "pozycje_pewne": 2,
  "pozycje_do_wyjasnienia": [
    { "lp": 2, "opis_z_maila": "Taśma uszczelniająca szara", "powod": "BRAK_JEDNOZNACZNEGO_KODU_ERP" }
  ],
  "status": "WSTRZYMANE_DO_DECYZJI_CZLOWIEKA"
}`,
    etykietaZatwierdzenia:
      "Pracownik wskazał właściwy kod ERP dla pozycji nr 2 i zatwierdził szkic ZAM-DEMO/089 (symulacja demo).",
  },
  {
    id: "duplikat",
    etykieta: "Wykryty duplikat",
    tytul: "Duplikat faktury kosztowej (FV-DEMO/11/402)",
    opis: "Ta sama faktura przyszła drugi raz od księgowości dostawcy. System blokuje podwójne księgowanie.",
    numer: "FV-DEMO/11/402",
    nadawca: "Transport Drogowy Polana sp. z o.o. (dane demo)",
    zrodlo: "Załącznik PDF wysłany ponownie po 3 dniach",
    kroki: [
      { nazwa: "1. Odczyt PDF", wynik: "Numer FV-DEMO/11/402, 3 280 zł", stan: "ok" },
      { nazwa: "2. Kartoteka ERP", wynik: "Kontrahent rozpoznany po NIP", stan: "ok" },
      { nazwa: "3. Kontrola duplikatów", wynik: "Znaleziono wpis z przed 3 dni", stan: "blad" },
      { nazwa: "4. Zapis do ERP", wynik: "Zablokowany automatycznie", stan: "blad" },
    ],
    pozycje: [
      {
        lp: 1,
        nazwa: "Usługa transportowa trasa Gdańsk - Łódź (zlecenie 114)",
        kodErp: "KOSZT-TR-114",
        ilosc: "1 usł.",
        cenaNetto: "3 280,00 zł",
        wartoscNetto: "3 280,00 zł",
        status: "blad",
        statusOpis: "Duplikat wpisu #881",
      },
    ],
    wynikKontroliTyp: "blad",
    wynikKontroliTytul: "Wykryto duplikat: zapis do ERP zablokowany",
    wynikKontroliOpis:
      "Faktura o numerze FV-DEMO/11/402 od tego samego NIP na identyczną kwotę 3 280,00 zł netto została już zapisana 3 dni temu (ID wpisu #881). System zatrzymał księgowanie i prosi pracownika o potwierdzenie odrzucenia.",
    wpisErp: `{
  "typ_dokumentu": "FAKTURA_KOSZTOWA",
  "numer": "FV-DEMO/11/402",
  "dostawca": "Transport Drogowy Polana sp. z o.o. (demo)",
  "suma_netto_pln": 3280.00,
  "wykryty_konflikt": "DUPLIKAT_WPISU_#881",
  "status": "ZABLOKOWANY_DO_POTWIERDZENIA_ODRZUCENIA"
}`,
    etykietaZatwierdzenia:
      "Człowiek potwierdził odrzucenie duplikatu FV-DEMO/11/402 (brak podwójnej płatności, symulacja demo).",
  },
];

type OkazjaDemoId = "przetarg" | "rozbudowa" | "rekrutacja";
type StatusAkceptacji = "oczekuje" | "zaakceptowano" | "odrzucono";

interface OkazjaDemo {
  readonly id: OkazjaDemoId;
  readonly firma: string;
  readonly branza: string;
  readonly sygnalTyp: string;
  readonly sygnalSkrot: string;
  readonly powodRozmowy: string;
  readonly zrodloSygnalu: string;
  readonly tematMaila: string;
  readonly trescMaila: string;
}

const OKAZJE_DEMO: readonly OkazjaDemo[] = [
  {
    id: "przetarg",
    firma: "Zakład Konstrukcji Stalowych Północ (demo)",
    branza: "Produkcja przemysłowa, 45 osób",
    sygnalTyp: "Nowy przetarg",
    sygnalSkrot: "Przetarg na rozbudowę hali 2 400 m2, termin składania za 14 dni",
    powodRozmowy:
      "Spółka wygrała duży kontrakt na dostawę konstrukcji i ogłosiła zapytanie na doposażenie logistyki hali. Rośnie liczba dokumentów dostaw i zamówień materiałów.",
    zrodloSygnalu: "Publiczne ogłoszenie przetargowe (przykład demo)",
    tematMaila: "Dostawy i dokumenty przy rozbudowie hali w Gdańsku",
    trescMaila:
      "Dzień dobry Panie Marku,\n\nwidziałem ogłoszenie dotyczące rozbudowy hali o 2 400 m2. Przy skoku liczby dostaw na placu najwięcej czasu zwykle zjada przepisywanie dokumentów przyjęcia i pilnowanie awizacji.\n\nCzy przy tym kontrakcie macie już ułożony obieg dokumentów magazynowych, czy zespół nadal wpisuje je ręcznie z maili?\n\nPozdrawiam,\n[Imię handlowca]",
  },
  {
    id: "rozbudowa",
    firma: "Fabryka Opakowań Warta (demo)",
    branza: "Produkcja opakowań, 68 osób",
    sygnalTyp: "Rozbudowa zakładu",
    sygnalSkrot: "Pozwolenie na nową linię pakowania i magazyn buforowy",
    powodRozmowy:
      "Nowa linia podnosi wolumen wysyłek B2B o ok. 35%. Zespół obsługi zamówień będzie przyjmował znacznie więcej powtarzalnych maili z arkuszami i PDF-ami od hurtowni.",
    zrodloSygnalu: "Komunikat inwestycyjny w rejestrze publicznym (przykład demo)",
    tematMaila: "Nowa linia pakowania i przyjmowanie zamówień od hurtowni",
    trescMaila:
      "Dzień dobry Pani Anno,\n\ngratuluję startu nowej linii pakowania. W zakładach produkcyjnych w tym momencie wąskim gardłem szybko robi się biuro obsługi zamówień, bo rośnie liczba maili do przepisania do ERP.\n\nJeśli sprawdzacie, jak zdjąć ręczne wklepywanie zamówień bez dokładania kolejnego etatu, chętnie pokażę krótki przykład na 15-minutowej rozmowie.\n\nPozdrawiam,\n[Imię handlowca]",
  },
  {
    id: "rekrutacja",
    firma: "Hurtownia Narzędzi Przemysłowych Klon (demo)",
    branza: "Dystrybucja B2B, 32 osoby",
    sygnalTyp: "Ogłoszenie o handlowca",
    sygnalSkrot: "Rekrutacja 2 osób do obsługi zamówień mailowych i wycen B2B",
    powodRozmowy:
      "W treści ogłoszenia firma wprost wymienia codzienną obsługę kilkudziesięciu zapytań ofertowych i przepisywanie pozycji z plików klientów do systemu sprzedaży.",
    zrodloSygnalu: "Publiczny portal ogłoszeń o pracę (przykład demo)",
    tematMaila: "Ogłoszenie do działu wycen i zamówień mailowych",
    trescMaila:
      "Dzień dobry Panie Piotrze,\n\nzauważyłem, że szukacie dwóch osób do obsługi zamówień mailowych i przygotowywania wycen. Często większą część tej pracy da się zdjąć prostym systemem czytającym maile i cennik, tak żeby obecny zespół skupił się na rozmowach z klientami.\n\nCzy temat usprawnienia wycen jest u Was otwarty obok rekrutacji?\n\nPozdrawiam,\n[Imię handlowca]",
  },
];

type ScenariuszRecepcjiId = "wizyta" | "poza-zakresem";

interface WypowiedzDemo {
  readonly kto: "Klient" | "Agent głosowy AI";
  readonly tekst: string;
  readonly akcjaSystemu?: string;
}

interface ScenariuszRecepcji {
  readonly id: ScenariuszRecepcjiId;
  readonly etykieta: string;
  readonly tytul: string;
  readonly opis: string;
  readonly kontekstFirmy: string;
  readonly rozmowa: readonly WypowiedzDemo[];
  readonly wynikKoncowy: string;
  readonly coRobiSam: readonly string[];
  readonly czegoNieRobi: readonly string[];
}

const SCENARIUSZE_RECEPCJI: readonly ScenariuszRecepcji[] = [
  {
    id: "wizyta",
    etykieta: "Załatwione automatycznie",
    tytul: "Umówienie przeglądu serwisowego bramy",
    opis: "Powtarzalna sprawa: klient chce wolny termin przeglądu okresowego i potwierdzenie SMS.",
    kontekstFirmy: "Serwis Maszyn i Bram Przemysłowych Alfa (firma demo)",
    rozmowa: [
      {
        kto: "Agent głosowy AI",
        tekst:
          "Dzień dobry, Serwis Maszyn Alfa, mówi automatyczny asystent recepcji. W czym mogę pomóc?",
        akcjaSystemu: "Rozpoczęto rozmowę i poinformowano rozmówcę, że rozmawia z asystentem AI.",
      },
      {
        kto: "Klient",
        tekst:
          "Dzień dobry, dzwonię z magazynu w Pruszkowie. Potrzebujemy okresowego przeglądu dwóch bram segmentowych w przyszłym tygodniu rano.",
      },
      {
        kto: "Agent głosowy AI",
        tekst:
          "Sprawdzam kalendarz serwisu na przyszły tydzień. Wolne terminy poranne są we wtorek o 10:00 oraz w czwartek o 9:00. Który pasuje lepiej?",
        akcjaSystemu: "Odczyt wolnych slotów z kalendarza serwisu (region: Mazowsze).",
      },
      {
        kto: "Klient",
        tekst: "Wtorek o 10:00 będzie idealnie. Adres ten sam co rok temu, ul. Magazynowa 12.",
      },
      {
        kto: "Agent głosowy AI",
        tekst:
          "Zapisałem przegląd dwóch bram na wtorek o 10:00 przy ul. Magazynowej 12. Za chwilę wyślę potwierdzenie SMS z numerem zgłoszenia. Czy mogę pomóc w czymś jeszcze?",
        akcjaSystemu:
          "Utworzono wpis w kalendarzu, wysłano SMS potwierdzający i zapisano notatkę dla technika.",
      },
    ],
    wynikKoncowy:
      "Termin umówiony bez angażowania recepcji. Zespół widzi gotowe zlecenie w kalendarzu.",
    coRobiSam: [
      "Odbiera telefon od razu, także przy zajętej linii albo po godzinach.",
      "Sprawdza prawdziwe wolne terminy w kalendarzu firmy.",
      "Zbiera adres, liczbę urządzeń i wysyła potwierdzenie SMS.",
    ],
    czegoNieRobi: [
      "Nie wymyśla wolnych godzin spoza kalendarza.",
      "Nie wycenia napraw niestandardowych bez cennika.",
      "Nie ukrywa przed rozmówcą, że jest automatem.",
    ],
  },
  {
    id: "poza-zakresem",
    etykieta: "Przekazanie do człowieka",
    tytul: "Spór gwarancyjny i prośba o indywidualny rabat",
    opis: "Sprawa poza zakresem regulaminu: agent nie negocjuje i przekazuje ją do kierownika serwisu.",
    kontekstFirmy: "Serwis Maszyn i Bram Przemysłowych Alfa (firma demo)",
    rozmowa: [
      {
        kto: "Agent głosowy AI",
        tekst:
          "Dzień dobry, Serwis Maszyn Alfa, mówi automatyczny asystent recepcji. W czym mogę pomóc?",
      },
      {
        kto: "Klient",
        tekst:
          "Po Waszej naprawie sterownik znowu stanął. Uważam, że to naprawa gwarancyjna i chcę rozmawiać o rabacie za przestój hali.",
      },
      {
        kto: "Agent głosowy AI",
        tekst:
          "Rozumiem, że sprawa dotyczy reklamacji po naprawie sterownika i rozliczenia przestoju. Takie decyzje podejmuje wyłącznie kierownik serwisu, ja nie rozpatruję reklamacji ani rabatów.",
        akcjaSystemu:
          "Wykryto intencję poza zakresem (reklamacja + rabat). Zablokowano samodzielną odpowiedź merytoryczną.",
      },
      {
        kto: "Agent głosowy AI",
        tekst:
          "Mogę od razu przekazać zgłoszenie jako pilne do kierownika serwisu z prośbą o oddzwonienie dzisiaj. Czy mam podać numer, z którego Pan dzwoni, i numer zlecenia?",
        akcjaSystemu:
          "Utworzono pilne zgłoszenie #PILNE-402 z pełnym podsumowaniem i przypisaniem do kierownika serwisu.",
      },
      {
        kto: "Klient",
        tekst: "Tak, ten sam numer, zlecenie z 14 grudnia. Czekam na telefon.",
      },
    ],
    wynikKoncowy:
      "Agent nie zmyślił obietnicy ani rabatu. Kierownik serwisu dostał pilne zgłoszenie z kontekstem rozmowy.",
    coRobiSam: [
      "Spokojnie przyjmuje zgłoszenie i nie zostawia klienta bez odpowiedzi.",
      "Zapisuje numer zlecenia, numer zwrotny i dokładny powód pilnego kontaktu.",
      "Oznacza sprawę jako pilną w kolejce właściwej osoby.",
    ],
    czegoNieRobi: [
      "Nie rozpatruje reklamacji i nie przyznaje rabatów ani odszkodowań.",
      "Nie udziela porad prawnych, technicznych ani medycznych.",
      "Nie przedłuża rozmowy na siłę, gdy sprawa wymaga decyzji człowieka.",
    ],
  },
];

export function KlikalneDemo() {
  const [zakladka, setZakladka] = useState<ZakladkaId>("dokumenty");

  // Stan zakładki 1: dokumenty
  const [wybranyDokumentId, setWybranyDokumentId] =
    useState<DokumentDemoId>("dostawa-stali");
  const [przetworzonoDokument, setPrzetworzonoDokument] = useState<boolean>(false);
  const [zatwierdzonoDokument, setZatwierdzonoDokument] = useState<boolean>(false);

  // Stan zakładki 2: okazje sprzedażowe
  const [wybranaOkazjaId, setWybranaOkazjaId] = useState<OkazjaDemoId>("przetarg");
  const [statusyOkazji, setStatusyOkazji] = useState<
    Record<OkazjaDemoId, StatusAkceptacji>
  >({
    przetarg: "oczekuje",
    rozbudowa: "oczekuje",
    rekrutacja: "oczekuje",
  });

  // Stan zakładki 3: recepcja głosowa
  const [wybranyScenariuszId, setWybranyScenariuszId] =
    useState<ScenariuszRecepcjiId>("wizyta");
  const [widoczneKrokiRozmowy, setWidoczneKrokiRozmowy] = useState<number>(2);

  const dokument =
    DOKUMENTY_DEMO.find((d) => d.id === wybranyDokumentId) ?? DOKUMENTY_DEMO[0];
  const okazja =
    OKAZJE_DEMO.find((o) => o.id === wybranaOkazjaId) ?? OKAZJE_DEMO[0];
  const scenariusz =
    SCENARIUSZE_RECEPCJI.find((s) => s.id === wybranyScenariuszId) ??
    SCENARIUSZE_RECEPCJI[0];

  function zmienDokument(id: DokumentDemoId) {
    setWybranyDokumentId(id);
    setPrzetworzonoDokument(false);
    setZatwierdzonoDokument(false);
  }

  function zmienScenariusz(id: ScenariuszRecepcjiId) {
    setWybranyScenariuszId(id);
    setWidoczneKrokiRozmowy(2);
  }

  function ustawStatusOkazji(id: OkazjaDemoId, status: StatusAkceptacji) {
    setStatusyOkazji((poprzednie) => ({
      ...poprzednie,
      [id]: status,
    }));
  }

  return (
    <div data-qa="klikalne-demo">
      <div className={styles.demoBaner}>
        <span className={styles.demoBanerBadge}>Dane przykładowe (demo)</span>
        <p className={styles.demoBanerTekst}>
          Wszystkie firmy, dokumenty, kwoty i rozmowy poniżej są w 100%
          fikcyjne. Demo działa lokalnie w przeglądarce bez wysyłania Twoich
          danych.
        </p>
      </div>

      <div
        className={styles.zakladki}
        role="tablist"
        aria-label="Wybierz scenariusz klikalnego demo"
      >
        <button
          type="button"
          role="tab"
          id="tab-dokumenty"
          aria-selected={zakladka === "dokumenty"}
          aria-controls="panel-dokumenty"
          className={styles.zakladka}
          onClick={() => setZakladka("dokumenty")}
        >
          1. Odczyt dokumentu PZ / faktury
        </button>
        <button
          type="button"
          role="tab"
          id="tab-okazje"
          aria-selected={zakladka === "okazje"}
          aria-controls="panel-okazje"
          className={styles.zakladka}
          onClick={() => setZakladka("okazje")}
        >
          2. Panel okazji dla handlowców
        </button>
        <button
          type="button"
          role="tab"
          id="tab-recepcja"
          aria-selected={zakladka === "recepcja"}
          aria-controls="panel-recepcja"
          className={styles.zakladka}
          onClick={() => setZakladka("recepcja")}
        >
          3. Agent głosowy w recepcji
        </button>
      </div>

      {zakladka === "dokumenty" && (
        <section
          id="panel-dokumenty"
          role="tabpanel"
          aria-labelledby="tab-dokumenty"
          className={`${styles.panel} ${styles.demoObszar}`}
        >
          <div>
            <h2 className={styles.panelTytul}>
              Odczyt dokumentu PZ, zamówienia lub faktury przed wpisem do ERP
            </h2>
            <p className={styles.panelOpis} style={{ marginBottom: 0 }}>
              Wybierz jeden z 3 fikcyjnych dokumentów i kliknij „Przetwórz
              dokument”. Zobaczysz, jak system sprawdza pozycje, zatrzymuje
              braki oraz duplikaty i oddaje ostateczną decyzję pracownikowi.
            </p>
          </div>

          <div className={styles.wyborKart}>
            {DOKUMENTY_DEMO.map((dok) => (
              <button
                key={dok.id}
                type="button"
                aria-pressed={dok.id === dokument.id}
                className={styles.wyborKarta}
                onClick={() => zmienDokument(dok.id)}
              >
                <span className={styles.wyborTag}>{dok.etykieta}</span>
                <span className={styles.wyborTytul}>{dok.tytul}</span>
                <span className={styles.wyborOpis}>{dok.opis}</span>
              </button>
            ))}
          </div>

          <div className={styles.czlowiekRamka}>
            <strong>Wybrany plik testowy:</strong> {dokument.numer} |{" "}
            <strong>Nadawca:</strong> {dokument.nadawca} |{" "}
            <strong>Źródło:</strong> {dokument.zrodlo}
          </div>

          <div className={styles.ctaKolumna}>
            <button
              type="button"
              className="lm-btn lm-btn--primary"
              onClick={() => {
                setPrzetworzonoDokument(true);
                setZatwierdzonoDokument(false);
              }}
            >
              Przetwórz dokument
              <ArrowRight className="lm-btn__arrow" />
            </button>
            {przetworzonoDokument && (
              <button
                type="button"
                className="lm-btn lm-btn--secondary"
                onClick={() => {
                  setPrzetworzonoDokument(false);
                  setZatwierdzonoDokument(false);
                }}
              >
                Wyczyść wynik
              </button>
            )}
          </div>

          {przetworzonoDokument && (
            <div className={styles.demoObszar} aria-live="polite">
              <ol className={styles.krokiPasek}>
                {dokument.kroki.map((krok) => {
                  const klasa =
                    krok.stan === "ok"
                      ? styles.krokPunktOk
                      : krok.stan === "uwaga"
                        ? styles.krokPunktUwaga
                        : styles.krokPunktBlad;
                  return (
                    <li
                      key={krok.nazwa}
                      className={`${styles.krokPunkt} ${klasa}`}
                    >
                      <strong>{krok.nazwa}</strong>
                      <span>{krok.wynik}</span>
                    </li>
                  );
                })}
              </ol>

              <div
                className={`${styles.alertBox} ${
                  dokument.wynikKontroliTyp === "ok"
                    ? styles.alertOk
                    : dokument.wynikKontroliTyp === "blad"
                      ? styles.alertBlad
                      : ""
                }`}
              >
                <strong>{dokument.wynikKontroliTytul}:</strong>{" "}
                {dokument.wynikKontroliOpis}
              </div>

              <div className={styles.tabelaWrap}>
                <table className={styles.tabela}>
                  <thead>
                    <tr>
                      <th>Lp.</th>
                      <th>Nazwa pozycji</th>
                      <th>Kod ERP</th>
                      <th>Ilość</th>
                      <th>Cena netto</th>
                      <th>Wartość netto</th>
                      <th>Kontrola</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dokument.pozycje.map((poz) => (
                      <tr
                        key={poz.lp}
                        className={
                          poz.status !== "ok" ? styles.wierszUwaga : undefined
                        }
                      >
                        <td>{poz.lp}</td>
                        <td>{poz.nazwa}</td>
                        <td>
                          <code>{poz.kodErp}</code>
                        </td>
                        <td>{poz.ilosc}</td>
                        <td>{poz.cenaNetto}</td>
                        <td>{poz.wartoscNetto}</td>
                        <td>
                          <span
                            className={`${styles.statusPill} ${
                              poz.status === "ok"
                                ? styles.statusOk
                                : poz.status === "uwaga"
                                  ? styles.statusUwaga
                                  : styles.statusBlad
                            }`}
                          >
                            {poz.statusOpis}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className={styles.panelTytul} style={{ fontSize: 19 }}>
                  Gotowy wpis do ERP (podgląd danych przykładowych)
                </h3>
                <pre className={styles.erpPodglad}>{dokument.wpisErp}</pre>
              </div>

              <div className={styles.ctaKolumna}>
                <button
                  type="button"
                  className="lm-btn lm-btn--solid"
                  disabled={zatwierdzonoDokument}
                  onClick={() => setZatwierdzonoDokument(true)}
                >
                  <Check size={18} />
                  {zatwierdzonoDokument
                    ? "Zatwierdzono jako człowiek"
                    : "Zatwierdź jako człowiek"}
                </button>
              </div>

              {zatwierdzonoDokument && (
                <div className={`${styles.alertBox} ${styles.alertOk}`}>
                  <strong>Decyzja zapisana:</strong>{" "}
                  {dokument.etykietaZatwierdzenia}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {zakladka === "okazje" && (
        <section
          id="panel-okazje"
          role="tabpanel"
          aria-labelledby="tab-okazje"
          className={`${styles.panel} ${styles.demoObszar}`}
        >
          <div>
            <h2 className={styles.panelTytul}>
              Codzienny panel okazji sprzedażowych z kontrolą handlowca
            </h2>
            <p className={styles.panelOpis} style={{ marginBottom: 0 }}>
              Kliknij jedną z 3 fikcyjnych firm. System pokazuje konkretny
              sygnał zakupu i szkic pierwszej wiadomości, ale nic nie wychodzi
              bez akceptacji handlowca.
            </p>
          </div>

          <div className={styles.wyborKart}>
            {OKAZJE_DEMO.map((item) => {
              const status = statusyOkazji[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === okazja.id}
                  className={styles.wyborKarta}
                  onClick={() => setWybranaOkazjaId(item.id)}
                >
                  <span className={styles.wyborTag}>{item.sygnalTyp}</span>
                  <span className={styles.wyborTytul}>{item.firma}</span>
                  <span className={styles.wyborOpis}>{item.sygnalSkrot}</span>
                  <span
                    className={`${styles.statusPill} ${
                      status === "zaakceptowano"
                        ? styles.statusOk
                        : status === "odrzucono"
                          ? styles.statusBlad
                          : styles.statusNeutral
                    }`}
                    style={{ justifySelf: "start", marginTop: 4 }}
                  >
                    {status === "zaakceptowano"
                      ? "Zaakceptowane przez człowieka"
                      : status === "odrzucono"
                        ? "Odrzucone przez handlowca"
                        : "Czeka na akceptację"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.dwukolumnowy} aria-live="polite">
            <div className={styles.czlowiekRamka} style={{ display: "grid", gap: 12, alignContent: "start" }}>
              <div>
                <strong>{okazja.firma}</strong>
                <p className={styles.polePomoc} style={{ marginTop: 4 }}>
                  {okazja.branza}
                </p>
              </div>
              <div>
                <strong>Powód do rozmowy:</strong>
                <p className={styles.werdyktTekst} style={{ marginTop: 4 }}>
                  {okazja.powodRozmowy}
                </p>
              </div>
              <div>
                <strong>Źródło sygnału:</strong>{" "}
                <span>{okazja.zrodloSygnalu}</span>
              </div>
              <div>
                <strong>Status akceptacji człowieka:</strong>{" "}
                <span
                  className={`${styles.statusPill} ${
                    statusyOkazji[okazja.id] === "zaakceptowano"
                      ? styles.statusOk
                      : statusyOkazji[okazja.id] === "odrzucono"
                        ? styles.statusBlad
                        : styles.statusUwaga
                  }`}
                >
                  {statusyOkazji[okazja.id] === "zaakceptowano"
                    ? "Zaakceptowano szkic do wysyłki"
                    : statusyOkazji[okazja.id] === "odrzucono"
                      ? "Odrzucono: sygnał zapisany do korekty reguł"
                      : "Oczekuje na decyzję handlowca"}
                </span>
              </div>
              <div className={styles.ctaKolumna}>
                <button
                  type="button"
                  className="lm-btn lm-btn--primary lm-btn--sm"
                  onClick={() => ustawStatusOkazji(okazja.id, "zaakceptowano")}
                >
                  Zaakceptuj jako handlowiec
                </button>
                <button
                  type="button"
                  className="lm-btn lm-btn--secondary lm-btn--sm"
                  onClick={() => ustawStatusOkazji(okazja.id, "odrzucono")}
                >
                  Odrzuć okazję
                </button>
              </div>
            </div>

            <div className={styles.szkicMaila}>
              <span className={styles.wyborTag}>
                Szkic pierwszego maila (dane przykładowe)
              </span>
              <div className={styles.szkicTemat}>
                Temat: {okazja.tematMaila}
              </div>
              <p className={styles.szkicTresc}>{okazja.trescMaila}</p>
              <p className={styles.polePomoc}>
                System przygotowuje szkic, ale nigdy nie wysyła wiadomości bez
                zatwierdzenia handlowca.
              </p>
            </div>
          </div>
        </section>
      )}

      {zakladka === "recepcja" && (
        <section
          id="panel-recepcja"
          role="tabpanel"
          aria-labelledby="tab-recepcja"
          className={`${styles.panel} ${styles.demoObszar}`}
        >
          <div>
            <h2 className={styles.panelTytul}>
              Agent głosowy w recepcji: wyraźna granica decyzji
            </h2>
            <p className={styles.panelOpis} style={{ marginBottom: 0 }}>
              Przełącz dwa scenariusze rozmowy w fikcyjnej firmie serwisowej.
              Zobaczysz wprost, co agent załatwia sam, a kiedy od razu oddaje
              sprawę człowiekowi.
            </p>
          </div>

          <div className={styles.wyborKartDwa}>
            {SCENARIUSZE_RECEPCJI.map((sc) => (
              <button
                key={sc.id}
                type="button"
                aria-pressed={sc.id === scenariusz.id}
                className={styles.wyborKarta}
                onClick={() => zmienScenariusz(sc.id)}
              >
                <span className={styles.wyborTag}>{sc.etykieta}</span>
                <span className={styles.wyborTytul}>{sc.tytul}</span>
                <span className={styles.wyborOpis}>{sc.opis}</span>
              </button>
            ))}
          </div>

          <div className={styles.czlowiekRamka}>
            <strong>Kontekst demo:</strong> {scenariusz.kontekstFirmy}
          </div>

          <div className={styles.ctaKolumna}>
            {widoczneKrokiRozmowy < scenariusz.rozmowa.length && (
              <button
                type="button"
                className="lm-btn lm-btn--primary lm-btn--sm"
                onClick={() =>
                  setWidoczneKrokiRozmowy((n) =>
                    Math.min(n + 1, scenariusz.rozmowa.length),
                  )
                }
              >
                Następna wypowiedź ({widoczneKrokiRozmowy}/
                {scenariusz.rozmowa.length})
              </button>
            )}
            {widoczneKrokiRozmowy < scenariusz.rozmowa.length && (
              <button
                type="button"
                className="lm-btn lm-btn--secondary lm-btn--sm"
                onClick={() =>
                  setWidoczneKrokiRozmowy(scenariusz.rozmowa.length)
                }
              >
                Pokaż całą rozmowę
              </button>
            )}
            {widoczneKrokiRozmowy > 2 && (
              <button
                type="button"
                className="lm-btn lm-btn--secondary lm-btn--sm"
                onClick={() => setWidoczneKrokiRozmowy(2)}
              >
                Zacznij od początku
              </button>
            )}
          </div>

          <ol className={styles.rozmowaLista} aria-live="polite">
            {scenariusz.rozmowa
              .slice(0, widoczneKrokiRozmowy)
              .map((wypowiedz, idx) => (
                <li
                  key={`${scenariusz.id}-${idx}`}
                  className={`${styles.wypowiedz} ${
                    wypowiedz.kto === "Klient"
                      ? styles.wypowiedzKlient
                      : styles.wypowiedzAgent
                  }`}
                >
                  <span className={styles.wypowiedzKto}>{wypowiedz.kto}</span>
                  <p className={styles.wypowiedzTekst}>{wypowiedz.tekst}</p>
                  {wypowiedz.akcjaSystemu && (
                    <p className={styles.wypowiedzAkcja}>
                      Akcja systemu: {wypowiedz.akcjaSystemu}
                    </p>
                  )}
                </li>
              ))}
          </ol>

          <div
            className={`${styles.alertBox} ${
              scenariusz.id === "wizyta" ? styles.alertOk : ""
            }`}
          >
            <strong>Wynik rozmowy:</strong> {scenariusz.wynikKoncowy}
          </div>

          <div className={styles.granicaSiatka}>
            <div className={styles.granicaKarta}>
              <h4>Co agent załatwia sam</h4>
              <ul className={styles.granicaLista}>
                {scenariusz.coRobiSam.map((punkt) => (
                  <li key={punkt}>{punkt}</li>
                ))}
              </ul>
            </div>
            <div className={styles.granicaKarta}>
              <h4>Czego NIE robi i przekazuje zespołowi</h4>
              <ul className={styles.granicaLista}>
                {scenariusz.czegoNieRobi.map((punkt) => (
                  <li key={punkt}>{punkt}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <div
        className={styles.panel}
        style={{
          marginTop: 28,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px 24px",
        }}
      >
        <div>
          <h2 className={styles.panelTytul}>
            Chcesz zobaczyć, jak to zadziała na dokumentach albo skrzynce Twojej
            firmy?
          </h2>
          <p className={styles.panelOpis} style={{ marginBottom: 0 }}>
            Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.
            Możesz zacząć od 45-minutowej rozmowy na konkretnych przykładach.
          </p>
        </div>
        <div className={styles.ctaKolumna}>
          <Link href="/#formularz" className="lm-btn lm-btn--primary">
            Chcę taki system na moich danych
            <ArrowRight className="lm-btn__arrow" />
          </Link>
          <Link
            href="/narzedzia/kalkulator-zwrotu"
            className="lm-btn lm-btn--secondary"
          >
            Policz zwrot w kalkulatorze
          </Link>
        </div>
      </div>
    </div>
  );
}
