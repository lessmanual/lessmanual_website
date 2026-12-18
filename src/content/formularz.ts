// Formularz kwalifikujący: JEDYNY plik konfiguracyjny (pytania, odpowiedzi, punkty, podpowiedzi nad pytaniami,
// ekrany dróg, reguły odsiewu i kierowania). Źródło: materialy/cto/strona-sprzedazowa-2026-12/R1-FORMULARZ-LEJEK.md
// (CSO 08.12.2026, wszystkie 5 rekomendacji zatwierdził Bartek) oraz FORMULARZ.md z 10.11.2026.
// Podmiana pytań albo reguł = edycja tylko tego pliku: komponent, walidacja po stronie serwera,
// zapis do CRM i mail czytają wszystko stąd. Identyfikatory odpowiedzi (slug ASCII) są kluczami
// w CRM (metadata), więc po wdrożeniu nie zmieniamy ich bez migracji danych.
// Poza R1 i TEKSTY v3 (sekcja 13) zostają tylko komunikaty techniczne (błędy pól, ładowanie).

import { adresOceny } from "./wejscia-oceny";

// Nowa wersja przy zmianie zestawu pytań: w CRM da się odróżnić zgłoszenia z 10, 6 i 7 pytań.
export const WERSJA_FORMULARZA = "2026-12-08-siedem-pytan";
/** Wersja progów punktacji zapisywana w CRM; kalibracja po 20 prawdziwych zgłoszeniach (D-2026-11-10-02). */
export const WERSJA_PROGOW = "2026-12-08-r1";

export type TrasaZKalendarzem = "A" | "B" | "C" | "wczesnie";
/** `wczesnie`: Mapa AI firmy 30 min (kalendarz jak droga B) albo przykłady mailem; `duza_firma`: bez kalendarza. */
export type Trasa = TrasaZKalendarzem | "duza_firma" | "odsiew";
export type DrogaWejscia = Extract<Trasa, "A" | "B" | "C">;
export type Znacznik = "budzet_ponizej_S" | "priorytet" | "wczesniejsza_proba_nieudana";
/** Poziom oceny z R1: ekrany ZDECYDOWANY, WCZEŚNIE, SZUM i DUŻA FIRMA. */
export type Poziom = "zdecydowany" | "wczesnie" | "szum" | "duza_firma";

export type PolePodrzedne = {
  etykieta: string;
  wymagane: boolean;
};

export type OdpowiedzKonfig = {
  id: string;
  etykieta: string;
  /** Wersja do jednozdaniowego summary w CRM; brak = etykieta. */
  krotko?: string;
  pole?: PolePodrzedne;
  /** Tylko pytanie o decyzję (`etap`): do której drogi prowadzi odpowiedź. */
  droga?: DrogaWejscia;
  /** Punkty z R1 za tę odpowiedź (pytania z jedną odpowiedzią). Pytania „multi” i „tekst” liczy `ocen`. */
  punkty?: number;
};

export type PytanieKonfig = {
  id: string;
  typ: "single" | "multi" | "tekst";
  tekst: string;
  /** Jedno zdanie, które pomaga odpowiedzieć; brak = przy tym pytaniu nie ma dymka. */
  podpowiedz?: string;
  /** Tylko `typ: "tekst"`: granice długości, etykieta pola i przykład wstawiany do pola. */
  opis?: { min: number; maks: number; przyklad: string; etykieta: string };
  odpowiedzi: readonly OdpowiedzKonfig[];
};

// Bez ekranu powitania (uwaga Bartka 01.12: pusta karta z jednym przyciskiem „Zaczynamy”): pierwsze pytanie
// widać od razu, a wskazówka pierwszego kroku stoi w drobnym tekście pod pytaniem, w jednej linii z „Możesz zaznaczyć kilka” (bez postaci Bzyka, 09.12; scalone 09.12 po przeglądzie zrzutów).
export const START = {
  podpowiedz: "Jeśli nic nie pasuje, zaznacz „Inne” i dopisz swoje.",
} as const;

/** Id pseudo-odpowiedzi pytania „tekst”: opis klienta leży w `teksty[ID_OPISU]`. */
export const ID_OPISU = "opis";

const PRZYKLAD_OPISU =
  "Np. zamówienia przychodzą mailem i SMS-em, dwie osoby przepisują je do Subiektu, około 3 godzin dziennie.";

// 7 pytań (R1, decyzja Bartka 08.12): ból, rola, wielkość, co musi się stać, budżet, termin, opis słowami klienta.
// Ból idzie pierwszy, bo klient z karty działu od razu widzi swój wybór. Punkty przy odpowiedziach sumują się do 100
// (ból 5, rola 20, wielkość 15, decyzja 15, budżet 20, termin 15, opis 10); liczy je `ocen`.
// Podpowiedź tylko tam, gdzie jedno zdanie pomaga odpowiedzieć; bez zdań o tym, co my zrobimy z odpowiedzią.
export const PYTANIA: readonly PytanieKonfig[] = [
  {
    id: "bol",
    typ: "multi",
    tekst: "Co dziś zabiera Wam najwięcej ręcznej pracy?",
    odpowiedzi: [
      { id: "dokumenty", etykieta: "Przepisywanie dokumentów i faktur", krotko: "dokumenty" },
      { id: "maile", etykieta: "Maile i korespondencja", krotko: "maile" },
      { id: "zamowienia", etykieta: "Zamówienia i zapytania od klientów", krotko: "zamówienia" },
      { id: "oferty", etykieta: "Przygotowanie ofert i wycen", krotko: "oferty i wyceny" },
      { id: "raporty", etykieta: "Raporty i zestawienia dla mnie", krotko: "raporty" },
      {
        id: "szukanie_informacji",
        etykieta: "Szukanie informacji w mailach, plikach i programach",
        krotko: "szukanie informacji",
      },
      { id: "szukanie_klientow", etykieta: "Szukanie klientów, zleceń i przetargów", krotko: "szukanie klientów i zleceń" },
      { id: "telefony", etykieta: "Odbieranie telefonów", krotko: "telefony" },
      { id: "programy_nie_lacza", etykieta: "Programy, które się nie łączą", krotko: "programy się nie łączą" },
      { id: "inne", etykieta: "Inne", pole: { etykieta: "Co jeszcze?", wymagane: true } },
    ],
  },
  {
    id: "rola",
    typ: "single",
    tekst: "Jaka jest Twoja rola w firmie?",
    odpowiedzi: [
      { id: "wlasciciel", etykieta: "Właściciel albo prezes", krotko: "właściciel", punkty: 20 },
      { id: "wspolnik", etykieta: "Wspólnik albo członek zarządu", krotko: "wspólnik", punkty: 18 },
      { id: "dyrektor", etykieta: "Dyrektor albo kierownik działu", krotko: "dyrektor lub kierownik", punkty: 8 },
      { id: "zbieram_oferty", etykieta: "Zbieram oferty dla zarządu", krotko: "zbiera oferty dla zarządu", punkty: 0 },
      { id: "inna", etykieta: "Inna", pole: { etykieta: "Jaka to rola?", wymagane: true }, punkty: 4 },
    ],
  },
  {
    id: "wielkosc",
    typ: "single",
    tekst: "Ile osób pracuje w Twojej firmie?",
    podpowiedz: "Wystarczy liczba w przybliżeniu.",
    odpowiedzi: [
      { id: "os_1_9", etykieta: "1-9", krotko: "1-9 osób", punkty: 3 },
      { id: "os_10_30", etykieta: "10-30", krotko: "10-30 osób", punkty: 15 },
      { id: "os_31_100", etykieta: "31-100", krotko: "31-100 osób", punkty: 15 },
      { id: "os_101_250", etykieta: "101-250", krotko: "101-250 osób", punkty: 10 },
      { id: "os_250_plus", etykieta: "Ponad 250", krotko: "ponad 250 osób", punkty: 5 },
    ],
  },
  {
    id: "etap",
    typ: "single",
    // Klient widzi same odpowiedzi; droga A/B/C i proces decyzji są tylko w logice i w CRM (R1, pytanie 4).
    tekst: "Co musi się stać, żebyś powiedział „robimy”?",
    podpowiedz: "Zaznacz to, co najbliżej prawdy. Nie ma złej odpowiedzi.",
    odpowiedzi: [
      {
        id: "rozmowa_i_zakres",
        etykieta: "Wystarczy mi rozmowa i zakres na piśmie, decyduję sam albo ze wspólnikiem",
        krotko: "wystarczy rozmowa i zakres na piśmie",
        droga: "A",
        punkty: 15,
      },
      {
        id: "najpierw_zobaczyc",
        etykieta: "Chcę najpierw zobaczyć, że to działa na moich danych",
        krotko: "chce zobaczyć na swoich danych",
        droga: "C",
        punkty: 12,
      },
      // Droga C, bo po nieudanej próbie zaczynamy od krótkiego pilota; znacznik w REGULY_ZNACZNIKOW.
      {
        id: "proba_nieudana",
        etykieta: "Próbowaliśmy już z kimś i nie wyszło, tym razem chcę zobaczyć wynik przed większym projektem",
        krotko: "wcześniejsza próba nie wyszła",
        droga: "C",
        punkty: 12,
      },
      {
        id: "nie_wiem_od_czego",
        etykieta: "Nie wiem, od czego zacząć, potrzebuję planu",
        krotko: "nie wie, od czego zacząć",
        droga: "B",
        punkty: 10,
      },
      {
        id: "decyduje_zarzad",
        etykieta: "Decyzję podejmuje zarząd albo dział zakupów",
        krotko: "decyduje zarząd lub zakupy",
        droga: "A",
        punkty: 3,
      },
      { id: "porownuje_oferty", etykieta: "Porównuję kilka ofert", krotko: "porównuje oferty", droga: "A", punkty: 2 },
    ],
  },
  {
    id: "budzet",
    typ: "single",
    tekst: "Ile planujesz wydać na pierwszy system?",
    // Dosłowne zdanie zatwierdzone przez Bartka 08.12 (jedyna kotwica ceny w formularzu).
    podpowiedz: "Pierwszy system zwykle kosztuje od kilkunastu tys. zł netto. Jeśli nie wiesz, zaznacz ostatnią odpowiedź.",
    odpowiedzi: [
      { id: "do_7k", etykieta: "Do 7 tys. zł netto", krotko: "do 7 tys. zł", punkty: 0 },
      { id: "7_15k", etykieta: "7-15 tys. zł netto", krotko: "7-15 tys. zł", punkty: 8 },
      { id: "15_30k", etykieta: "15-30 tys. zł netto", krotko: "15-30 tys. zł", punkty: 20 },
      { id: "30_60k", etykieta: "30-60 tys. zł netto", krotko: "30-60 tys. zł", punkty: 20 },
      { id: "ponad_60k", etykieta: "Ponad 60 tys. zł netto", krotko: "ponad 60 tys. zł", punkty: 20 },
      { id: "nie_wiem", etykieta: "Jeszcze nie wiem", krotko: "budżet nieznany", punkty: 6 },
    ],
  },
  {
    id: "termin",
    typ: "single",
    tekst: "Kiedy chcesz zacząć?",
    odpowiedzi: [
      { id: "w_tym_miesiacu", etykieta: "W tym miesiącu", krotko: "start w tym miesiącu", punkty: 15 },
      { id: "3_miesiace", etykieta: "W ciągu 3 miesięcy", krotko: "start w 3 mies.", punkty: 12 },
      { id: "pol_roku", etykieta: "W ciągu pół roku", krotko: "start w pół roku", punkty: 5 },
      { id: "rozgladam_sie", etykieta: "Na razie się rozglądam", krotko: "na razie się rozgląda", punkty: 0 },
    ],
  },
  {
    id: "opis",
    typ: "tekst",
    tekst: "Opisz w 1-2 zdaniach, jak dziś wygląda ta ręczna praca.",
    podpowiedz: "Pisz po swojemu, liczby i nazwy programów bardzo pomagają.",
    opis: { min: 30, maks: 600, przyklad: PRZYKLAD_OPISU, etykieta: "Jak to dziś wygląda" },
    odpowiedzi: [{ id: ID_OPISU, etykieta: "Opis słowami klienta" }],
  },
];

/** Pytanie wyznaczające drogę (odpowiedzi mają pole `droga`). */
export const PYTANIE_DROGA = "etap";

/**
 * Wstępne zaznaczenie w pytaniu o decyzję (TEKSTY v3 sekcja 5): przyciski strony prowadzą na `/?droga=X#formularz`.
 * Id odpowiedzi trzymamy tu, bo to jedyne miejsce, które zna treść pytań.
 */
export const ODPOWIEDZ_DLA_DROGI: Readonly<Record<DrogaWejscia, string>> = {
  A: "rozmowa_i_zakres",
  B: "nie_wiem_od_czego",
  C: "najpierw_zobaczyc",
};

/** Id odpowiedzi pytania o decyzję dla wartości parametru `droga`; nieznana wartość = null (brak zaznaczenia). */
export function odpowiedzDlaDrogi(wartosc: string | null): string | null {
  if (wartosc === "A" || wartosc === "B" || wartosc === "C") {
    return ODPOWIEDZ_DLA_DROGI[wartosc];
  }
  return null;
}

/**
 * Dymek i przycisk ekranu danych dla trasy `duza_firma` (GHOST 08.12): ta droga nie dostaje kalendarza, więc ekran nie
 * może zapowiadać terminu. Reszta ekranu (pola, zgoda, klauzula) jest wspólna z `KONTAKT`.
 */
export const KONTAKT_DUZA_FIRMA = {
  podpowiedz: "Zostaw dane, a Bartek odpisze Ci sam, mailem.",
  przycisk: "Wyślij do Bartka",
} as const;

export const KONTAKT = {
  podpowiedz: "Podaj dane kontaktowe, potem wybierzesz termin rozmowy.",
  podpowiedzBlad: "Popraw zaznaczone pola.",
  naglowek: "Dane kontaktowe",
  przycisk: "Wybierz termin",
  pola: {
    imie: "Imię i nazwisko",
    firma: "Nazwa firmy",
    strona: "Adres strony firmy",
    email: "E-mail służbowy",
    telefon: "Telefon (opcjonalnie)",
  },
  // Treści zgód i klauzul: materialy/cto/strona-2026-11-11/prawne/treść-zgód.md § 1-3.
  zgoda:
    "Zgadzam się na kontakt e-mailowy i telefoniczny od LessManual w sprawie mojego zgłoszenia, w tym na przesłanie zakresu i wyceny.",
  zgodaLink: "Polityka prywatności",
  klauzula:
    "Administratorem danych jest Bartłomiej Chudzik, LessManual, ul. Długa 33, Cendrowice, 05-530 Góra Kalwaria. Dane z formularza wykorzystamy, żeby odpowiedzieć na zgłoszenie, dobrać rodzaj rozmowy i ją umówić (art. 6 ust. 1 lit. b i f RODO). Rodzaj rozmowy dobierają automatycznie Twoje odpowiedzi, a każde zgłoszenie czyta człowiek. Pierwszą odpowiedź mailem przygotowuje nasz agent AI w usłudze Amazon Bedrock w UE; nie decyduje on o współpracy. Przed rozmową zgłoszenie analizują też nasze narzędzia AI oparte na modelu Claude (Anthropic). Dane przekazujemy naszym dostawcom, w tym Vercel, Supabase, Resend, Google, Amazon Web Services, Cal.com i Anthropic, także w USA. Masz prawo do dostępu, poprawienia i usunięcia danych, sprzeciwu oraz skargi do Prezesa UODO. Więcej w",
} as const;

/** Wersja treści zgód zapisywana w CRM przy każdej zgodzie (treść-zgód.md, początek). */
// 12.12.2026: klauzule opisują agenta pierwszej odpowiedzi na AWS, więc CRM zapisuje nową wersję tekstu.
export const WERSJA_ZGOD = "2026-12-12";

/** Opcjonalna zgoda marketingowa: niezaznaczona, nie blokuje wysłania (treść-zgód.md, zasada 2). */
export const ZGODA_MARKETING =
  "Chcę dostawać e-mailem informacje o nowych systemach i przykładach wdrożeń LessManual. Mogę zrezygnować w każdej chwili.";

export type RodzajZgody = "kontakt_zgloszenie" | "przyklady_jednorazowo" | "marketing_email";

export type EkranDrogi = {
  podpowiedz: string;
  tytul: string;
  tekst: string;
};

export const KALENDARZ_BAZA = "https://cal.com/bart%C5%82omiej-chudzik-2en6pt";

/**
 * Jedyne miejsce ze slugami typów spotkań Cal.com (6 typów, wszystkie dają 200, stan 11.11).
 * Zgłoszenia ze znacznikiem `priorytet` (ZDECYDOWANY, „W tym miesiącu” i budżet od 15 tys. zł) dostają ukryty
 * typ priorytetowy: termin od 1 dnia, okno 3 dni robocze.
 */
export const SLUGI_KALENDARZA = {
  rozmowa45: "45min",
  priorytet45: "45min-priorytet",
  mapaAi30: "mapa-ai-30min",
  mapaAi30Priorytet: "mapa-ai-30min-priorytet",
  pilot30: "pilot-30min",
  pilot30Priorytet: "pilot-30min-priorytet",
} as const;

/** Czysta reguła wyboru typu spotkania: droga plus znaczniki z `zdecyduj`. */
export function slugKalendarza(trasa: TrasaZKalendarzem, znaczniki: readonly Znacznik[]): string {
  switch (trasa) {
    case "A":
      return znaczniki.includes("priorytet") ? SLUGI_KALENDARZA.priorytet45 : SLUGI_KALENDARZA.rozmowa45;
    // WCZEŚNIE nie dostaje priorytetu (znacznik tylko przy poziomie ZDECYDOWANY), więc zawsze zwykła Mapa 30 min.
    case "B":
    case "wczesnie":
      return znaczniki.includes("priorytet") ? SLUGI_KALENDARZA.mapaAi30Priorytet : SLUGI_KALENDARZA.mapaAi30;
    case "C":
      return znaczniki.includes("priorytet") ? SLUGI_KALENDARZA.pilot30Priorytet : SLUGI_KALENDARZA.pilot30;
  }
}

const PRZYGOTUJ_DOKUMENTY = "Na rozmowę przygotuj 2-3 przykładowe dokumenty albo zrzuty z procesu, który opisałeś.";

/** Jedno zdanie o Mapie: ekran drogi i zdanie nad pierwszym pytaniem po wejściu z „Zacznij od Mapy AI” (`?droga=B`). */
export const OPIS_MAPY = "Mapa AI firmy to pełny obraz Twojej firmy i plan systemów na kwartał i rok.";

const EKRAN_MAPA: EkranDrogi = {
  podpowiedz: "Wybierz termin rozmowy o Mapie AI firmy, potrwa 30 minut.",
  tytul: "Rozmowa o Mapie AI firmy, 30 minut",
  tekst:
    `${OPIS_MAPY} Cenę podajemy na piśmie po rozmowie i w całości odliczamy ją od pierwszego wdrożenia.`,
};

export const DROGI: Readonly<Record<TrasaZKalendarzem, EkranDrogi>> = {
  A: {
    podpowiedz: "Wybierz termin rozmowy z Bartkiem, potrwa 45 minut.",
    tytul: "Rozmowa z Bartkiem, 45 minut",
    tekst: `Na rozmowie przejdziemy przez to, co boli najbardziej. Potem dostaniesz spisany zakres: etapy z ceną i efekt, który ma dawać system. ${PRZYGOTUJ_DOKUMENTY}`,
  },
  B: { ...EKRAN_MAPA, tekst: `${EKRAN_MAPA.tekst} ${PRZYGOTUJ_DOKUMENTY}` },
  C: {
    podpowiedz: "Wybierz termin rozmowy o pilocie, potrwa 30 minut.",
    tytul: "Rozmowa o pilocie, 30 minut",
    tekst: `W szybkim pilocie przez dwa tygodnie budujemy jeden proces na próbce Twoich danych i uruchamiamy go na naszej infrastrukturze. Szczegóły i koszt omówimy na rozmowie. ${PRZYGOTUJ_DOKUMENTY}`,
  },
  // Po wyborze „Umów 30 minut o Mapie” na ekranie WCZEŚNIE: ta sama rozmowa co droga B, bez prośby o dokumenty.
  wczesnie: EKRAN_MAPA,
};

/** Droga C po odpowiedzi „Próbowaliśmy już z kimś i nie wyszło”: ten sam kalendarz pilota, inny dymek i tekst. */
export const EKRAN_PROBA_NIEUDANA: EkranDrogi = {
  podpowiedz: "Wybierz termin rozmowy o pilocie, potrwa 30 minut.",
  tytul: DROGI.C.tytul,
  tekst:
    "Na rozmowie zaczniemy od tego, co poprzednio nie zadziałało. W szybkim pilocie przez dwa tygodnie budujemy jeden proces na próbce Twoich danych, więc wynik zobaczysz przed decyzją o większym projekcie.",
};

/** Ekran wyniku: jedyne miejsce, które wybiera między ekranem drogi a ekranem nieudanej próby. */
export function ekranWynikuDrogi(trasa: TrasaZKalendarzem, znaczniki: readonly Znacznik[]): EkranDrogi {
  return trasa === "C" && znaczniki.includes("wczesniejsza_proba_nieudana") ? EKRAN_PROBA_NIEUDANA : DROGI[trasa];
}

/** Ekran WCZEŚNIE (R1): dwa przyciski, Mapa AI firmy 30 minut albo przykłady mailem. Bez kwoty (decyzja Bartka 08.12). */
export const EKRAN_WCZESNIE = {
  podpowiedz: "Proponuję zacząć od planu, a system wybrać potem.",
  naglowek: "Zacznij od Mapy AI firmy",
  tekst:
    "Mapa AI firmy to plan systemów na kwartał i rok, ułożony w kolejności wdrażania, z efektem i ceną każdego etapu. Cenę Mapy dostajesz na piśmie po rozmowie i odliczamy ją w całości od pierwszego wdrożenia.",
  przyciskMapa: "Umów 30 minut o Mapie",
  przyciskPrzyklady: "Najpierw wyślij mi przykłady",
  // Lejek wariant B (decyzja Bartka 18.12): kto „się rozgląda”, dostaje wartość bez rozmowy. Bez słowa „ocena” na ekranie
  // Mapy, a „bez opłat” pokazuje różnicę wobec płatnej Mapy dokładnie tam, gdzie klient porównuje (GHOST 18.12).
  linkOceny: { tekst: "Albo najpierw sprawdź jedną pracę, bez opłat. Wynik zobaczysz od razu.", href: adresOceny("formularz-wczesnie") },
} as const;

/**
 * Czy agent pierwszej odpowiedzi przyjął zgłoszenie (pole `autoodpowiedz` w odpowiedzi /api/formularz). Obietnica maila
 * „w kilka minut” pojawia się tylko przy „przyjeta”; w pozostałych przypadkach (droga zapasowa, ochrona przed botami
 * nie potwierdziła człowieka, limit 1 maila na adres na dobę albo dobowy, awaria agenta, brak pola) obowiązuje
 * brzmienie sprzed 12.12, które niczego nie obiecuje (E3, poprawka z przeglądu przed startem).
 */
export type StanAutoodpowiedziKlienta = "przyjeta" | "brak";

/** E-mail i zgoda jednorazowa po wyborze „Najpierw wyślij mi przykłady” na ekranie WCZEŚNIE. */
export const PRZYKLADY_WCZESNIE = {
  podpowiedz: "Dobrze, wyślemy Ci przykłady.",
  naglowek: "Przykłady na maila",
  tekst: "Zostaw maila, a wyślemy Ci przykłady naszych systemów.",
  potwierdzeniePodpowiedz: {
    przyjeta: "Dzięki. Przykłady przyjdą na podany adres w kilka minut.",
    brak: "Dzięki. Przykłady wyślemy na podany adres.",
  },
} as const;

/** Ekran DUŻA FIRMA (R1): dane kontaktowe bez kalendarza, odpowiedź Bartka mailem w 1 dzień roboczy. */
export const EKRAN_DUZA_FIRMA = {
  podpowiedz: "Gotowe, Twoje odpowiedzi są już u Bartka.",
  naglowek: "Bartek odpisze Ci osobiście",
  tekst: {
    przyjeta: "Za kilka minut dostaniesz mail z kontakt@lessmanual.ai, a Bartek odpisze Ci osobiście w ciągu 1 dnia roboczego.",
    brak: "Przeczyta Twoje odpowiedzi i odpisze w ciągu 1 dnia roboczego. Mail przyjdzie z adresu kontakt@lessmanual.ai.",
  },
} as const;

export const NIE_TERAZ = {
  podpowiedz: "Dzięki za szczere odpowiedzi.",
  // Nagłówek widać też po wysłaniu maila (odsiew_gotowe), więc mówi, co osoba dostaje, zamiast zamykać stronę.
  naglowek: "Na razie przykłady zamiast rozmowy",
  // Decyzja CEO 09.12 (GHOST-FORMULARZ-EKRANY.md): powodem jest limit rozmów Bartka, prawdziwy dla każdego profilu SZUM.
  // Zdanie o budżecie wypadło, bo odsiew łapie też osoby z dużym budżetem, które tylko zbierają oferty. Bez kwoty (08.12).
  tekst:
    "Bartek ma tylko kilka rozmów w tygodniu, więc na podstawie Twoich odpowiedzi nie umówimy teraz spotkania. Zostaw maila, a wyślemy Ci przykłady naszych systemów. Gdy u Ciebie coś się zmieni, wypełnij formularz jeszcze raz.",
  poleEmail: "E-mail",
  zgoda: "Proszę o jednorazowe wysłanie przykładów systemów LessManual na ten adres e-mail.",
  pomylka: "Uważasz, że to pomyłka? Napisz na kontakt@lessmanual.ai, Bartek przeczyta Twoje odpowiedzi.",
  klauzula:
    "Administratorem danych jest Bartłomiej Chudzik, LessManual, ul. Długa 33, Cendrowice, 05-530 Góra Kalwaria. Adres e-mail i Twoje odpowiedzi wykorzystamy, żeby raz wysłać przykłady (art. 6 ust. 1 lit. b RODO). Przechowujemy je najdłużej 12 miesięcy. Wiadomość z przykładami przygotowuje nasz agent AI w usłudze Amazon Bedrock w UE. Masz prawo do dostępu, poprawienia i usunięcia danych, sprzeciwu oraz skargi do Prezesa UODO. Więcej w",
  przycisk: "Wyślij mi przykłady",
  potwierdzeniePodpowiedz: {
    przyjeta: "Dzięki. Przykłady przyjdą na podany adres w kilka minut.",
    brak: "Dzięki. Przykłady wyślemy na podany adres.",
  },
} as const;

/** Podpowiedź po wysłaniu formularza (TEKSTY v3, sekcja 13). Zdanie o mailu w kilka minut: agent pierwszej odpowiedzi (E3, 12.12), tylko przy „przyjeta”. */
export const PO_WYSLANIU = {
  przyjeta:
    "Bartek dostał Twoje odpowiedzi i przeczyta je przed rozmową. Za kilka minut przyjdzie też mail z kontakt@lessmanual.ai.",
  brak: "Bartek dostał Twoje odpowiedzi i przeczyta je przed rozmową.",
} as const;

export const KOMUNIKATY = {
  brakOdpowiedziSingle: "Wybierz jedną odpowiedź.",
  brakOdpowiedziMulti: "Zaznacz przynajmniej jedną odpowiedź.",
  brakPola: "Dopisz, co masz na myśli.",
  opisZaKrotki: "Napisz co najmniej 30 znaków, żebyśmy wiedzieli, o co chodzi.",
  opisZaDlugi: "Skróć opis do 600 znaków.",
  wysylanie: "Wysyłam…",
  // TEKSTY v3, sekcja 13: jedna kwestia błędu dla każdej przyczyny (serwer, sieć, limit).
  bladWysylki: "Nie udało się wysłać odpowiedzi. Spróbuj jeszcze raz albo napisz na kontakt@lessmanual.ai.",
  brakZgodyKontakt: "Zaznacz zgodę, żeby przejść dalej.",
  brakZgodyOdsiew: "Zaznacz zgodę, żeby wysłać przykłady.",
  bladEmaila: "Wpisz pełny adres, np. jan@firma.pl.",
  kalendarzLink: "Otwórz kalendarz w nowej karcie",
  kalendarzTytul: "Kalendarz rezerwacji rozmowy z Bartkiem",
} as const;

/** Ekran przed załadowaniem ramki Cal.com (treść-zgód.md § 3). */
export const KALENDARZ_ZGODA = {
  informacja:
    "Kalendarz wyświetla firma Cal.com, Inc. z USA. Po kliknięciu przekażemy jej Twoje imię, e-mail i nazwę firmy, żeby nie trzeba było ich wpisywać drugi raz. Cal.com zapisze też własne cookies, w tym statystyki Google Analytics.",
  przycisk: "Pokaż kalendarz",
  bezKalendarza: "Wolisz bez kalendarza? Napisz na kontakt@lessmanual.ai i podaj dwa, trzy dogodne terminy.",
} as const;

// ---------------------------------------------------------------------------
// Punktacja i reguły (R1, sekcja 3). Prawdziwych zgłoszeń jeszcze nie ma, więc progi to HIPOTEZA do kalibracji.
// ---------------------------------------------------------------------------

/** Od tylu punktów zgłoszenie jest ZDECYDOWANE (R1: 65; przy pełnym tygodniu rozmów Bartek może podnieść do 75). */
export const PROG_ZDECYDOWANY = 65;
/** Od tylu punktów do progu ZDECYDOWANY zgłoszenie jest WCZEŚNIE; poniżej to SZUM. */
export const PROG_WCZESNIE = 35;
/** Opis od tej długości (znaki po przycięciu) dostaje punkty za konkret. */
export const DLUGOSC_KONKRETNEGO_OPISU = 80;

const PUNKTY_OPISU = { dlugosc: 4, liczba: 3, program: 3 } as const;

// Nazwy programów i dokumentów, po których rozpoznajemy konkret w opisie (R1: „lista CTO”). To lista startowa
// z persony klienta (Subiekt, enova365, Darsoft) i typowych dokumentów; do rozszerzania po pierwszych zgłoszeniach.
const PROGRAMY_I_DOKUMENTY =
  /(?<![\p{L}])(subiekt|enova|darsoft|comarch|optima|symfonia|excel|outlook|sharepoint|faktur\p{L}*|zam[oó]wien\p{L}*|oferty|ofert\p{L}*|wz|pz|cmr|sap|erp)(?![\p{L}])/iu;

/** Odpowiedź na pytanie `pytanie` jest jedną z `odpowiedzi`. */
export type Warunek = {
  pytanie: string;
  odpowiedzi: readonly string[];
};

/** Reguła spełniona, gdy spełnione są wszystkie warunki (AND). Zbiór reguł działa jako OR. */
export type Regula = {
  /** Nazwa reguły zapisywana w CRM (`ocena.reguly`), żeby Bartek widział, co zadziałało. */
  nazwa: string;
  warunki: readonly Warunek[];
  /** Tylko dla znaczników: reguła działa wyłącznie na tych drogach. Brak = każda droga. */
  drogi?: readonly Trasa[];
};

const BUDZET_DO_15K = ["do_7k", "7_15k"] as const;
const BUDZET_OD_15K = ["15_30k", "30_60k", "ponad_60k"] as const;

/** Odsiew twardy (R1, reguły, punkt 1): każda z reguł osobno odsyła na ekran SZUM, bez liczenia punktów. */
export const REGULY_ODSIEWU: readonly Regula[] = [
  {
    nazwa: "odsiew:1-9_osob_i_budzet_do_15k",
    warunki: [
      { pytanie: "wielkosc", odpowiedzi: ["os_1_9"] },
      { pytanie: "budzet", odpowiedzi: BUDZET_DO_15K },
    ],
  },
  {
    nazwa: "odsiew:budzet_do_7k_i_brak_pilnosci_lub_decyzji",
    warunki: [
      { pytanie: "budzet", odpowiedzi: ["do_7k"] },
      { pytanie: "termin", odpowiedzi: ["rozgladam_sie"] },
    ],
  },
  {
    nazwa: "odsiew:budzet_do_7k_i_rola_bez_decyzji",
    warunki: [
      { pytanie: "budzet", odpowiedzi: ["do_7k"] },
      { pytanie: "rola", odpowiedzi: ["zbieram_oferty", "inna"] },
    ],
  },
  {
    nazwa: "odsiew:zbieram_oferty_i_porownuje_oferty",
    warunki: [
      { pytanie: "rola", odpowiedzi: ["zbieram_oferty"] },
      { pytanie: "etap", odpowiedzi: ["porownuje_oferty"] },
    ],
  },
];

/** Duża firma (R1, reguły, punkt 2): bez kalendarza, odpowiedź Bartka mailem w 1 dzień roboczy. Wystarczy jedna reguła. */
export const REGULY_DUZEJ_FIRMY: readonly Regula[] = [
  { nazwa: "duza_firma:ponad_250_osob", warunki: [{ pytanie: "wielkosc", odpowiedzi: ["os_250_plus"] }] },
  { nazwa: "duza_firma:zbieram_oferty", warunki: [{ pytanie: "rola", odpowiedzi: ["zbieram_oferty"] }] },
  { nazwa: "duza_firma:decyduje_zarzad", warunki: [{ pytanie: "etap", odpowiedzi: ["decyduje_zarzad"] }] },
];

/** Sufit WCZEŚNIE (R1, reguły, punkt 4): nawet przy 65 punktach i więcej zgłoszenie nie jest ZDECYDOWANE. */
export const REGULY_SUFITU: readonly Regula[] = [
  { nazwa: "sufit:rola_dyrektor_lub_inna", warunki: [{ pytanie: "rola", odpowiedzi: ["dyrektor", "inna"] }] },
  { nazwa: "sufit:budzet_do_7k", warunki: [{ pytanie: "budzet", odpowiedzi: ["do_7k"] }] },
  {
    nazwa: "sufit:budzet_nieznany_i_termin_odlegly",
    warunki: [
      { pytanie: "budzet", odpowiedzi: ["nie_wiem"] },
      { pytanie: "termin", odpowiedzi: ["pol_roku", "rozgladam_sie"] },
    ],
  },
];

/** Znaczniki dla Bartka (kolejność w kalendarzu i historia). */
export const REGULY_ZNACZNIKOW: readonly { znacznik: Znacznik; reguly: readonly Regula[] }[] = [
  {
    // Bez ograniczenia drogi: duża firma po nieudanej próbie zostaje dużą firmą, ale Bartek ma znać historię.
    znacznik: "wczesniejsza_proba_nieudana",
    reguly: [{ nazwa: "znacznik:proba_nieudana", warunki: [{ pytanie: "etap", odpowiedzi: ["proba_nieudana"] }] }],
  },
  {
    // R1, punkt 6: priorytet tylko przy poziomie ZDECYDOWANY (drogi A, B, C), start w tym miesiącu i budżet od 15 tys. zł.
    znacznik: "priorytet",
    reguly: [
      {
        nazwa: "znacznik:priorytet",
        drogi: ["A", "B", "C"],
        warunki: [
          { pytanie: "termin", odpowiedzi: ["w_tym_miesiacu"] },
          { pytanie: "budzet", odpowiedzi: BUDZET_OD_15K },
        ],
      },
    ],
  },
];

/**
 * Osoba decyzyjna: właściciel albo wspólnik. Pytanie o sposób decyzji (R1, pytanie 4) daje punkty i drogę,
 * ale o decydencie mówi sama rola.
 */
export const REGULA_DECYDENTA: Regula = {
  nazwa: "decydent:rola",
  warunki: [{ pytanie: "rola", odpowiedzi: ["wlasciciel", "wspolnik"] }],
};

// ---------------------------------------------------------------------------
// Czysta funkcja decyzji
// ---------------------------------------------------------------------------

export type OdpowiedziWybrane = Readonly<
  Record<string, { readonly ids: readonly string[]; readonly teksty?: Readonly<Record<string, string>> }>
>;

/** Wynik oceny z R1. `punkty` i `skladowe` są null, gdy zadziałała reguła twarda (odsiew, duża firma): wtedy nie liczymy. */
export type Ocena = {
  poziom: Poziom;
  punkty: number | null;
  /** Punkty per pytanie (id pytania), do karty leada i `crm_deals.metadata.ocena.skladowe`. */
  skladowe: Readonly<Record<string, number>> | null;
  /** Nazwy reguł, które zadziałały (reguła twarda albo sufit); pusta lista przy czystym wyniku z punktów. */
  reguly: readonly string[];
  wersjaProgow: string;
};

export type Decyzja = {
  trasa: Trasa;
  znaczniki: readonly Znacznik[];
  decydent: boolean;
  ocena: Ocena;
};

function spelniaRegule(odpowiedzi: OdpowiedziWybrane, regula: Regula): boolean {
  return regula.warunki.every((warunek) => {
    const wybrane = odpowiedzi[warunek.pytanie]?.ids ?? [];
    return wybrane.some((id) => warunek.odpowiedzi.includes(id));
  });
}

function punktyOdpowiedzi(pytanieId: string, odpowiedzi: OdpowiedziWybrane): number {
  const pytanie = PYTANIA.find((kandydat) => kandydat.id === pytanieId);
  const wybrana = odpowiedzi[pytanieId]?.ids[0];
  return pytanie?.odpowiedzi.find((odpowiedz) => odpowiedz.id === wybrana)?.punkty ?? 0;
}

/** Ból: 1-3 zaznaczenia 5 pkt, 4-5 zaznaczeń 2 pkt, 6 i więcej 0 pkt (szeroka lista bez konkretu to słaby sygnał). */
function punktyZaBol(odpowiedzi: OdpowiedziWybrane): number {
  const liczba = odpowiedzi.bol?.ids.length ?? 0;
  if (liczba === 0) return 0;
  if (liczba <= 3) return 5;
  return liczba <= 5 ? 2 : 0;
}

/** Opis: od 80 znaków 4 pkt, liczba w opisie (godziny, osoby, sztuki) 3 pkt, nazwa programu albo dokumentu 3 pkt. */
export function punktyZaOpis(opis: string): number {
  const tekst = opis.trim();
  return (
    (tekst.length >= DLUGOSC_KONKRETNEGO_OPISU ? PUNKTY_OPISU.dlugosc : 0) +
    (/\d/.test(tekst) ? PUNKTY_OPISU.liczba : 0) +
    (PROGRAMY_I_DOKUMENTY.test(tekst) ? PUNKTY_OPISU.program : 0)
  );
}

function wyliczSkladowe(odpowiedzi: OdpowiedziWybrane): Readonly<Record<string, number>> {
  return {
    bol: punktyZaBol(odpowiedzi),
    rola: punktyOdpowiedzi("rola", odpowiedzi),
    wielkosc: punktyOdpowiedzi("wielkosc", odpowiedzi),
    etap: punktyOdpowiedzi("etap", odpowiedzi),
    budzet: punktyOdpowiedzi("budzet", odpowiedzi),
    termin: punktyOdpowiedzi("termin", odpowiedzi),
    opis: punktyZaOpis(odpowiedzi.opis?.teksty?.[ID_OPISU] ?? ""),
  };
}

function nazwyReguly(odpowiedzi: OdpowiedziWybrane, reguly: readonly Regula[]): readonly string[] {
  return reguly.filter((regula) => spelniaRegule(odpowiedzi, regula)).map((regula) => regula.nazwa);
}

/** Ocena z R1: najpierw reguły twarde (odsiew, duża firma), potem punkty z progami i sufit WCZEŚNIE. */
export function ocen(odpowiedzi: OdpowiedziWybrane): Ocena {
  const odsiew = nazwyReguly(odpowiedzi, REGULY_ODSIEWU);
  if (odsiew.length > 0) {
    return { poziom: "szum", punkty: null, skladowe: null, reguly: odsiew, wersjaProgow: WERSJA_PROGOW };
  }
  const duza = nazwyReguly(odpowiedzi, REGULY_DUZEJ_FIRMY);
  if (duza.length > 0) {
    return { poziom: "duza_firma", punkty: null, skladowe: null, reguly: duza, wersjaProgow: WERSJA_PROGOW };
  }
  const skladowe = wyliczSkladowe(odpowiedzi);
  const punkty = Object.values(skladowe).reduce((suma, wartosc) => suma + wartosc, 0);
  const sufit = nazwyReguly(odpowiedzi, REGULY_SUFITU);
  const poziom: Poziom =
    punkty >= PROG_ZDECYDOWANY && sufit.length === 0 ? "zdecydowany" : punkty >= PROG_WCZESNIE ? "wczesnie" : "szum";
  // Reguły sufitu zapisujemy tylko wtedy, gdy faktycznie obniżyły wynik (punkty dawały ZDECYDOWANY).
  const reguly = punkty >= PROG_ZDECYDOWANY ? sufit : [];
  return { poziom, punkty, skladowe, reguly, wersjaProgow: WERSJA_PROGOW };
}

function drogaZPytaniaEtap(odpowiedzi: OdpowiedziWybrane): DrogaWejscia {
  const wybrane = odpowiedzi[PYTANIE_DROGA]?.ids ?? [];
  const pytanie = PYTANIA.find((p) => p.id === PYTANIE_DROGA);
  const odpowiedz = pytanie?.odpowiedzi.find((o) => wybrane.includes(o.id));
  // Bez odpowiedzi (nie powinno się zdarzyć po walidacji) wybieramy najszerszą drogę A.
  return odpowiedz?.droga ?? "A";
}

/**
 * Kolejność z R1: reguły twarde i punkty (`ocen`), potem droga z odpowiedzi „Co musi się stać”.
 * Budżet 7-15 tys. zł przy drodze A zmienia ją na C (rozmowa o pilocie 30 minut), bo klasa S zaczyna się od 15 500 zł;
 * to zmiana drogi, więc zostawia znacznik `budzet_ponizej_S`.
 */
export function zdecyduj(odpowiedzi: OdpowiedziWybrane): Decyzja {
  const ocena = ocen(odpowiedzi);
  const decydent = spelniaRegule(odpowiedzi, REGULA_DECYDENTA);

  if (ocena.poziom === "szum") {
    return { trasa: "odsiew", znaczniki: [], decydent, ocena };
  }

  const znacznikiOgolne: Znacznik[] = [];
  let trasa: Trasa;
  if (ocena.poziom === "duza_firma") {
    trasa = "duza_firma";
  } else if (ocena.poziom === "wczesnie") {
    trasa = "wczesnie";
  } else {
    const droga = drogaZPytaniaEtap(odpowiedzi);
    const budzet7do15 = spelniaRegule(odpowiedzi, {
      nazwa: "budzet_7_15k",
      warunki: [{ pytanie: "budzet", odpowiedzi: ["7_15k"] }],
    });
    if (droga === "A" && budzet7do15) {
      trasa = "C";
      znacznikiOgolne.push("budzet_ponizej_S");
    } else {
      trasa = droga;
    }
  }

  const znaczniki = [
    ...znacznikiOgolne,
    ...REGULY_ZNACZNIKOW.filter(({ reguly }) =>
      reguly.some((regula) => {
        const drogaPasuje = regula.drogi === undefined || regula.drogi.includes(trasa);
        return drogaPasuje && spelniaRegule(odpowiedzi, regula);
      }),
    ).map(({ znacznik }) => znacznik),
  ];

  return { trasa, znaczniki, decydent, ocena };
}

export function znajdzPytanie(id: string): PytanieKonfig | undefined {
  return PYTANIA.find((pytanie) => pytanie.id === id);
}
