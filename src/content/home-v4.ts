// Jedyne źródło tekstów strony głównej v4. Teksty 1:1 z docs/superpowers/specs/2026-11-12-strona-v4-teksty.md
// (sekcje 1-11). Komponenty nie mają wpisanego tekstu; zmiana tekstu: najpierw ten plik, potem kod.
// Pilnuje tego home-v4.test.ts (porównuje moduł z plikiem tekstów).
import { PRZYKLADY, type DzialId, type ZakladkaPrzykladu } from "./home-v4-przyklady";
import { FLAGI_TRESCI } from "./flagi-tresci";
import { utwardz } from "@/lib/twarde-spacje";
import { adresOceny } from "./wejscia-oceny";

export type { DzialId } from "./home-v4-przyklady";

export const DZIALY: readonly DzialId[] = ["telefony", "marketing", "sprzedaz", "zamowienia", "logistyka"];

export type Film = { src: string; poster: string; napisy: string | null };

// Film 16:9 systemu z pliku w public/wideo/systemy/<folder>/ (seria v2, 09.12). Folder ma nazwę z toru filmów, a nie z id działu:
// telefony = recepcja (F3), zamowienia = operacje (F2), logistyka = dokumenty i maile (F1). Nazwa pliku ma przyrostek `-v2`,
// bo pomiar oglądania wysyła ją jako `wersja` i w GA4 trzeba odróżnić serię v2 od v1. Napisy są wypalone w obrazie,
// ścieżka WebVTT jest dla czytników ekranu i wyszukiwarek.
function filmSystemu(folder: "recepcja" | "marketing" | "sprzedaz" | "operacje" | "logistyka"): Film {
  const baza = `/wideo/systemy/${folder}/${folder}-v2`;
  // Plakaty to lekkie webp 1280 px: Vercel po limicie oddaje 402 dla obrazów spoza pamięci podręcznej (28.12).
  // Idą wprost, z pominięciem /_next/image (KartaSystem.tsx, HeroFilm.tsx). JPG 1920 px zostają jako źródła.
  return { src: `${baza}-169.mp4`, poster: `${baza}-169.webp`, napisy: `${baza}.vtt` };
}

// Wiersz z ikoną zamiast liczby: systemy, których film mówi o tym, co sprawdzają i czego nie robią, a nie o liczbie
// (Telefony od 12.11, od 09.12 także Zamówienia, Sprzedaż i Marketing; uwaga Bartka 08.12).
export type IkonaWyroznienia = "sluchawka" | "dokument" | "koszyk" | "lupa" | "pioro";

export type Wyroznienie =
  | { rodzaj: "liczba"; tekst: string } // podciąg `efekt`, miedź
  | { rodzaj: "wiersz"; tekst: string; ikona: IkonaWyroznienia };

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
  // Dwa zakazy systemu, czwarty obrazek panelu (uwaga Bartka 08.12: pokazać, czego system nie może, bo ludzie się tego boją).
  czegoNieZrobi: readonly [string, string];
  // Warunki oferty pokazanej w filmie (CSO 08.12): stoją obok filmu, żeby oglądający przeczytał je tam, gdzie obiecanie
  // mogłoby wprowadzić w błąd. Treść dosłownie z SCENARIUSZE-V2.md, sekcja 6.
  warunki: readonly string[];
  wyroznienie: Wyroznienie;
  film: Film;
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
  // Treść panelu: karta „film” daje film i trzy obrazki u góry, reszta po jednej zakładce. System bez własnej opinii
  // (Telefony przy wyłączonej referencji) nie ma zakładki Opinia, bez pustego miejsca.
  karty:
    | readonly [KartaFilm, KartaPrzyklad, KartaOpinia, KartaPomysly]
    | readonly [KartaFilm, KartaPrzyklad, KartaPomysly];
};

export type KrokWspolpracy = { nr: 1 | 2 | 3; naglowek: string; my: string; ty: string; dopisek: string | null };

export function inicjal(podpis: string): string {
  return podpis.trim().charAt(0).toLocaleUpperCase("pl-PL");
}

// Nazwa działu to jedno słowo i wszędzie to samo: kafle w hero, podpisy pokoi na rzucie, nagłówek panelu, aria-label,
// dymek Bzyka i stopka (uwaga Bartka 09.12 21:39: same słowa, jak w pokojach). Rzut nie ma własnego pola z podpisem,
// bo dwa teksty tego samego działu już raz się rozjechały. Opis systemu (np. „agent głosowy”) jest w tytułach paneli.
// Klucze techniczne `telefony`, `zamowienia` i `logistyka` zostają.
const NAZWY = {
  telefony: "Recepcja",
  marketing: "Marketing",
  sprzedaz: "Sprzedaż",
  zamowienia: "Operacje",
  logistyka: "Logistyka",
} as const;

const NAV = {
  pozycje: [
    // uwaga Bartka 08.12: Systemy zamiast Działów (nikt nie rozumie „działów”). Stara kotwica #dzialy dalej działa (alias).
    { label: "Systemy", href: "/#systemy" },
    { label: "Współpraca", href: "/#wspolpraca" },
    { label: "Opinie", href: "/#opinie" },
    { label: "Pytania", href: "/#pytania" },
    // Lejek wariant B (decyzja Bartka 18.12): drugie wejście, ocena jednej pracy na subdomenie. Adres pełny, więc
    // SiteHeaderLinki nie traktuje go jak sekcji strony i nie podświetla.
    // Przegląd CSO 30.12: ta sama nazwa oceny w menu i na przycisku sekcji, bo „proces” i „praca” to dla klienta dwie rzeczy.
    { label: "Sprawdź swoją pracę", href: adresOceny("menu") },
    { label: "Blog", href: "/blog" },
    // Bartek 30.12: polecenia i prompty obiecane pod rolkami muszą być do znalezienia ze strony.
    { label: "Narzędzia", href: "/narzedzia" },
  ],
  przycisk: "Umów rozmowę",
} as const satisfies { pozycje: readonly { label: string; href: string }[]; przycisk: string };

const HERO = {
  nadtytul: "Dla właścicieli firm, którzy wszystkiego pilnują sami",
  h1: "Mniej ręcznej pracy, więcej kontroli nad firmą.",
  // Fragment H1 w kolorze miedzi, jak w szkicu S4. Musi być podciągiem `h1` (pilnuje home-v4.test.ts).
  h1Akcent: "więcej kontroli",
  podtytul: "LessManual buduje systemy AI pod programy i sposób pracy Twojej firmy i pilnuje ich po wdrożeniu.",
  // Nagłówek trzeciej sekcji po hero: kafle działów odpowiadają na to pytanie (Bzyk i dymek zniknęły 09.12, hero miało „za dużo tego”).
  pytanie: "Gdzie u Ciebie ucieka najwięcej czasu?",
  klawisze: [NAZWY.telefony, NAZWY.marketing, NAZWY.sprzedaz, NAZWY.zamowienia, NAZWY.logistyka],
  przyciskGlowny: "Umów rozmowę z Bartkiem",
  liniaPodPrzyciskiem: "Rozmowa bez opłat. Po niej dostajesz na piśmie pierwszy krok z ceną.",
  // Lejek wariant B (decyzja Bartka 18.12): lżejsze wejście dla tych, którzy nie wiedzą, czy AI coś da. Styl linku,
  // żeby główny przycisk dalej był jedną akcją hero. Ocena to jedna praca bez opłat; Mapa AI firmy stoi osobno.
  linkOceny: { tekst: "Albo najpierw sprawdź, czy AI przejmie jedną pracę, bez podawania maila", href: adresOceny("strona-hero") },
  // Plan x10 pkt 6 (Bartek 12.12): obietnica efektu z oferty (context/oferta.md, § 5) stała dotąd tylko przy systemach,
  // a to najmocniejszy argument przed rozmową. Osobna linia, żeby obie myśli dało się przeczytać na telefonie.
  obietnicaEfektu: "Efekt zapisujemy liczbą przed startem. Jeśli system go nie daje, poprawiamy na nasz koszt.",
  paskLiczb: "24+ firm · 31 wdrożeń · 5,0 w Google (4 opinie)",
  // Te same liczby co w pasku, rozbite na trzy duże wartości (uwaga Bartka 01.12). Pasek zostaje źródłem,
  // a home-v4.test.ts pilnuje, żeby liczby się z nim zgadzały.
  liczby: [
    { wartosc: "24+", podpis: "firm" },
    { wartosc: "31", podpis: "wdrożeń" },
    { wartosc: "5,0", podpis: "w Google (4 opinie)" },
  ],
  // Jedno zdanie klienta pod liczbami, przed pytaniem o czas (uwaga Bartka 10.12: „do hero bym dodał jednak opinię Marcina”).
  // Zdanie słowo w słowo z jego opinii w Google (pełna treść w rzędzie Opinii), więc liczba „5,0” ma obok siebie człowieka.
  opinia: {
    tekst: "To, co wcześniej zajmowało nam długie godziny, teraz trwa dosłownie chwilę.",
    autor: "Marcin Pietrasik",
    zrodlo: "opinia w Google",
    // Cytat stoi pod przykładem zamówień, a opinia dotyczy mediów społecznościowych, więc podpis mówi to wprost (30.12).
    oCzym: "o automatyzacji mediów społecznościowych",
    gwiazdki: "5 na 5 gwiazdek",
    zdjecie: { src: "/images/opinie/marcin-pietrasik.jpg", alt: "Zdjęcie profilu Google: Marcin Pietrasik" },
  },
  // Zachęta ze strzałką pod filmem hero (uwaga Bartka 10.12). Długość filmu: 39,8 s (ffprobe hero-v2-1-169.mp4).
  zachetaFilmu: "Obejrzyj film, 40 s",
  // Film hero z lektorem (seria v2, 09.12), do podmiany na nagranie Bartka: ten sam kształt `FilmHero`, inne pliki.
  // Dwa kadry: 16:9 od 601 px, 9:16 na telefonie do 600 px. Napisy są wypalone w obrazie; ścieżka WebVTT jest dla
  // czytników ekranu i wyszukiwarek. Przyrostek `-v2` w nazwie pliku odróżnia serię w pomiarze GA4 (pole `wersja`).
  film: {
    szeroki: { src: "/wideo/hero/hero-v2-1-169.mp4", plakat: "/wideo/hero/hero-v2-1-169-plakat.webp" },
    pionowy: { src: "/wideo/hero/hero-v2-1-916.mp4", plakat: "/wideo/hero/hero-v2-1-916-plakat.webp" },
    napisy: "/wideo/hero/hero-v2.vtt",
  },
  plakatFilmu: { src: "/bartek-2026-12.jpg", alt: "Bartłomiej Chudzik, założyciel LessManual" },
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
  // Karta pod kaflami działów (lejek wariant B, 18.12): tu klient właśnie myśli o swojej pracy, więc dostaje wejście
  // do oceny jednej pracy zamiast od razu rozmowy.
  kartaOceny: {
    naglowek: "Masz jedną taką pracę na oku?",
    tekst:
      "Opisz ją w kilku zdaniach. Od razu zobaczysz, czy system przejmie ją w całości, w części, czy lepiej jej nie ruszać. Bez opłat i bez podawania maila.",
    przycisk: "Sprawdź swoją pracę",
    href: adresOceny("strona-dzialy"),
  },
} as const;

// Trzecia sekcja (przegląd CSO 30.12, wybór Bartka „1”): zamiast przykładu zamówień liczby z działających wdrożeń.
// Przykład SMS, Mail, PDF dublował film Operacji, a system zamówień nie pracuje jeszcze u klienta na co dzień.
// Każda liczba stoi już na stronie i ma źródło: 325 (Logistyka, efekt), 967 (Sprzedaż, drugi dowód), 2 906 (Marketing,
// drugi dowód, raport 21.09.2026), 9 i 8 (Współpraca, dowód). Kafel z działem otwiera jego pokój.
const EFEKTY = {
  h2: "Co nasze systemy zrobiły u klientów",
  opis: "Liczby z systemów, które pracują u klientów. Kliknij kafel z działem, żeby zobaczyć system na filmie.",
  // Dopisek kafla z działem, po nazwie działu: „Logistyka: obejrzyj film”.
  dalej: "obejrzyj film",
  kafle: [
    {
      liczba: "325",
      tekst: "dokumentów przyjęcia wpisanych bez przepisywania",
      zrodlo: "Zakład recyklingu, od kwietnia do grudnia 2026",
      dzial: "logistyka",
    },
    {
      liczba: "967",
      tekst: "firm z powodem do rozmowy dla handlowców, a ponad 50 osób pracuje na nich w jednym panelu",
      zrodlo: "Od 12 października do 11 grudnia 2026",
      dzial: "sprzedaz",
    },
    {
      liczba: "2 906",
      tekst: "kliknięć z Google z artykułów opublikowanych w sklepie w 2026 roku",
      zrodlo: "Sklep internetowy, raport z 21.09.2026",
      dzial: "marketing",
    },
    {
      liczba: "9",
      tekst: "systemów uruchomiliśmy u jednego klienta od grudnia 2025",
      zrodlo: "8 firm ma od nas co najmniej dwa systemy",
      dzial: null,
    },
  ],
} as const satisfies {
  h2: string;
  opis: string;
  dalej: string;
  kafle: readonly { liczba: string; tekst: string; zrodlo: string; dzial: DzialId | null }[];
};

// Jedna plakietka dla każdego przykładu. Decyzja Bartka 09.12: systemy działają u klientów, a dane w filmach i przykładach
// są zmienione, bo dane klientów są poufne; nikt nie ma pomyśleć, że to demo albo coś, czego nie robiliśmy.
const PLAKIETKA_POKAZU = "Działa u klientów, dane przykładowe";
// Recepcja (decyzja Bartka 09.12 21:49) i Zamówienia (zgoda Bartka 28.12): system jest zbudowany i oddany, ale klient
// jeszcze nie pracuje na nim na co dzień, więc „Działa u klientów” byłoby nieprawdą. Do startu stoi tu samo
// „Dane przykładowe”; po starcie wraca PLAKIETKA_POKAZU.
const PLAKIETKA_POKAZU_PRZED_STARTEM = "Dane przykładowe";

const DZIALY_WSPOLNE = {
  h2: "Systemy, które zbudowaliśmy dla klientów",
  // Widoczne pod nagłówkiem sekcji (decyzja Bartka 09.12), żeby filmy i przykłady nie wyglądały na demo.
  potwierdzenie:
    "Na filmach i w przykładach pokazujemy systemy na zmienionych danych, bo dane klientów są poufne.",
  lead: "Każdy z tych systemów zbudowaliśmy pod programy i sposób pracy jednej firmy.",
  // Link do indeksu podstron pod rzutem (decyzja Bartka 08.12: w nagłówku zostaje samo „Systemy”, indeks stoi tu i w stopce).
  linkWszystkie: { label: "Zobacz wszystkie systemy", href: "/systemy" },
  // Instrukcja w trzech ikonach nad rzutem (uwaga Bartka 08.12: strona zrozumiała po jednym rzucie oka).
  instrukcja: {
    etykieta: "Jak oglądać systemy w trzech krokach",
    kroki: ["Kliknij pokój", "Obejrzyj film", "Zobacz przykład"],
  },
  // Plakietka przy każdym przykładzie i podglądzie ekranu (decyzja Bartka 09.12: system działa u klientów, dane zmienione dla poufności).
  plakietkaPokazu: PLAKIETKA_POKAZU,
  etykiety: ["Przed", "System", "Efekt", "Czego nie zrobi"],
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
    // Pokój na rzucie; kod dopisuje „: <nazwa działu>”.
    otworzPokoj: "Otwórz system",
  },
  // Rzut firmy (szkic S4). Przed kliknięciem jedyny dymek Bzyka w sekcji.
  rzut: {
    bzyk: "Pokażę system, który pracuje w wybranym pokoju.",
  },
  // Panel systemu (uwagi Bartka 01.12 i 08.12): klik w pokój albo w klawisz w hero otwiera w miejscu rzutu jeden panel:
  // u góry film 16:9 i trzy obrazki (Przed, System, Efekt), niżej zakładki Przykład, Opinia, Pomysły.
  // Bzyk przy panelu ma jeden dymek, który zmienia się z zakładką i mówi, co kliknąć dalej.
  panel: {
    zakladki: { przyklad: "Przykład", opinia: "Opinia", pomysly: "Pomysły" },
    bzyk: {
      przyklad: "Film i cztery obrazki pokazują system. Niżej klikaj zakładki przykładu i pomysły.",
      opinia: "Tak o naszej pracy pisze klient. W Pomysłach jest to, co możemy zbudować u Ciebie.",
      pomysly: "Coś pasuje do Twojej firmy? Kliknij „Chcę taki system”, zaznaczę ten system w formularzu.",
    },
    innyDzial: "Inny system",
    chceTakiSystem: "Chcę taki system",
    // Link do podstrony opisu systemu (R2-SEO P0-1: podstrony /systemy/* nie miały linków ze strony głównej).
    opisSystemu: "Zobacz opis systemu",
    // Rozwijana pod filmem pełna treść lektora (09.12): ten sam tekst co napisy WebVTT, otwierany przez człowieka.
    transkrypcja: "Co mówi lektor",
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
      // Zbudowany i oddany, ale jeszcze nie w produkcji (decyzja Bartka 09.12 21:49); po starcie wraca „Działa u klientów”.
      plakietka: "Zbudowany dla poradni medycznej, oddany 21.09.2026",
      problem:
        "Gdy wszyscy są zajęci albo jest po godzinach, klient często wybiera numer kolejnej firmy.",
      rozwiazanie:
        "Agent odbiera telefon i umawia wizyty w kalendarzu Twojego programu. Przełożenia wpisuje sam albo przekazuje recepcji, zależnie od programu.",
      efekt: "Telefon jest odebrany w godzinach, które ustalisz, także wieczorem, a zespół dostaje zapisaną sprawę do załatwienia.",
      czegoNieZrobi: [
        "Nie udziela porad i nie daje rabatów.",
        "Nie wpisze terminu, którego nie ma w Twoim kalendarzu.",
      ],
      warunki: [
        "Przełożenie wpisuje sam, gdy program na to pozwala. Jeśli nie, przekazuje je recepcji gotowe do kliknięcia.",
        "Agent mówi na początku, że rozmowa może być nagrywana. Zbiera tylko dane potrzebne do wizyty.",
      ],
      wyroznienie: { rodzaj: "wiersz", tekst: "Odbiera i umawia, także wieczorem", ikona: "sluchawka" },
      film: filmSystemu("recepcja"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Rozmowa zamienia się w zgłoszenie",
      opis: "Wybierz rozmowę i zobacz, co agent zapisał dla zespołu.",
      zakladki: PRZYKLADY.telefony,
      plakietkaWspolna: PLAKIETKA_POKAZU_PRZED_STARTEM,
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
  karty: FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA
    ? TELEFONY_KARTY_PELNE
    : ([TELEFONY_KARTY_PELNE[0], TELEFONY_KARTY_PELNE[1], TELEFONY_KARTY_PELNE[3]] as const),
} as const satisfies Dzial;

const MARKETING = {
  id: "marketing",
  nazwa: NAZWY.marketing,
  karty: [
    {
      rodzaj: "film",
      tytul: "Treści z pytań Twoich klientów",
      plakietka: "Działa w sklepie z oświetleniem LED od grudnia 2025",
      problem:
        "Klienci w kółko pytają o to samo, a na Twojej stronie i w mediach społecznościowych nie ma o tym ani słowa.",
      rozwiazanie:
        "System zbiera pytania klientów z firmy i z Google. Z nich pisze wpisy na blog i posty z grafiką, a do filmów scenariusze. Wszystko na wiedzy Twojej firmy.",
      efekt: "Raz w tygodniu zatwierdzasz plan, a treści odpowiadają na pytania, które klienci naprawdę zadają.",
      czegoNieZrobi: [
        "Nie opublikuje niczego bez Twojej akceptacji.",
        "Nie wymyśli liczb ani opinii. Pisze tylko o produktach, które masz.",
      ],
      warunki: ["Gotowe filmy i raport ruchu to rozszerzenie. Raport wymaga dostępu do Google Search Console."],
      wyroznienie: { rodzaj: "wiersz", tekst: "Nic nie wychodzi bez Twojego „ok”", ikona: "pioro" },
      film: filmSystemu("marketing"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Plan wpisów do zatwierdzenia",
      opis: "Wybierz źródło tematu i zobacz plan, który dostajesz do akceptacji.",
      zakladki: PRZYKLADY.marketing,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod: "Artykuły opublikowane w 2026 roku dały sklepowi 2 906 kliknięć z Google (raport z 21.09.2026).",
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "google",
        tekst:
          "Zleciliśmy im automatyzację procesów na naszych mediach społecznościowych i efekt przerósł oczekiwania. Wszystko zostało świetnie pospinane: publikacje, powiadomienia, przekazywanie zadań i szybkie reakcje na wiadomości działają praktycznie „same”.",
        podpis: "Marcin Pietrasik · opinia w Google",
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
  karty: [
    {
      rodzaj: "film",
      tytul: "Klienci z powodem do rozmowy",
      plakietka: "Działa codziennie od 12.10.2026",
      problem:
        "Handlowcy dzwonią do firm z listy z internetu, a o inwestycji albo przetargu dowiadują się za późno.",
      rozwiazanie:
        "System codziennie sprawdza rejestry, przetargi, ogłoszenia i strony firm pod sygnały z profilu Twojego klienta.",
      efekt:
        "Handlowiec dostaje w panelu powód kontaktu, brief przed rozmową, kontakt do osoby decyzyjnej ze źródłem i dane z rejestrów o finansach firmy.",
      czegoNieZrobi: [
        "Nie doda firmy bez sygnału i bez źródła.",
        "Nie pokaże firm, które wykluczysz.",
      ],
      warunki: [
        "Źródła dobieramy do Twojej branży.",
        "Pokazujemy, co o firmie mówią rejestry: status VAT, ostatnie sprawozdanie, upadłość albo restrukturyzacja. Rejestr dłużników podłączamy na Twoim koncie.",
      ],
      wyroznienie: { rodzaj: "wiersz", tekst: "Powód kontaktu przy każdej firmie", ikona: "lupa" },
      film: filmSystemu("sprzedaz"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Sygnał zakupu zamienia się w kartę firmy",
      opis: "Wybierz sygnał i zobacz ocenę firmy oraz następny krok.",
      zakladki: PRZYKLADY.sprzedaz,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      drugiDowod:
        "Do 11.12.2026 system dał handlowcom 967 firm, a ponad 50 osób pracuje na nich w jednym panelu. Podobny bot szuka przetargów dla zakładu recyklingu.",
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
        zdjecie: { src: "/images/opinie/arek-skuza.jpg", alt: "Zdjęcie: Arek Skuza" },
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
  karty: [
    {
      rodzaj: "film",
      tytul: "Zamówienia z SMS-a i maila, odpowiedzi dla klientów",
      plakietka: "Zbudowany dla dystrybutora napojów, oddany 04.11.2026",
      problem:
        "Klienci zamawiają SMS-em i mailem, a ktoś w biurze przepisuje to do programu i odpisuje na pytania o ceny.",
      rozwiazanie:
        "System składa zamówienie z produktów z Twojej kartoteki i dopytuje klienta o braki. Do programu trafia dopiero po jego potwierdzeniu.",
      efekt: "Zamówienie trafia do programu bez przepisywania, a Ty możesz sprawdzić każdą rozmowę z klientem.",
      czegoNieZrobi: [
        "Nie da rabatu i nie potwierdzi terminu, którego nie ustaliłeś.",
        "Nie podmieni produktu bez pytania. Reklamację przekaże człowiekowi.",
      ],
      warunki: ["O dostępności mówi, gdy podłączymy Twój stan magazynu."],
      wyroznienie: { rodzaj: "wiersz", tekst: "Zamówienie dopiero po „tak” klienta", ikona: "koszyk" },
      film: filmSystemu("operacje"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Wiadomość klienta staje się zamówieniem",
      opis: "Wybierz wiadomość i zobacz zamówienie, które system z niej złożył.",
      zakladki: PRZYKLADY.zamowienia,
      plakietkaWspolna: PLAKIETKA_POKAZU_PRZED_STARTEM,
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
  karty: [
    {
      rodzaj: "film",
      tytul: "Dokumenty i maile bez przepisywania",
      plakietka: "Działa w zakładzie recyklingu od kwietnia 2026",
      problem:
        "Ktoś codziennie przepisuje dokumenty z maili i odpisuje na te same pytania. Gdy ma urlop, wszystko czeka.",
      rozwiazanie:
        "System czyta dokument z maila albo ze skanu i wpisuje dane do Twojego programu. Na powtarzalne maile przygotowuje szkic odpowiedzi.",
      efekt: "Dane są w programie bez przepisywania. U klienta 325 dokumentów przyjęcia od kwietnia do grudnia 2026.",
      czegoNieZrobi: [
        "Nie zgaduje nieczytelnych pól. Oznacza je do sprawdzenia.",
        "Nie wyśle maila o pieniądzach ani reklamacji bez Twojej zgody.",
      ],
      warunki: [
        "Gdy Twój program nie ma połączenia, dane trafiają do pliku importu albo arkusza.",
        "Odpowiedź przygotowuje jako szkic. Sam wysyła tylko te maile, które wskażesz.",
      ],
      wyroznienie: { rodzaj: "liczba", tekst: "325" },
      film: filmSystemu("logistyka"),
    },
    {
      rodzaj: "przyklad",
      tytul: "Dokument z maila trafia do arkusza",
      opis: "Wybierz dokument i zobacz pola, które system z niego odczytał.",
      zakladki: PRZYKLADY.logistyka,
      plakietkaWspolna: PLAKIETKA_POKAZU,
      // Warunek Arka ze statusu 14.12: z tekstu nie da się wywnioskować klienta. Dokładna liczba plików, miesiąc
      // i „dokumentacja techniczna” wskazywały jeden projekt, więc zdanie opisuje archiwa u klientów (dwa wdrożenia).
      drugiDowod: "U klientów system porządkuje też całe archiwa, w tym liczące tysiące plików: każdy plik dostaje nazwę i swoje miejsce.",
    },
    {
      rodzaj: "opinia",
      opinia: {
        zrodlo: "google",
        tekst: "Szybko reaguje na zgłaszane problemy i sprawnie wprowadza zmiany w działających workflow.",
        podpis: "Dawid Kar · ★★★★★ · opinia w Google",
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

// Film „Jak wygląda współpraca” (56,6 s, lektor, napisy wypalone; zaakceptowany przez Bartka 10.12). Tylko kadr 16:9,
// jak filmy systemów: sekcja Współpraca stoi w zwykłym kontenerze, nie na pełną szerokość jak hero, więc ramka 16:9
// wypełnia kontener także na telefonie, a kadr 9:16 nie miałby gdzie urosnąć (pliku 9:16 nie ma w repozytorium).
// Przyrostek `-v2` jak przy reszcie serii (pole `wersja` w pomiarze GA4).
const FILM_WSPOLPRACY: Film | null = {
  src: "/wideo/wspolpraca/wspolpraca-v2-169.mp4",
  poster: "/wideo/wspolpraca/wspolpraca-v2-169-plakat.webp",
  napisy: "/wideo/wspolpraca/wspolpraca-v2.vtt",
};

const WSPOLPRACA = {
  h2: "Budujemy kolejne systemy w Twojej firmie i opiekujemy się każdym",
  lead: "Na start wybierasz jeden proces, a my budujemy system i po odbiorze pilnujemy, żeby działał. Ty decydujesz, technika i pilnowanie są po naszej stronie.",
  film: {
    plik: FILM_WSPOLPRACY,
    podpis: "Film: jak wygląda współpraca, 57 s",
    // Ta sama plakietka jest wypalona w kadrze, ale na telefonie ma tam ok. 5 px (QA 10.12), więc stoi też nad filmem.
    plakietka: "Wzory dokumentów, dane przykładowe",
    // Komponent ramki filmu sam dokleja „Odtwórz film: ”, więc tu tylko nazwa filmu (QA 10.12: podwójny prefiks).
    odtworz: "jak wygląda współpraca",
  },
  etykietaTy: "Ty",
  kroki: KROKI_WSPOLPRACY,
  // Jedyny link z zaznaczoną odpowiedzią „Nie wiem, od czego zacząć” po usunięciu kafli wejść (01.12).
  mapaLink: "Nie wiesz, od czego zacząć? Zacznij od Mapy AI",
  // Pod trzema krokami (21.12): kto czyta o współpracy, pyta o czas, dane i programy. Tekst to H1 strony /jak-pracujemy
  // (jak-pracujemy.ts zależy od tego pliku, więc tu literał; zgodność pilnuje jak-pracujemy.test.ts).
  linkJakPracujemy: { tekst: "Jak pracujemy: czas wdrożenia, model AI, dane i programy", href: "/jak-pracujemy" },
  // Liczby z dawnego akapitu dowodu (bez „stan na”, uwaga Bartka 01.12).
  dowod: [
    { liczba: "9", podpis: "systemów uruchomiliśmy u jednego klienta od grudnia 2025" },
    { liczba: "8", podpis: "firm, dla których zbudowaliśmy co najmniej dwa systemy" },
  ],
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
    "Z Microsoft 365 system łączy się przez SharePointa i widzi tylko to, czego potrzebuje.",
} as const;

// Kolejność kart w rzędzie z tekstów: opinia Marcina pierwsza (decyzja Bartka 08.12, zmiana z 30.11 gdzie pierwszy był Arek),
// Paweł i CreativeDanceRumia nie stoją obok siebie.
const OPINIE_KARTY_PELNE = [
  {
    zrodlo: "google",
    tekst:
      "Polecam LessManual – Agencję Automatyzacji AI! Zleciliśmy im automatyzację procesów na naszych mediach społecznościowych i efekt przerósł oczekiwania. Wszystko zostało świetnie pospinane: publikacje, powiadomienia, przekazywanie zadań i szybkie reakcje na wiadomości działają praktycznie „same”. Największy plus? To, co wcześniej zajmowało nam długie godziny, teraz trwa dosłownie chwilę.",
    podpis: "Marcin Pietrasik · ★★★★★",
    // Zdjęcie profilu z wizytówki Google (01.12): to logo firmy autora, nie twarz.
    zdjecie: { src: "/images/opinie/marcin-pietrasik.jpg", alt: "Zdjęcie profilu Google: Marcin Pietrasik" },
  },
  {
    zrodlo: "linkedin",
    oryginal:
      "Focus. Precision. Excellent time management, and AI agents' knowledge are what make Bartek an exceptional architect and engineer.",
    tlumaczenie:
      "Skupienie. Precyzja. Doskonałe zarządzanie czasem i wiedza o agentach AI sprawiają, że Bartek jest wyjątkowym architektem i inżynierem.",
    podpis: "Arek Skuza, CEO and boards advisor on AI Powered Growth · rekomendacja na LinkedIn",
    zdjecie: { src: "/images/opinie/arek-skuza.jpg", alt: "Zdjęcie: Arek Skuza" },
  },
  {
    zrodlo: "google",
    tekst:
      "Bartek wykazuje się dużą samodzielnością i dobrą orientacją w automatyzacjach oraz integracjach systemowych. Szybko reaguje na zgłaszane problemy i sprawnie wprowadza zmiany w działających workflow. Współpraca przebiega konkretnie i technicznie na dobrym poziomie.",
    podpis: "Dawid Kar · ★★★★★",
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
// Marcin pierwszy w obu wariantach (decyzja Bartka 08.12), Arek drugi.
const KOLEJNOSC_BEZ_REFERENCJI = ["Marcin", "Arek", "Dawid", "Paweł", "Maciej", "CreativeDanceRumia"];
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
  // Etykieta gwiazdek dla czytnika ekranu (wszystkie opinie na stronie mają 5 gwiazdek).
  etykietaOceny: "Ocena 5 z 5",
  karty: OPINIE_KARTY,
} as const;

const FORMULARZ = {
  h2: "Umów rozmowę o systemie dla Twojej firmy",
  linia:
    "7 krótkich pytań. Po nich wybierasz termin rozmowy z Bartkiem albo Bartek odpisuje Ci mailem, a po rozmowie dostajesz na piśmie pierwszy krok z ceną.",
  // R1 (decyzja Bartka 08.12): obietnica czasu odpowiedzi stoi obok formularza, bo dotyczy też firm bez kalendarza.
  // Zdanie o limicie firm przeniesione z usuniętego wezwania końcowego (09.12): to jedyne miejsce strony głównej z tym faktem.
  // 12.12 (E3, decyzja Bartka): pierwszą odpowiedź pisze agent w kilka minut; gdy agent stoi dłużej niż do końca dnia,
  // to zdanie wraca do wersji „Bartek odpisuje na zgłoszenia w ciągu 1 dnia roboczego.” (PLAN-X10, wycofanie agenta).
  odpowiedz:
    "Pierwszą odpowiedź dostajesz mailem w kilka minut, a Bartek odzywa się osobiście w ciągu 1 dnia roboczego. Przyjmujemy maksymalnie 4 nowe firmy miesięcznie.",
  imie: "Bartłomiej Chudzik",
  rola: "Założyciel LessManual",
  opis: "Jestem Bartek, założyciel LessManual. Od 2017 do 2025 roku organizowałem transport w firmach logistycznych i produkcyjnych, od dyspozytora po specjalistę. Dlatego zaczynam od Twojego procesu i liczb. Pierwszą rozmowę prowadzę sam i sam spisuję po niej zakres.",
  // Zamiennik opisu, nie renderowany.
  opisTrzeciaOsoba:
    "Od 2017 do 2025 roku pracował w transporcie i logistyce, od dyspozytora po specjalistę. Każdą pierwszą rozmowę prowadzi sam i sam spisuje po niej zakres.",
} as const;

// Zdanie o cenie jest jedno dla FAQ i mostu z bloga (src/content/blog-most.ts), żeby zmiana kwoty zmieniała oba miejsca.
export const CENA_PIERWSZEGO_SYSTEMU = "Pierwszy system zwykle kosztuje od kilkunastu tys. zł netto.";

const FAQ = {
  h2: "Pytania, które słyszymy przed pierwszą rozmową",
  pytania: [
    // Jedna cena na stronie i blogu (decyzja Bartka 12.12, plan x10 pkt 3): to samo zdanie co przy pytaniu o budżet w formularzu.
    {
      id: "koszt",
      q: "Ile kosztuje pierwszy system?",
      a: `${CENA_PIERWSZEGO_SYSTEMU} Zakres i cenę każdego etapu dostajesz na piśmie po rozmowie, przed startem prac. Jeśli nie wiesz, od czego zacząć, możesz zacząć od Mapy AI firmy, którą w całości odliczamy od pierwszego wdrożenia.`,
    },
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
    // Cel linku „Mapa AI firmy” w stopce (uwaga Bartka 10.12: link prowadził do samego linku we Współpracy, bez wyjaśnienia).
    // Treść z ekranu formularza (formularz.ts, droga „wcześnie”), więc strona mówi o Mapie wszędzie tym samym zdaniem.
    {
      id: "mapa-ai",
      q: "Czym jest Mapa AI firmy?",
      a: "To pełny obraz Twojej firmy i plan systemów na kwartał i rok, gdy nie wiesz, od którego procesu zacząć. Cenę podajemy na piśmie po rozmowie i w całości odliczamy ją od pierwszego wdrożenia. Żeby zacząć, zaznacz w formularzu „Nie wiem, od czego zacząć”.",
    },
    // Lejek wariant B (18.12): pytanie o ocenę jednej pracy zaraz po Mapie, żeby różnica była widoczna obok siebie.
    // Link wewnętrzny do strony pod GEO (SCIEZKA_OCENY_PROCESU; ocena-procesu.ts importuje ten plik, więc tu literał).
    {
      id: "ocena-pracy",
      q: "Skąd mam wiedzieć, czy moją pracę da się oddać AI?",
      a: "Sprawdź ją w ocenie jednej pracy, przyciskiem „Sprawdź swoją pracę”: opisujesz pracę i od razu widzisz, czy system przejmie ją w całości, w części, czy lepiej jej nie ruszać. Ocena pyta, ile osób przy niej pracuje, ile godzin tygodniowo zajmuje i w jakich programach się dzieje, a w wyniku pokazuje też, gdzie musi zostać człowiek. To co innego niż Mapa AI firmy: ocena dotyczy jednej pracy i jest bez opłat, a Mapa jest płatna i obejmuje całą firmę.",
      link: { tekst: "Jak sprawdzić, czy proces nadaje się do AI", href: "/czy-proces-nadaje-sie-do-ai" },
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
    // R6 B1 (10.12): fraza „agencja AI” (231 wyświetleń w 3 miesiące) w nagłówku strony głównej. Odpowiedź ze zdań,
    // które już stoją na stronie (hero, „inna-firma”, Współpraca), bez nowych obietnic i liczb.
    {
      id: "agencja-ai",
      q: "Czym różnicie się od agencji AI?",
      a: "Gotowych rozwiązań nie sprzedajemy. Budujemy system pod programy, na których pracuje Twoja firma, i opiekujemy się nim po wdrożeniu. Efekt zapisujemy liczbą przed startem, a jeśli system go nie daje, poprawiamy go na nasz koszt.",
    },
    {
      id: "obietnica",
      q: "Czego nie obejmuje obietnica efektu?",
      a: "Obietnica dotyczy efektu zapisanego przed startem i mierzonego tak, jak go zapisaliśmy. Zmiana zakresu po akceptacji to nowa wycena. Nie obejmuje skutków braku danych, dostępów albo decyzji po Twojej stronie w uzgodnionym terminie ani kosztów narzędzi i chmury.",
    },
  ],
} as const;

const CTA = {
  pasek: "Umów rozmowę z Bartkiem",
} as const;

const STOPKA = {
  zdanie: "LessManual buduje systemy AI szyte na miarę firm od 10 do 100 osób i opiekuje się nimi po wdrożeniu.",
  naglowki: { dzialy: "Działy", systemy: "Systemy", wspolpraca: "Współpraca", kontakt: "Kontakt" },
  // Pole `dzial` buduje link `/#system-<id>` (stary `/#dzial-<id>` dalej działa), który działa też spoza strony głównej.
  dzialy: [
    { label: NAZWY.telefony, dzial: "telefony" },
    { label: NAZWY.marketing, dzial: "marketing" },
    { label: NAZWY.sprzedaz, dzial: "sprzedaz" },
    { label: NAZWY.zamowienia, dzial: "zamowienia" },
    { label: NAZWY.logistyka, dzial: "logistyka" },
  ] as const satisfies readonly { label: string; dzial: DzialId }[],
  // Podstrony systemów (R2-SEO P0-1): cztery opisy linkowane z każdej strony przez stopkę. Ich nazwy to H1 podstron
  // (QA 10.12 runda 2, wada 4), więc SiteFooter bierze je z SYSTEM_PAGES; tu stoi tylko link do indeksu.
  wszystkieSystemy: { label: "Wszystkie systemy", href: "/systemy" },
  // Etykieta i cel w jednym obiekcie, żeby liczba linków nie rozjechała się z liczbą etykiet.
  wspolpraca: [
    { label: "Jak pracujemy", href: "/jak-pracujemy" },
    { label: "Mapa AI firmy", href: "/#pytanie-mapa-ai" },
    // Plan GEO CMO 18.12 (4.4): strona pod intencję „czy proces nadaje się do AI” potrzebuje linku z każdej strony,
    // a z niej prowadzi przycisk do oceny na ocena.lessmanual.ai. Ścieżka jak SCIEZKA_OCENY_PROCESU (ocena-procesu.ts
    // importuje ten plik, więc tu literał; zgodność pilnuje ocena-procesu.test.ts).
    { label: "Czy proces nadaje się do AI", href: "/czy-proces-nadaje-sie-do-ai" },
    // R6 P2 (10.12): /faq i /kontakt dostają link ze stopki, bo żadna strona do nich nie linkowała.
    { label: "Pytania", href: "/faq" },
    { label: "Kim jesteśmy", href: "/o-nas" },
    { label: "Blog", href: "/blog" },
    { label: "Narzędzia", href: "/narzedzia" },
    { label: "Kontakt", href: "/kontakt" },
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

// Jednoliterowe spójniki dostają twardą spację w jednym miejscu (uwaga Bartka 09.12: „o” i „w” na końcu linii).
export const HOME_V4 = utwardz({
  nav: NAV,
  hero: HERO,
  przejscie: PRZEJSCIE,
  efekty: EFEKTY,
  dzialy: DZIALY_SEKCJA,
  wspolpraca: WSPOLPRACA,
  bezpieczenstwo: BEZPIECZENSTWO,
  opinie: OPINIE,
  formularz: FORMULARZ,
  faq: FAQ,
  cta: CTA,
  stopka: STOPKA,
} as const);

// Opinia pokazywana w dziale (karta „Opinia”) albo null, gdy dział jej nie ma: Telefony bez referencji Bartosza,
// Operacje bez opinii Pawła (flagi-tresci.ts). Widok działu zamiast pustej karty pomija wtedy zakładkę Opinia.
export function opiniaDzialu(id: DzialId): Opinia | null {
  const karty: readonly Karta[] = HOME_V4.dzialy.lista[id].karty;
  for (const karta of karty) if (karta.rodzaj === "opinia") return karta.opinia;
  return null;
}
