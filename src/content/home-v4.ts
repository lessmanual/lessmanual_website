// Jedyne źródło tekstów strony głównej v4. Teksty 1:1 z docs/superpowers/specs/2026-11-12-strona-v4-teksty.md
// (sekcje 1-11). Komponenty nie mają wpisanego tekstu; zmiana tekstu: najpierw ten plik, potem kod.
// Pilnuje tego home-v4.test.ts (porównuje moduł z plikiem tekstów).
import { PRZYKLADY, type DzialId, type ZakladkaPrzykladu } from "./home-v4-przyklady";
import { FLAGI_TRESCI } from "./flagi-tresci";

export type { DzialId } from "./home-v4-przyklady";

export const DZIALY: readonly DzialId[] = ["telefony", "marketing", "sprzedaz", "zamowienia", "logistyka"];

export type Film = { src: string; poster: string; napisy: string | null };

// Film 16:9 systemu z pliku w public/wideo/systemy/<folder>/ (08.12). Folder ma nazwę z toru filmów, a nie z id działu:
// telefony = recepcja, zamowienia = operacje (dopasowane po tytule karty i treści napisów). Napisy są wypalone w obrazie,
// ścieżka WebVTT jest dla czytników ekranu i wyszukiwarek.
function filmSystemu(folder: "recepcja" | "marketing" | "sprzedaz" | "operacje" | "logistyka"): Film {
  const baza = `/wideo/systemy/${folder}/${folder}`;
  return { src: `${baza}-169.mp4`, poster: `${baza}-169.jpg`, napisy: `${baza}.vtt` };
}

export type Wyroznienie =
  | { rodzaj: "liczba"; tekst: string } // podciąg `efekt`, miedź
  | { rodzaj: "wiersz"; tekst: string; ikona: "sluchawka" }; // Telefony: bez liczby (decyzja Bartka 12.11)

// Zdjęcie profilowe autora opinii (Google albo LinkedIn). Pole jest opcjonalne, bo zdjęcie wstawiamy tylko za zgodą
// albo gdy autor ma je publicznie w profilu; bez zdjęcia karta pokazuje inicjał (uwaga Bartka 01.12).
export type ZdjecieOpinii = { src: string; alt: string };

export type Opinia =
  | { zrodlo: "google"; tekst: string; podpis: string; zdjecie?: ZdjecieOpinii | null }
  | { zrodlo: "referencja"; tekst: string; podpis: string; zdjecie?: ZdjecieOpinii | null }
  | { zrodlo: "linkedin"; oryginal: string; tlumaczenie: string; podpis: string; zdjecie?: ZdjecieOpinii | null };

// Liczba z dowodem pod hero: duża wartość i krótki podpis (uwaga Bartka 01.12: mały szary pasek ginął).
export type LiczbaDowodu = { wartosc: string; podpis: string };

export type KartaFilm = {
  rodzaj: "film";
  tytul: string;
  plakietka: string;
  problem: string;
  rozwiazanie: string;
  efekt: string;
  wyroznienie: Wyroznienie;
  film: Film | null;
};

export type KartaPrzyklad = {
  rodzaj: "przyklad";
  tytul: string;
  opis: string;
  zakladki: readonly [ZakladkaPrzykladu, ZakladkaPrzykladu, ZakladkaPrzykladu];
  plakietkaWspolna: string;
  // Zdanie z liczbą pod przykładem (Sprzedaż, Logistyka); null, gdy dział go nie ma.
  drugiDowod: string | null;
};

export type KartaOpinia = { rodzaj: "opinia"; opinia: Opinia };

// Nagłówek, plakietka i linia zakładki Pomysły są wspólne i leżą w HOME_V4.dzialy.
export type KartaPomysly = { rodzaj: "pomysly"; pomysly: readonly string[] };

export type Karta = KartaFilm | KartaPrzyklad | KartaOpinia | KartaPomysly;

export type Dzial = {
  id: DzialId;
  nazwa: string;
  // Podpis pokoju na rzucie: nazwa działu i system (uwaga Bartka 08.12), np. „Recepcja: agent głosowy”.
  zakladka: string;
  // Treść panelu: karta „film” daje film i trzy obrazki u góry, reszta po jednej zakładce. System bez własnej opinii
  // (Telefony przy wyłączonej referencji) nie ma zakładki Opinia, bez pustego miejsca.
  karty:
    | readonly [KartaFilm, KartaPrzyklad, KartaOpinia, KartaPomysly]
    | readonly [KartaFilm, KartaPrzyklad, KartaPomysly];
};

export type KrokWspolpracy = { nr: 1 | 2 | 3; naglowek: string; my: string; ty: string; dopisek: string | null };

// Klawisz w hero od razu przewija do panelu systemu (uwaga Bartka 30.11: jeden klik), więc dymek tylko potwierdza wybór.
export function bzykPoWyborze(nazwaDzialu: string): string {
  return `Wybrane: ${nazwaDzialu}. Niżej pokazuję system, który się tym zajmuje.`;
}


export function inicjal(podpis: string): string {
  return podpis.trim().charAt(0).toLocaleUpperCase("pl-PL");
}

const NAZWY = {
  // Nazwy z szkicu S4 (uwaga Bartka 30.11); klucze techniczne `telefony` i `zamowienia` zostają.
  telefony: "Recepcja i telefony",
  marketing: "Marketing",
  sprzedaz: "Sprzedaż",
  zamowienia: "Operacje i zamówienia",
  logistyka: "Logistyka i dokumenty",
} as const;

const NAV = {
  pozycje: [
    // uwaga Bartka 08.12: Systemy zamiast Działów (nikt nie rozumie „działów”). Stara kotwica #dzialy dalej działa (alias).
    { label: "Systemy", href: "/#systemy" },
    // R2-SEO P0-1: indeks podstron systemów w nagłówku (z niego idą linki do czterech opisów).
    { label: "Wszystkie systemy", href: "/systemy" },
    { label: "Współpraca", href: "/#wspolpraca" },
    { label: "Opinie", href: "/#opinie" },
    { label: "Pytania", href: "/#pytania" },
    { label: "Blog", href: "/blog" },
  ],
  przycisk: "Umów rozmowę",
} as const satisfies { pozycje: readonly { label: string; href: string }[]; przycisk: string };

const HERO = {
  nadtytul: "Dla właścicieli firm, którzy wszystkiego pilnują sami",
  h1: "Mniej ręcznej pracy, więcej kontroli nad firmą.",
  // Fragment H1 w kolorze miedzi, jak w szkicu S4. Musi być podciągiem `h1` (pilnuje home-v4.test.ts).
  h1Akcent: "więcej kontroli",
  podtytul:
    "Budujemy systemy AI pod programy i sposób pracy Twojej firmy, a po wdrożeniu sami ich pilnujemy. Jeśli system nie daje efektu zapisanego przed startem, poprawiamy go na nasz koszt.",
  pytanieBzyka: "Gdzie u Ciebie ucieka najwięcej czasu?",
  klawisze: [NAZWY.telefony, NAZWY.marketing, NAZWY.sprzedaz, NAZWY.zamowienia, NAZWY.logistyka],
  bzykPrzedWyborem: "Kliknij temat, a od razu pokażę system, który się tym zajmuje.",
  przyciskGlowny: "Umów rozmowę z Bartkiem",
  liniaPodPrzyciskiem: "Rozmowa bez opłat. Po niej dostajesz na piśmie pierwszy krok z ceną.",
  cytat: {
    tekst: "To, co wcześniej zajmowało nam długie godziny, teraz trwa dosłownie chwilę.",
    // `podpis` to pełna linia z deka (pilnuje jej home-v4.test.ts); komponent renderuje z pól niżej.
    podpis: "Marcin Pietrasik · opinia w Google · ★★★★★",
    autor: "Marcin Pietrasik",
    zrodlo: "opinia w Google",
    ocena: 5,
    etykietaOceny: "Ocena 5 z 5",
  },
  paskLiczb: "24+ firm · 31 wdrożeń · 5,0 w Google (4 opinie)",
  // Te same liczby co w pasku, rozbite na trzy duże wartości (uwaga Bartka 01.12). Pasek zostaje źródłem,
  // a home-v4.test.ts pilnuje, żeby liczby się z nim zgadzały.
  liczby: [
    { wartosc: "24+", podpis: "firm" },
    { wartosc: "31", podpis: "wdrożeń" },
    { wartosc: "5,0", podpis: "w Google (4 opinie)" },
  ],
  // Film hero z lektorem (08.12), do podmiany na nagranie Bartka: ten sam kształt `FilmHero`, inne pliki.
  // Dwa kadry: 16:9 od 601 px, 9:16 na telefonie do 600 px. Napisy są wypalone w obrazie; ścieżka WebVTT jest dla
  // czytników ekranu i wyszukiwarek.
  film: {
    szeroki: { src: "/wideo/hero/hero-169.mp4", plakat: "/wideo/hero/hero-169-plakat.jpg" },
    pionowy: { src: "/wideo/hero/hero-916.mp4", plakat: "/wideo/hero/hero-916-plakat.jpg" },
    napisy: "/wideo/hero/hero.vtt",
  },
  plakatFilmu: { src: "/bartek.jpg", alt: "Bartłomiej Chudzik, założyciel LessManual" },
  podpisFilmu: "Kim jesteśmy i jak zaczynamy, 40 s",
  odtworzFilm: "Odtwórz film",
} as const;

export type FilmHero = {
  szeroki: { src: string; plakat: string };
  pionowy: { src: string; plakat: string };
  napisy: string | null;
};

// Jawny typ: bez niego `as const` zawęża pole do literału, a po zmianie na `null` gałąź bez filmu byłaby `never`.
export const FILM_HERO: FilmHero | null = HERO.film;

export const LICZBY_HERO: readonly LiczbaDowodu[] = HERO.liczby;

const PRZEJSCIE = {
  zdanie:
    "Dziś ktoś przepisuje zamówienia i dokumenty, a Ty pilnujesz, czy nic nie umknęło. Tę pracę przejmują nasze systemy.",
} as const;

// Jedna plakietka dla każdego przykładu (uwaga Bartka 08.12), żeby dane wymyślone nie wyglądały na referencję.
const PLAKIETKA_POKAZU = "Pokaz koncepcji, dane wymyślone";

const DZIALY_WSPOLNE = {
  h2: "Systemy, które już pracują u naszych klientów",
  lead: "Każdy z tych systemów zbudowaliśmy pod programy i sposób pracy jednej firmy. Kliknij pokój, żeby zobaczyć, co system robi i jak wygląda w pracy.",
  // Instrukcja w trzech ikonach nad rzutem (uwaga Bartka 08.12: strona zrozumiała po jednym rzucie oka).
  instrukcja: {
    etykieta: "Jak oglądać systemy w trzech krokach",
    kroki: ["Kliknij pokój", "Obejrzyj film", "Zobacz przykład"],
  },
  // Plakietka przy każdym przykładzie i podglądzie ekranu (uwaga Bartka 08.12: wymyślone dane to pokaz koncepcji, nie referencja).
  plakietkaPokazu: PLAKIETKA_POKAZU,
  etykiety: ["Przed", "System", "Efekt"],
  naglowekPomyslow: "Co możemy zbudować u Ciebie",
  plakietkaPomyslow: "Możliwe u Ciebie",
  liniaPomyslow: "System budujemy pod programy, na których pracujesz. Na rozmowie sprawdzamy, od którego zacząć.",
  // Etykiety tylko dla czytników ekranu (przyciski bez tekstu na ekranie); nie ma ich w deku, bo nie są widoczne.
  dostepnosc: {
    // Strzałki rzędu Opinii (OpinieRzad.tsx).
    poprzedniaKarta: "Poprzednia karta",
    nastepnaKarta: "Następna karta",
    // Przycisk filmu; kod dopisuje „: <tytuł systemu>”.
    odtworzFilm: "Odtwórz film",
    // Pokój na rzucie; kod dopisuje „: <nazwa systemu>”.
    otworzPokoj: "Otwórz system",
  },
  // Rzut firmy (szkic S4). Przed kliknięciem jedyny dymek Bzyka w sekcji.
  rzut: {
    bzyk: "Kliknij pokój, a pokażę system, który w nim pracuje.",
  },
  // Panel systemu (uwagi Bartka 01.12 i 08.12): klik w pokój albo w klawisz w hero otwiera w miejscu rzutu jeden panel:
  // u góry film 16:9 i trzy obrazki (Przed, System, Efekt), niżej zakładki Przykład, Opinia, Pomysły.
  // Bzyk przy panelu ma jeden dymek, który zmienia się z zakładką i mówi, co kliknąć dalej.
  panel: {
    zakladki: { przyklad: "Przykład", opinia: "Opinia", pomysly: "Pomysły" },
    // Podpis ramki filmu, dopóki filmu nie ma (bez martwego przycisku play).
    filmWkrotce: "Film wkrótce",
    bzyk: {
      przyklad: "Film i trzy obrazki pokazują system. Niżej klikaj zakładki przykładu i pomysły.",
      opinia: "Tak o naszej pracy pisze klient. W Pomysłach jest to, co możemy zbudować u Ciebie.",
      pomysly: "Coś pasuje do Twojej firmy? Kliknij „Chcę taki system”, zaznaczę ten system w formularzu.",
    },
    innyDzial: "Inny system",
    chceTakiSystem: "Chcę taki system",
    // Link do podstrony opisu systemu (R2-SEO P0-1: podstrony /systemy/* nie miały linków ze strony głównej).
    opisSystemu: "Zobacz opis systemu",
  },
} as const;

// Podstrona opisu systemu dla działu, o ile ma ona tę samą treść co panel (po tytule i opisie). Telefony i Operacje
// nie mają własnej podstrony; Panel firmy (/systemy/panel-firmy) nie pasuje do żadnego pokoju, więc jest w stopce.
export const PODSTRONA_SYSTEMU: Partial<Record<DzialId, string>> = {
  marketing: "/systemy/tresci-sklepu-pod-google",
  sprzedaz: "/systemy/okazje-sprzedazowe-i-przetargi",
  logistyka: "/systemy/odczyt-dokumentow",
};

export type ZakladkaPanelu = keyof typeof DZIALY_WSPOLNE.panel.zakladki;

// Pełny komplet kart Telefonów. Karta 3 to referencja Bartosza. Bez niej (flaga false) dział ma trzy karty:
// opinia CreativeDanceRumia dotyczy innej usługi niż telefony, więc nie zastępuje referencji.
const TELEFONY_KARTY_PELNE = [
    {
      rodzaj: "film",
      tytul: "Agent głosowy w recepcji",
      plakietka: "Zbudowany dla poradni medycznej, oddany we wrześniu 2026",
      problem:
        "Gdy wszyscy są zajęci albo jest po godzinach, klient często wybiera numer kolejnej firmy.",
      rozwiazanie:
        "Agent głosowy odbiera telefon i umawia wizytę od razu w Twoim programie.",
      efekt: "Telefon jest odebrany także po godzinach, a zespół dostaje zapisaną sprawę do załatwienia.",
      wyroznienie: { rodzaj: "wiersz", tekst: "Odbiera, umawia, przekazuje sprawę zespołowi", ikona: "sluchawka" },
      film: filmSystemu("recepcja"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Rozmowa zamienia się w zgłoszenie",
      opis: "Wybierz rozmowę i zobacz, co agent zapisał dla zespołu.",
      zakladki: PRZYKLADY.telefony,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod: null,
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "referencja",
        tekst:
          "Asystentka odbiera telefon, odpowiada na pytania pacjentów i umawia wizyty od razu w Medfile, a prośby o odwołanie lub przełożenie wizyty przekazuje mailem do recepcji. (…) Zawsze jasno mówił, co da się zrobić w obecnym systemie, a co wymaga dodatkowej integracji, i to bardzo ułatwiało nam decyzje.",
        podpis: "Bartosz Łaskawiec, CEO Eighteen Studio · referencja",
      },
    },
    {
      rodzaj: "pomysly",
      pomysly: [
        "oddzwonienie do klienta, który rozłączył się przed odebraniem",
        "zamówienie przyjęte przez telefon prosto do programu sprzedaży",
        "przypomnienie o wizycie dzień wcześniej, SMS-em albo telefonem",
        "rozmowa po angielsku albo niemiecku z klientem z zagranicy",
        "podsumowanie dnia z listą rozmów i spraw do załatwienia",
      ],
    },
] as const;

const TELEFONY = {
  id: "telefony",
  nazwa: NAZWY.telefony,
  zakladka: "Recepcja: agent głosowy",
  karty: FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA
    ? TELEFONY_KARTY_PELNE
    : ([TELEFONY_KARTY_PELNE[0], TELEFONY_KARTY_PELNE[1], TELEFONY_KARTY_PELNE[3]] as const),
} as const satisfies Dzial;

const MARKETING = {
  id: "marketing",
  nazwa: NAZWY.marketing,
  zakladka: "Marketing: treści pod Google",
  karty: [
    {
      rodzaj: "film",
      tytul: "Treści sklepu pod Google",
      plakietka: "Działa w sklepie z oświetleniem LED od grudnia 2025",
      problem:
        "Poradniki ściągają klientów z Google, ale nikt nie ma czasu ich pisać i aktualizować.",
      rozwiazanie:
        "Agent AI pisze poradniki i rankingi na danych Twojego sklepu, a Ty zatwierdzasz plan.",
      efekt: "2 906 kliknięć z Google z artykułów opublikowanych w 2026 roku (raport z 21.09.2026).",
      wyroznienie: { rodzaj: "liczba", tekst: "2 906" },
      film: filmSystemu("marketing"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Plan wpisów do zatwierdzenia",
      opis: "Wybierz źródło tematu i zobacz plan, który dostajesz do akceptacji.",
      zakladki: PRZYKLADY.marketing,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod: null,
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "google",
        tekst:
          "Zleciliśmy im automatyzację procesów na naszych mediach społecznościowych i efekt przerósł oczekiwania. Wszystko zostało świetnie pospinane: publikacje, powiadomienia, przekazywanie zadań i szybkie reakcje na wiadomości działają praktycznie „same\".",
        podpis: "Marcin Pietrasik · Lokalny przewodnik · 141 opinii · opinia w Google",
      },
    },
    {
      rodzaj: "pomysly",
      pomysly: [
        "filmy do mediów społecznościowych z jednego nagrania właściciela",
        "opisy produktów pisane na danych z katalogu albo hurtowni",
        "newsletter z nowościami do zatwierdzenia jednym kliknięciem",
        "odpowiedzi na opinie w Google w tonie Twojej firmy",
        "raport co miesiąc o tym, które wpisy dały ruch i zapytania",
      ],
    },
  ],
} as const satisfies Dzial;

const SPRZEDAZ = {
  id: "sprzedaz",
  nazwa: NAZWY.sprzedaz,
  zakladka: "Sprzedaż: sygnały zakupu",
  karty: [
    {
      rodzaj: "film",
      tytul: "Firmy z sygnałem zakupu",
      plakietka: "Działa codziennie od 12.10.2026",
      problem:
        "O inwestycji albo przetargu handlowcy dowiadują się za późno.",
      rozwiazanie:
        "Bot codziennie sprawdza rejestry i wiadomości o firmach, a handlowiec dostaje kartę z oceną od 1 do 10 i powodem kontaktu.",
      efekt: "131 ze 134 sprawdzonych firm było trafnych, czyli 97,8%. Bot zebrał 403 leady (pomiar z 20.10.2026).",
      wyroznienie: { rodzaj: "liczba", tekst: "97,8%" },
      film: filmSystemu("sprzedaz"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Sygnał zakupu zamienia się w kartę firmy",
      opis: "Wybierz sygnał i zobacz ocenę firmy oraz następny krok.",
      zakladki: PRZYKLADY.sprzedaz,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod:
        "Podobny bot szuka przetargów i sygnałów zakupu dla zakładu recyklingu. W tygodniu 19-26.10.2026 znalazł 62 tematy.",
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "linkedin",
        oryginal:
          "Focus. Precision. Excellent time management, and AI agents' knowledge are what make Bartek an exceptional architect and engineer.",
        tlumaczenie:
          "Skupienie. Precyzja. Doskonałe zarządzanie czasem i wiedza o agentach AI sprawiają, że Bartek jest wyjątkowym architektem i inżynierem.",
        podpis: "Arek Skuza, CEO and boards advisor on AI Powered Growth · rekomendacja na LinkedIn",
      },
    },
    {
      rodzaj: "pomysly",
      pomysly: [
        "szkic oferty z zapytania klienta, liczony z Twojego cennika",
        "przypomnienie o kliencie, który od miesiąca nie zamawiał",
        "notatka ze spotkania wpisana do CRM bez przepisywania",
        "ocena zapytań ze strony z oznaczeniem pilnych",
        "odpowiedź na zapytanie z formularza w kilka minut, także w weekend",
      ],
    },
  ],
} as const satisfies Dzial;

// Karta 3 Operacji to zdanie z opinii Pawła Muchewicza, której 01.12 nie ma na wizytówce Google (POKAZ_OPINIE_PAWLA).
const ZAMOWIENIA_PELNE = {
  id: "zamowienia",
  nazwa: NAZWY.zamowienia,
  zakladka: "Operacje: zamówienia z SMS-a",
  karty: [
    {
      rodzaj: "film",
      tytul: "Zamówienia z SMS-a i maila",
      plakietka: "Uruchomiony 15.10.2026",
      problem:
        "Klienci zamawiają SMS-em i mailem, a ktoś w biurze przepisuje każde zamówienie do programu.",
      rozwiazanie:
        "Bot czyta zamówienie z SMS-a albo maila i składa je z produktów z Twojej kartoteki.",
      efekt: "W naszych testach bot odpowiadał na SMS w 7-36 sekund (15.10.2026).",
      wyroznienie: { rodzaj: "liczba", tekst: "7-36 sekund" },
      film: filmSystemu("operacje"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Wiadomość klienta staje się zamówieniem",
      opis: "Wybierz wiadomość i zobacz zamówienie, które system z niej złożył.",
      zakladki: PRZYKLADY.zamowienia,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod: null,
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "google",
        tekst:
          "Dzięki wdrożeniom LessManual.ai zaoszczędziliśmy mnóstwo czasu, który wcześniej marnowaliśmy na powtarzalne zadania.",
        podpis: "Paweł Muchewicz · 3 opinie · ★★★★★ · opinia w Google",
      },
    },
    {
      rodzaj: "pomysly",
      pomysly: [
        "potwierdzenie zamówienia do klienta z terminem dostawy",
        "sprawdzenie stanu magazynu przed przyjęciem zamówienia",
        "poranne zestawienie tego, co dziś idzie do wysyłki i czego brakuje",
        "odpowiedzi na powtarzalne maile o terminy i faktury",
        "połączenie programów, które dziś się nie łączą, np. sklepu z fakturami",
      ],
    },
  ],
} as const satisfies Dzial;

// Bez opinii Pawła Operacje mają trzy karty, jak Telefony bez referencji: bez pustej karty opinii.
const ZAMOWIENIA = FLAGI_TRESCI.POKAZ_OPINIE_PAWLA
  ? ZAMOWIENIA_PELNE
  : ({
      ...ZAMOWIENIA_PELNE,
      karty: [ZAMOWIENIA_PELNE.karty[0], ZAMOWIENIA_PELNE.karty[1], ZAMOWIENIA_PELNE.karty[3]],
    } as const satisfies Dzial);

const LOGISTYKA = {
  id: "logistyka",
  nazwa: NAZWY.logistyka,
  zakladka: "Logistyka: dokumenty z maila",
  karty: [
    {
      rodzaj: "film",
      tytul: "Dokumenty z maila do arkusza",
      plakietka: "Działa w zakładzie recyklingu od kwietnia 2026",
      problem:
        "Ktoś codziennie przepisuje pola z dokumentów do arkusza, a gdy ma urlop, dokumenty czekają.",
      rozwiazanie:
        "Pracownik wysyła dokument mailem, a bot wpisuje dane do arkusza właściwego handlowca.",
      efekt: "215 dokumentów przyjęcia od kwietnia do października 2026, każdy przetworzony bez błędu.",
      wyroznienie: { rodzaj: "liczba", tekst: "215" },
      film: filmSystemu("logistyka"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Dokument z maila trafia do arkusza",
      opis: "Wybierz dokument i zobacz pola, które system z niego odczytał.",
      zakladki: PRZYKLADY.logistyka,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod: "U klienta pod NDA system uporządkował 9 674 z 9 674 plików dokumentacji technicznej (lipiec 2026).",
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "google",
        tekst: "Szybko reaguje na zgłaszane problemy i sprawnie wprowadza zmiany w działających workflow.",
        podpis: "Dawid Kar · 2 opinie · ★★★★★ · opinia w Google",
      },
    },
    {
      rodzaj: "pomysly",
      pomysly: [
        "faktury kosztowe z maila prosto do programu księgowego",
        "zlecenia transportowe z maila do planu tras",
        "porównanie dokumentu dostawy z zamówieniem i lista różnic",
        "przypomnienia o kończących się umowach i przeglądach pojazdów",
        "wycena trasy dla oferty z giełdy transportowej",
      ],
    },
  ],
} as const satisfies Dzial;

const DZIALY_SEKCJA = {
  ...DZIALY_WSPOLNE,
  lista: { telefony: TELEFONY, marketing: MARKETING, sprzedaz: SPRZEDAZ, zamowienia: ZAMOWIENIA, logistyka: LOGISTYKA },
} as const;

// Trzy kroki zamiast osi 0-5 (uwaga Bartka 01.12: oś z torami My/Ty, wejściami i pętlą była nieczytelna).
// Teksty z dawnych kroków osi, scalone: krok 2 obejmuje budowę, testy i odbiór, krok 3 opiekę i kolejny system.
const KROKI_WSPOLPRACY = [
  {
    nr: 1,
    naglowek: "Rozmowa i zakres na piśmie",
    my: "Czytamy Twoje odpowiedzi przed rozmową, a potem spisujemy efekt liczbą, etapy, cenę każdego etapu i podział zadań.",
    ty: "Rozmowa i kilka przykładowych dokumentów",
    dopisek: null,
  },
  {
    nr: 2,
    naglowek: "Pierwszy system",
    my: "Budujemy możliwie prosty pierwszy etap i testujemy go na Twoich nowych sprawach, a stary sposób pracy działa do odbioru.",
    ty: "Dostępy i spotkanie raz w tygodniu, na końcu odbiór",
    dopisek: null,
  },
  {
    nr: 3,
    naglowek: "Opieka i kolejne systemy",
    my: "Co miesiąc pilnujemy systemu i wysyłamy raport, a co kwartał proponujemy następny system z ceną.",
    ty: "Spotkanie raz na kwartał i decyzja",
    dopisek: "Jedna opłata za opiekę, do trzech systemów",
  },
] as const satisfies readonly [KrokWspolpracy, KrokWspolpracy, KrokWspolpracy];

// Film o współpracy (animacja trzech kroków, ok. 60 s) jeszcze nie istnieje: do tego czasu ramka z nieaktywnym play.
const FILM_WSPOLPRACY: Film | null = null;

const WSPOLPRACA = {
  h2: "Budujemy kolejne systemy w Twojej firmie i opiekujemy się każdym",
  lead: "Na start wybierasz jeden proces, a my budujemy system i po odbiorze pilnujemy, żeby działał. Ty decydujesz, technika i pilnowanie są po naszej stronie.",
  film: {
    plik: FILM_WSPOLPRACY,
    podpis: "Film: jak wygląda współpraca, ok. 60 s",
    odtworz: "Odtwórz film: jak wygląda współpraca",
  },
  etykietaTy: "Ty",
  kroki: KROKI_WSPOLPRACY,
  // Jedyny link z zaznaczoną odpowiedzią „Nie wiem, od czego zacząć” po usunięciu kafli wejść (01.12).
  mapaLink: "Nie wiesz, od czego zacząć? Zacznij od Mapy AI",
  // Liczby z dawnego akapitu dowodu (bez „stan na”, uwaga Bartka 01.12).
  dowod: [
    { liczba: "9", podpis: "naszych systemów uruchomiliśmy u jednego klienta od grudnia 2025" },
    { liczba: "2", podpis: "kolejne systemy budujemy u tego samego klienta" },
    { liczba: "8", podpis: "firm, dla których zbudowaliśmy co najmniej dwa systemy" },
  ],
  ceny: {
    naglowek: "Ile to kosztuje",
    kafle: [
      { nazwa: "Rozmowa z Bartkiem", kwota: "0 zł", opis: "45 minut, bez opłat." },
      { nazwa: "Mapa AI firmy", kwota: "6 900 zł netto", opis: "W całości odliczana od pierwszego wdrożenia." },
      { nazwa: "Wdrożenie", kwota: "od kilkunastu tys. zł netto", opis: "Cenę każdego etapu znasz przed startem." },
      { nazwa: "Opieka", kwota: "stała kwota miesięczna", opis: "Jedna dla maksymalnie trzech systemów." },
    ],
    // Raty, koszty narzędzi i pilot są w pytaniu FAQ „Jak wygląda płatność?”; limit 4 firm stoi w wezwaniu końcowym.
    drobnyDruk: "Raty, koszty narzędzi i modeli AI oraz szybki pilot:",
    drobnyDrukLink: "Jak wygląda płatność?",
  },
  gwarancja: {
    naglowek: "Efekt zapisany przed startem",
    tekst:
      "Zanim zaczniemy, zapisujemy liczbą, jaki efekt ma dawać system i jak go zmierzymy. Jeżeli odebrany system tego efektu nie daje, poprawiamy go na nasz koszt, aż zacznie go dawać.",
    link: "Czego ta obietnica nie obejmuje",
  },
  daneKod: {
    naglowek: "Dane i kod",
    tekst:
      "System działa na naszej infrastrukturze i to my się nim opiekujemy. Jeśli zakończysz opiekę, przekazujemy Ci całość: kod, dane, dostępy i dokumentację techniczną.",
  },
} as const;

// Trzy kafle z jednym zdaniem i linijka o chmurze zamiast trzech akapitów (uwaga 01.12: akapity i kafle mówiły to samo).
// Zdanie o modelach AI w UE przeszło do FAQ (pytanie „modele-ai”), dalej pod flagą. Flaga alarmów dokłada czwarty kafel.
const KAFEL_ALARMY = {
  tytul: "Kopie zapasowe i alarmy",
  tekst: "Gdy system przestaje działać, dostajemy alarm i zaczynamy naprawę.",
} as const;

const BEZPIECZENSTWO = {
  h2: "Serwery w Unii Europejskiej",
  kafle: [
    {
      tytul: "Centra danych w UE",
      tekst: "Systemy stawiamy w Unii Europejskiej, zwykle we Frankfurcie, w chmurze AWS albo Microsoft Azure.",
    },
    { tytul: "Umowa powierzenia danych", tekst: "Gdy system przetwarza dane osobowe, podpisujemy ją przed startem." },
    { tytul: "Hasła w sejfie haseł", tekst: "Hasła trzymamy w sejfie, a bazy danych mają kopie zapasowe." },
    ...(FLAGI_TRESCI.POKAZ_ZDANIE_O_ALARMACH ? [KAFEL_ALARMY] : []),
  ],
  chmura:
    "Działamy w chmurze Amazon Web Services i Microsoft Azure, a z Microsoft 365 system łączy się przez Outlooka i SharePointa i widzi tylko to, czego potrzebuje.",
} as const;

// Kolejność kart w rzędzie z tekstów: Arek pierwszy (30.11), Paweł i CreativeDanceRumia nie stoją obok siebie.
const OPINIE_KARTY_PELNE = [
  {
    zrodlo: "linkedin",
    oryginal:
      "Focus. Precision. Excellent time management, and AI agents' knowledge are what make Bartek an exceptional architect and engineer.",
    tlumaczenie:
      "Skupienie. Precyzja. Doskonałe zarządzanie czasem i wiedza o agentach AI sprawiają, że Bartek jest wyjątkowym architektem i inżynierem.",
    podpis: "Arek Skuza, CEO and boards advisor on AI Powered Growth · rekomendacja na LinkedIn",
  },
  {
    zrodlo: "google",
    tekst:
      "Polecam LessManual – Agencję Automatyzacji AI! Zleciliśmy im automatyzację procesów na naszych mediach społecznościowych i efekt przerósł oczekiwania. Wszystko zostało świetnie pospinane: publikacje, powiadomienia, przekazywanie zadań i szybkie reakcje na wiadomości działają praktycznie „same\". Największy plus? To, co wcześniej zajmowało nam długie godziny, teraz trwa dosłownie chwilę.",
    podpis: "Marcin Pietrasik · Lokalny przewodnik · 141 opinii · ★★★★★",
    // Zdjęcie profilu z wizytówki Google (01.12): to logo firmy autora, nie twarz.
    zdjecie: { src: "/images/opinie/marcin-pietrasik.jpg", alt: "Zdjęcie profilu Google: Marcin Pietrasik" },
  },
  {
    zrodlo: "google",
    tekst:
      "Bartek wykazuje się dużą samodzielnością i dobrą orientacją w automatyzacjach oraz integracjach systemowych. Szybko reaguje na zgłaszane problemy i sprawnie wprowadza zmiany w działających workflow. Współpraca przebiega konkretnie i technicznie na dobrym poziomie.",
    podpis: "Dawid Kar · 2 opinie · ★★★★★",
  },
  {
    zrodlo: "google",
    tekst:
      "Pełen profesjonalizm i konkretne podejście do biznesu – współpraca z Bartkiem to czysta przyjemność. Dzięki wdrożeniom LessManual.ai zaoszczędziliśmy mnóstwo czasu, który wcześniej marnowaliśmy na powtarzalne zadania. Zdecydowanie polecam każdemu, kto chce usprawnić swoją firmę!",
    podpis: "Paweł Muchewicz · 3 opinie · ★★★★★",
  },
  {
    zrodlo: "referencja",
    tekst:
      "W Eighteen Studio zleciliśmy LessManual budowę asystentki głosowej dla poradni Pain Clinic. Asystentka odbiera telefon, odpowiada na pytania pacjentów i umawia wizyty od razu w Medfile, a prośby o odwołanie lub przełożenie wizyty przekazuje mailem do recepcji. Bartek koordynował całość, od konfiguracji po poprawki po testach poradni. Zawsze jasno mówił, co da się zrobić w obecnym systemie, a co wymaga dodatkowej integracji, i to bardzo ułatwiało nam decyzje.",
    podpis: "Bartosz Łaskawiec, CEO Eighteen Studio · referencja",
  },
  {
    zrodlo: "google",
    tekst:
      "Bartek to ekspert, który nie tylko zna się na AI, ale przede wszystkim rozumie, jak to przełożyć na realne zyski w firmie. Proponowane przez LessManual.ai rozwiązania były „szyte na miarę\" i przyniosły efekty szybciej, niż zakładaliśmy. 5 gwiazdek za terminowość i merytoryczne wsparcie.",
    podpis: "CreativeDanceRumia · 15 opinii · ★★★★★",
    // Zdjęcie profilu z wizytówki Google (01.12): budynek studia z logo, nie twarz.
    zdjecie: { src: "/images/opinie/creativedancerumia.jpg", alt: "Zdjęcie profilu Google: CreativeDanceRumia" },
  },
  {
    zrodlo: "google",
    tekst:
      "Polecam z całego serca, zleciłem stworzenie strony internetowej a dostałem dużo więcej nowe Logo nową wizję na marketing i dobre pozycjonowanie w Google. Naprawdę bez zastrzeżeń 5/5!",
    podpis: "Maciej Osiecki · 8 opinii · ★★★★★",
  },
] as const satisfies readonly Opinia[];

// Bez referencji (flaga false) Paweł i CreativeDanceRumia stanęliby obok siebie, więc Maciej wchodzi między nich.
// Arek pierwszy w obu wariantach (uwaga Bartka 30.11: polecenie z LinkedIna ma być widoczne bez klikania strzałek).
const KOLEJNOSC_BEZ_REFERENCJI = ["Arek", "Marcin", "Dawid", "Paweł", "Maciej", "CreativeDanceRumia"];
const imiePodpisu = (o: Opinia): string => o.podpis.split(/[ ,·]/)[0] ?? "";
const OPINIE_Z_REFERENCJA: readonly Opinia[] = FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA
  ? OPINIE_KARTY_PELNE
  : OPINIE_KARTY_PELNE.filter((o) => o.zrodlo !== "referencja").sort(
      (a, b) => KOLEJNOSC_BEZ_REFERENCJI.indexOf(imiePodpisu(a)) - KOLEJNOSC_BEZ_REFERENCJI.indexOf(imiePodpisu(b)),
    );
// Opinii Pawła Muchewicza 01.12 nie ma na wizytówce Google (odczyt profilu: 4 opinie), więc bez potwierdzenia
// nie może stać w rzędzie jako „Opinia Google”. Pozostała kolejność się nie zmienia.
const OPINIE_KARTY: readonly Opinia[] = FLAGI_TRESCI.POKAZ_OPINIE_PAWLA
  ? OPINIE_Z_REFERENCJA
  : OPINIE_Z_REFERENCJA.filter((o) => imiePodpisu(o) !== "Paweł");

const OPINIE = {
  h2: "Co mówią firmy, dla których budujemy systemy",
  // 4 opinie: odczyt wizytówki Google 01.12 (5,0, autorzy Marcin, CreativeDanceRumia, Maciej, Dawid).
  tabliczka: "5,0 w Google · 4 opinie",
  linkGoogle: "Zobacz w Google",
  linkLinkedin: "Zobacz na LinkedIn",
  // Etykieta tłumaczenia zostaje w danych, bo plik tekstów (dział Sprzedaż) ma linię „Tłumaczenie: …”.
  // Karta od 01.12 pokazuje najpierw polski tekst, a angielski oryginał pod przełącznikiem.
  etykietaTlumaczenia: "Tłumaczenie:",
  przelacznikOryginalu: "Oryginał po angielsku",
  karty: OPINIE_KARTY,
} as const;

const FORMULARZ = {
  h2: "Umów rozmowę o systemie dla Twojej firmy",
  linia:
    "6 krótkich pytań. Potem wybierasz termin rozmowy z Bartkiem, a po niej dostajesz na piśmie pierwszy krok z ceną.",
  imie: "Bartłomiej Chudzik",
  rola: "Założyciel LessManual",
  opis: "Jestem Bartek, założyciel LessManual. Od 2017 do 2025 roku organizowałem transport w firmach logistycznych i produkcyjnych, od dyspozytora po specjalistę. Dlatego zaczynam od Twojego procesu i liczb. Pierwszą rozmowę prowadzę sam i sam spisuję po niej zakres.",
  // Zamiennik opisu, nie renderowany.
  opisTrzeciaOsoba:
    "Od 2017 do 2025 roku pracował w transporcie i logistyce, od dyspozytora po specjalistę. Każdą pierwszą rozmowę prowadzi sam i sam spisuje po niej zakres.",
} as const;

const FAQ = {
  h2: "Pytania, które słyszymy przed pierwszą rozmową",
  pytania: [
    {
      id: "cena",
      q: "Czy cena będzie rosła przy każdym kolejnym systemie?",
      a: "Każdy system wyceniamy przed startem według tego samego cennika, a cenę każdego etapu dostajesz na piśmie. Zmiana po akceptacji to nowy etap z własną ceną, który zatwierdzasz osobno. Jedna opłata za opiekę obejmuje do trzech systemów.",
    },
    {
      id: "dziala-u-mnie",
      q: "Skąd mam wiedzieć, że to zadziała u mnie?",
      a: "Efekt zapisujemy liczbą przed startem. Jeśli odebrany system go nie daje, poprawiamy go na nasz koszt. Jeśli chcesz najpierw zobaczyć wynik, zacznij od szybkiego pilota. Przez dwa tygodnie budujemy wtedy jeden proces na próbce Twoich danych.",
    },
    {
      id: "inna-firma",
      q: "Moja firma pracuje inaczej niż wszystkie. Macie gotowe rozwiązanie?",
      a: "Gotowych rozwiązań nie sprzedajemy. Na pierwszej rozmowie pytamy, na jakich programach pracujesz i jak dziś sprawa przechodzi przez firmę. System budujemy pod to. Każdy system, który pokazujemy na stronie, powstał dla jednej firmy.",
    },
    {
      id: "szkody",
      q: "Czy system nie narobi szkód w bieżącej pracy?",
      a: "Testujemy go na nowych sprawach, a dotychczasowy sposób pracy działa do odbioru. Tam, gdzie błąd kosztuje pieniądze, na przykład kary, system przygotowuje decyzję, a zatwierdza ją człowiek. Takie miejsca ustalamy przed startem.",
    },
    {
      id: "koniec-wspolpracy",
      q: "Co, jeśli zechcę zakończyć współpracę?",
      a: "System działa na naszej infrastrukturze i to my się nim opiekujemy. Jeśli zakończysz opiekę, przekazujemy Ci całość: kod, dane, dostępy i dokumentację techniczną. Możesz go oddać własnemu informatykowi albo innej firmie.",
    },
    {
      id: "czas",
      q: "Ile mojego czasu to zajmie?",
      a: "Na start rozmowa i kilka przykładowych dokumentów. W trakcie budowy spotkanie raz w tygodniu, a Twoje zadania są na jednej liście. Po odbiorze jedno spotkanie na kwartał, a sprawy techniczne prowadzimy my.",
    },
    // Raty, koszty narzędzi i pilot przeniesione z karty kosztów Współpracy (uwaga Bartka 01.12: karta nieczytelna).
    {
      id: "platnosc",
      q: "Jak wygląda płatność?",
      a: "Za wdrożenie płacisz 35% przy zamówieniu, 35% po działającej demonstracji i 30% po odbiorze. Opieka to stała kwota miesięczna z oferty. Koszty narzędzi i modeli AI pokrywasz osobno, a ich poziom znasz z oferty. Koszt szybkiego pilota podajemy na rozmowie i odliczamy go od wdrożenia.",
    },
    // Zdanie o modelach AI w UE przeniesione z akapitu Bezpieczeństwa (01.12); pytanie znika razem z flagą.
    ...(FLAGI_TRESCI.POKAZ_MODELE_AI_W_UE
      ? [
          {
            id: "modele-ai",
            q: "Czy modele AI pracują na moich danych poza Unią Europejską?",
            a: "W systemach na AWS i Azure używamy modeli AI w regionach Unii Europejskiej. Jeśli system korzysta z usługi spoza UE, na przykład modelu AI albo telefonii, wskazujemy ją w umowie przed startem.",
          },
        ]
      : []),
    {
      id: "obietnica",
      q: "Czego nie obejmuje obietnica efektu?",
      a: "Obietnica dotyczy efektu zapisanego przed startem i mierzonego tak, jak go zapisaliśmy. Zmiana zakresu po akceptacji to nowa wycena. Nie obejmuje skutków braku danych, dostępów albo decyzji po Twojej stronie w uzgodnionym terminie ani kosztów narzędzi i chmury.",
    },
  ],
  powrot: "Wróć do formularza",
} as const;

const CTA = {
  pasek: "Umów rozmowę z Bartkiem",
  h2: "Czego w firmie musisz dziś pilnować sam?",
  tekst: "Od tego zaczniemy rozmowę z Bartkiem. Po niej dostajesz na piśmie propozycję pierwszego kroku z ceną.",
  przycisk: "Przejdź do formularza",
  drobnyDruk: "Przyjmujemy maksymalnie 4 nowe firmy miesięcznie.",
} as const;

const STOPKA = {
  zdanie: "LessManual buduje systemy AI szyte na miarę firm od 10 do 100 osób i opiekuje się nimi po wdrożeniu.",
  naglowki: { dzialy: "Systemy", wspolpraca: "Współpraca", kontakt: "Kontakt" },
  // Pole `dzial` buduje link `/#system-<id>` (stary `/#dzial-<id>` dalej działa), który działa też spoza strony głównej.
  dzialy: [
    { label: NAZWY.telefony, dzial: "telefony" },
    { label: NAZWY.marketing, dzial: "marketing" },
    { label: NAZWY.sprzedaz, dzial: "sprzedaz" },
    { label: NAZWY.zamowienia, dzial: "zamowienia" },
    { label: NAZWY.logistyka, dzial: "logistyka" },
  ] as const satisfies readonly { label: string; dzial: DzialId }[],
  // Podstrony systemów (R2-SEO P0-1): indeks i cztery opisy, linkowane z każdej strony przez stopkę.
  podstrony: [
    { label: "Wszystkie systemy", href: "/systemy" },
    { label: "Odczyt dokumentów", href: "/systemy/odczyt-dokumentow" },
    { label: "Okazje i przetargi", href: "/systemy/okazje-sprzedazowe-i-przetargi" },
    { label: "Panel firmy", href: "/systemy/panel-firmy" },
    { label: "Treści sklepu pod Google", href: "/systemy/tresci-sklepu-pod-google" },
  ],
  // Etykieta i cel w jednym obiekcie, żeby liczba linków nie rozjechała się z liczbą etykiet.
  wspolpraca: [
    { label: "Mapa AI firmy", href: "/#wejscie-mapa" },
    { label: "Szybki pilot", href: "/#wejscie-pilot" },
    { label: "Pytania", href: "/#pytania" },
    { label: "Kim jesteśmy", href: "/o-nas" },
    { label: "Blog", href: "/blog" },
  ],
  // Adresy kontaktu żyją w LINKS (site.ts importuje ten plik, więc tu tylko klucz); SiteFooter je rozwiązuje.
  kontakt: [
    { label: "Umów rozmowę", cel: "formularz" },
    { label: "kontakt@lessmanual.ai", cel: "email" },
    { label: "LinkedIn", cel: "linkedin" },
    { label: "Wizytówka w Google", cel: "google" },
  ] as const satisfies readonly { label: string; cel: "formularz" | "email" | "linkedin" | "google" }[],
  dane: "© 2026 LessManual.ai · LessManual Bartłomiej Chudzik, ul. Długa 33, Cendrowice, 05-530 Góra Kalwaria, NIP 1231589909",
  prawne: ["Polityka prywatności", "Polityka cookies", "Regulamin", "Ustawienia cookies"],
  znakiTowarowe: "Microsoft, Azure i AWS są znakami towarowymi ich właścicieli.",
} as const;

export const HOME_V4 = {
  nav: NAV,
  hero: HERO,
  przejscie: PRZEJSCIE,
  dzialy: DZIALY_SEKCJA,
  wspolpraca: WSPOLPRACA,
  bezpieczenstwo: BEZPIECZENSTWO,
  opinie: OPINIE,
  formularz: FORMULARZ,
  faq: FAQ,
  cta: CTA,
  stopka: STOPKA,
} as const;

// Opinia pokazywana w dziale (karta „Opinia”) albo null, gdy dział jej nie ma: Telefony bez referencji Bartosza,
// Operacje bez opinii Pawła (flagi-tresci.ts). Widok działu zamiast pustej karty pomija wtedy zakładkę Opinia.
export function opiniaDzialu(id: DzialId): Opinia | null {
  const karty: readonly Karta[] = HOME_V4.dzialy.lista[id].karty;
  for (const karta of karty) if (karta.rodzaj === "opinia") return karta.opinia;
  return null;
}
