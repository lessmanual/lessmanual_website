// Warstwa danych Fali 2: 7 prawdziwych Case Studies (/wdrozenia), strona naszego AI-OS
// (/ai-os-jak-pracujemy-codziennie) oraz 4 uczciwe porównania „X vs Y” (/porownanie).
// Źródła faktów: materialy/cto/strona-2027/fala1-cso/01-katalog-prawdy.md (stan 02.01.2027,
// w tym pisemna zgoda Arka z 15.12.2026 na anonimowe dane 967 firm / 50+ osób bez nazwy i branży)
// oraz materialy/cto/strona-2027/fala1-cmo/01-mapa-intencji-fala2.md.
// Przed pisemną zgodą klientów opisujemy wyłącznie branżę i zweryfikowane liczby produkcyjne (lub NDA).

import { SITE_URL } from "@/content/site";
import { utwardz } from "@/lib/twarde-spacje";

export const DATA_FALA2 = "2027-01-01";

export type EtykietaPrawdy =
  | "Działa u klientów"
  | "Pracuje u nas codziennie"
  | "Zbudujemy na Twoich danych"
  | "Porównanie z jawnymi kryteriami";

export type LiczbaKpi = {
  wartosc: string;
  etykieta: string;
  okres: string;
};

export type KrokSystemu = {
  numer: string;
  tytul: string;
  opis: string;
};

export type MetrykaProdukcyjna = {
  fakt: string;
  wartosc: string;
  okres: string;
};

export type LinkPowiazany = {
  tytul: string;
  href: string;
  etykieta: string;
};

export type CaseStudyItem = {
  slug: string;
  path: string;
  url: string;
  metaTitle: string;
  metaDescription: string;
  etykietaPrawdy: "Działa u klientów";
  branza: string;
  okres: string;
  krotkiTytul: string;
  h1: string;
  pierwsze50Slow: string;
  kluczoweLiczby: readonly LiczbaKpi[];
  coBolaloPrzed: {
    naglowek: string;
    wstep: string;
    punkty: readonly string[];
    cytat?: string;
  };
  jakDzialaWewnatrz: {
    naglowek: string;
    wstep: string;
    kroki: readonly KrokSystemu[];
    uwaga: string;
  };
  twardeLiczby: {
    naglowek: string;
    metryki: readonly MetrykaProdukcyjna[];
    czegoNieZrobiNaglowek: string;
    czegoNieZrobi: readonly string[];
    podsumowanieUczciwe: string;
  };
  cta: {
    naglowek: string;
    opis: string;
    nota: string;
  };
  powiazane: readonly LinkPowiazany[];
};

export type SystemAiOs = {
  id: string;
  nazwa: string;
  rytm: string;
  coRobi: string;
  liczby: readonly string[];
};

export type AiOsPageData = {
  path: string;
  url: string;
  metaTitle: string;
  metaDescription: string;
  okruszek: string;
  etykietaPrawdy: "Pracuje u nas codziennie";
  h1: string;
  pierwsze50Slow: string;
  kluczoweLiczby: readonly LiczbaKpi[];
  systemyNaglowek: string;
  systemyWstep: string;
  systemy: readonly SystemAiOs[];
  bramkaNaglowek: string;
  bramkaWstep: string;
  bramkaZasady: readonly { tytul: string; opis: string }[];
  cta: {
    naglowek: string;
    opis: string;
    nota: string;
  };
  powiazane: readonly LinkPowiazany[];
};

export type KryteriumPorownania = {
  kryterium: string;
  opcjaA: string;
  opcjaB: string;
};

export type PorownanieItem = {
  slug: string;
  path: string;
  url: string;
  metaTitle: string;
  metaDescription: string;
  etykietaPrawdy: "Porównanie z jawnymi kryteriami";
  krotkiTytul: string;
  h1: string;
  pierwsze50Slow: string;
  opcjaA: {
    nazwa: string;
    krotkaNazwa: string;
    podsumowanie: string;
  };
  opcjaB: {
    nazwa: string;
    krotkaNazwa: string;
    podsumowanie: string;
  };
  kryteriaNaglowek: string;
  kryteria: readonly KryteriumPorownania[];
  wadyNaglowek: string;
  wadyWstep: string;
  wadyOpcjiA: {
    tytul: string;
    punkty: readonly string[];
  };
  wadyOpcjiB: {
    tytul: string;
    punkty: readonly string[];
  };
  decyzjaNaglowek: string;
  kiedyWybracA: {
    tytul: string;
    punkty: readonly string[];
  };
  kiedyWybracB: {
    tytul: string;
    punkty: readonly string[];
  };
  kiedyPolaczyc: {
    tytul: string;
    opis: string;
  };
  przykladZPraktyki: {
    tytul: string;
    opis: string;
  };
  cta: {
    naglowek: string;
    opis: string;
    nota: string;
  };
  powiazane: readonly LinkPowiazany[];
};

export const WDROZENIA_INDEX_RAW = {
  path: "/wdrozenia",
  url: `${SITE_URL}/wdrozenia`,
  metaTitle: "Wdrożenia systemów AI: 7 przykładów z produkcji | LessManual",
  metaDescription:
    "Siedem prawdziwych wdrożeń AI: wyszukiwarka 967 firm dla 50+ handlowców (NDA), dokumenty PZ, spedycja TIMOCOM, przetargi B2B oraz treści SEO.",
  okruszek: "Wdrożenia",
  etykietaPrawdy: "Działa u klientów" as const,
  h1: "Wdrożenia systemów AI, które pracują w firmach na co dzień",
  lead: "Pokazujemy wyłącznie systemy uruchomione na produkcji ze zweryfikowanymi liczbami z 2026 roku i uczciwą listą ograniczeń. Nazwy firm publikujemy dopiero po pisemnej zgodzie właścicieli, a wdrożenie objęte umową NDA opisujemy wyłącznie anonimowo, bez nazwy i branży klienta.",
  zasadaNaglowek: "Jak czytać te liczby",
  zasadaTekst:
    "Przy każdym wdrożeniu podajemy dokładny okres pomiaru i piszemy wprost, czego system nie robi. Nie dopisujemy szacowanych godzin oszczędności, jeśli klient nie zmierzył wcześniej ręcznego czasu pracy.",
  cta: {
    naglowek: "Chcesz sprawdzić, czy podobny system zadziała u Ciebie?",
    opis: "Zaczynamy od rozmowy o jednym procesie, który dziś zabiera najwięcej ręcznej pracy. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto, a zakres i efekt spisujemy przed startem.",
    nota: "Formularz przed rozmową zajmuje około 2 minut.",
  },
};

export const POROWNANIE_INDEX_RAW = {
  path: "/porownanie",
  url: `${SITE_URL}/porownanie`,
  metaTitle: "Porównania rozwiązań AI: uczciwe X vs Y | LessManual",
  metaDescription:
    "Cztery uczciwe porównania dla właścicieli firm 10-100 osób: system AI na miarę czy chatbot, agencja czy programista, agent AI czy reguły, AI czy etat.",
  okruszek: "Porównania",
  etykietaPrawdy: "Porównanie z jawnymi kryteriami" as const,
  h1: "Uczciwe porównania opcji AI przed podjęciem decyzji",
  lead: "Zamiast pisać, że nasze rozwiązanie zawsze wygrywa, zestawiamy konkretne drogi według jawnych kryteriów. W każdym porównaniu pokazujemy wady obu stron, także tam, gdzie sami odradzamy system na miarę.",
  cta: {
    naglowek: "Nie wiesz, która droga ma sens w Twojej firmie?",
    opis: "Podczas rozmowy sprawdzimy skalę procesu, programy w firmie i koszt ewentualnej pomyłki. Jeśli prostsze narzędzie albo etat będzie lepszym wyborem, powiemy Ci to wprost.",
    nota: "Bez zobowiązań i bez ofert z zaskoczenia. Formularz zajmuje około 2 minut.",
  },
};

const CASE_STUDIES_RAW: readonly Omit<CaseStudyItem, "path" | "url">[] = [
  {
    slug: "wyszukiwarka-firm-dla-50-handlowcow",
    metaTitle: "Wyszukiwarka firm B2B: 967 firm dla 50+ osób | LessManual",
    metaDescription:
      "Codzienna wyszukiwarka firm B2B u klienta pod NDA: 967 firm z powodem kontaktu i ponad 50 handlowców w jednym panelu od 12.10.2026.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Zespół sprzedaży B2B (klient pod NDA)",
    okres: "Od 12 października 2026",
    krotkiTytul: "Wyszukiwarka firm B2B dla 50+ handlowców",
    h1: "967 firm z powodem do rozmowy: codzienny panel dla ponad 50 handlowców",
    pierwsze50Slow:
      "U klienta pod NDA wdrożyliśmy codzienną wyszukiwarkę firm B2B dla zespołu sprzedaży. Od 12 października do 11 grudnia 2026 system dostarczył handlowcom 967 firm z powodem do rozmowy, briefem przed kontaktem, osobą decyzyjną ze źródłem i danymi z rejestrów. Ponad 50 osób pracuje na tych sprawach w jednym panelu.",
    kluczoweLiczby: [
      { wartosc: "967 firm", etykieta: "z powodem do rozmowy przekazanych handlowcom", okres: "12.10 - 11.12.2026" },
      { wartosc: "50+ osób", etykieta: "pracuje codziennie na tych sprawach w jednym panelu", okres: "od 12.10.2026" },
      { wartosc: "Codziennie", etykieta: "skan rejestrów, przetargów, ogłoszeń i stron firm", okres: "od 12.10.2026" },
      { wartosc: "Ze źródłem", etykieta: "każda firma z sygnałem, briefem i osobą decyzyjną", okres: "klient pod NDA" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało przed wdrożeniem",
      wstep:
        "Duży zespół sprzedaży tracił czas na ręczne szukanie firm i zimne telefony bez wyraźnego powodu rozmowy, a ważne sygnały z rynku uciekały.",
      punkty: [
        "Handlowcy dzwonili do firm z ogólnych list z internetu, bez konkretnego powodu kontaktu i bez wiedzy o bieżących zmianach w firmie.",
        "O inwestycji, przetargu albo nowej potrzebie potencjalnego klienta zespół dowiadywał się za późno.",
        "Ręczne sprawdzanie rejestrów, statusu VAT, sprawozdań finansowych i wyszukiwanie osoby decyzyjnej przed każdą rozmową zabierało godziny pracy całego zespołu.",
      ],
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak działa system w środku",
      wstep:
        "System codziennie sam zbiera i weryfikuje sygnały z publicznych źródeł, a handlowcom podaje gotową kartę firmy w jednym wspólnym panelu.",
      kroki: [
        {
          numer: "01",
          tytul: "Codzienny skan źródeł pod profil klienta",
          opis: "System codziennie sprawdza rejestry, przetargi, ogłoszenia i strony firm pod sygnały z profilu klienta, pomijając firmy spoza kryteriów.",
        },
        {
          numer: "02",
          tytul: "Powód kontaktu i brief przed rozmową",
          opis: "Dla każdej zakwalifikowanej firmy powstaje krótki powód rozmowy ze źródłem oraz brief przygotowujący handlowca do pierwszego kontaktu.",
        },
        {
          numer: "03",
          tytul: "Osoba decyzyjna i dane z rejestrów o finansach",
          opis: "Karta zawiera kontakt do osoby decyzyjnej ze źródłem oraz informacje z rejestrów: status VAT, ostatnie sprawozdanie, upadłość albo restrukturyzację.",
        },
        {
          numer: "04",
          tytul: "Jeden wspólny panel dla ponad 50 osób",
          opis: "Ponad 50 osób z zespołu sprzedaży pracuje codziennie na tych samych, uporządkowanych kartach w jednym panelu, z automatycznym wykluczaniem wskazanych firm.",
        },
      ],
      uwaga:
        "System działa codziennie u klienta pod NDA od 12 października 2026. Z uwagi na poufność umowy nie ujawniamy nazwy, branży ani danych wewnętrznych klienta.",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby z produkcji",
      metryki: [
        { fakt: "Firmy dostarczone handlowcom z powodem do rozmowy", wartosc: "967 firm", okres: "12.10 - 11.12.2026" },
        { fakt: "Skala codziennego użycia w zespole sprzedaży", wartosc: "ponad 50 osób w jednym panelu", okres: "od 12.10.2026" },
        { fakt: "Tryb pracy systemu", wartosc: "działa codziennie u klienta pod NDA", okres: "od 12.10.2026" },
        { fakt: "Zakres każdej karty firmy w panelu", wartosc: "powód kontaktu, brief, osoba decyzyjna ze źródłem, dane z rejestrów", okres: "każda sprawa" },
        { fakt: "Kontrola rejestrów finansowych przed kontaktem", wartosc: "status VAT, ostatnie sprawozdanie, upadłość/restrukturyzacja", okres: "każda sprawa" },
      ],
      czegoNieZrobiNaglowek: "Czego system nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "Nie doda firmy bez potwierdzonego sygnału i bez wyraźnego źródła.",
        "Nie pokaże firm z listy wykluczeń wskazanej przez klienta.",
        "Nie prowadzi rozmów i nie zamyka sprzedaży za handlowca: daje powód kontaktu i pełny brief, a wynik zależy od pracy zespołu sprzedaży.",
      ],
      podsumowanieUczciwe:
        "Zamiast zimnych list bez kontekstu zespół ponad 50 handlowców codziennie dostaje w jednym panelu sprawdzone firmy z konkretnym powodem rozmowy i danymi z rejestrów.",
    },
    cta: {
      naglowek: "Twój zespół sprzedaży traci czas na ręczny research firm?",
      opis: "Dobierzemy źródła sygnałów do Twojej branży i pokażemy na próbce firm, jakie karty trafią do handlowców. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Formularz przed rozmową zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Monitoring przetargów i okazji sprzedażowych dla handlowców", href: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi", etykieta: "Moduł" },
      { tytul: "310 spraw sprzedażowych i przetargów w zakładzie recyklingu", href: "/wdrozenia/panel-spraw-i-przetargow-dla-handlowcow", etykieta: "Case study" },
      { tytul: "Policz zwrot z automatyzacji researchu leadów B2B", href: "/narzedzia/kalkulator-zwrotu", etykieta: "Kalkulator" },
    ],
  },
  {
    slug: "odczyt-dokumentow-i-przywozy-recykling",
    metaTitle: "Odczyt dokumentów PZ i przywozy w recyklingu | LessManual",
    metaDescription:
      "330 dokumentów PZ (1 019 pozycji), 25 awizacji, 19 przyjęć, 476 testów i 25 pism w archiwum. Wdrożenie 3 połączonych systemów w zakładzie recyklingu.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Zakład recyklingu (11-50 osób)",
    okres: "Kwiecień - grudzień 2026",
    krotkiTytul: "Odczyt dokumentów PZ i przywozy",
    h1: "Jak zakład recyklingu zautomatyzował dokumenty PZ, przywozy i archiwum pism",
    pierwsze50Slow:
      "W polskim zakładzie recyklingu wdrożyliśmy trzy połączone systemy operacyjne: odczyt dokumentów przyjęcia z maila, harmonogram awizacji przywozów oraz archiwum skanów korespondencji. Od kwietnia do grudnia 2026 system wpisał 330 dokumentów PZ (1 019 pozycji), obsłużył 25 awizacji i automatycznie odrzucił 6 duplikatów pism. Brakujące pola zawsze kieruje do człowieka.",
    kluczoweLiczby: [
      { wartosc: "330 PZ", etykieta: "1 019 pozycji wpisanych bez błędu", okres: "23.04 - 11.12.2026" },
      { wartosc: "25 awizacji", etykieta: "19 przyjętych na zakład w 1. etapie", okres: "27.11 - 29.12.2026" },
      { wartosc: "20 dni", etykieta: "od podpisu zamówienia (15 dni budowy)", okres: "listopad 2026" },
      { wartosc: "476 testów", etykieta: "i 25 pism uporządkowanych w archiwum", okres: "X - XII 2026" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało przed wdrożeniem",
      wstep:
        "Codzienna praca zakładu opierała się na ręcznym przepisywaniu tych samych danych między Subiektem, arkuszami rozliczeń handlowców, telefonem i folderami skanów.",
      punkty: [
        "Dokumenty przyjęcia zewnętrznego (PZ) z Subiekta trzeba było ręcznie przepisywać do osobnych arkuszy rozliczeń dla każdego handlowca.",
        "Awizacje dostaw szły przez stary program oderwany od codziennego harmonogramu, a właściciel musiał osobiście pilnować przywozów.",
        "Handlowiec, logistyka i magazyn nie mieli jednego widoku, co przyjeżdża danego dnia i które dostawy nadal czekają na potwierdzenie przyjęcia.",
        "Pisma papierowe i skany dla dwóch spółek trzeba było ręcznie nazywać, sprawdzać pod kątem duplikatów i odkładać do właściwych folderów.",
      ],
      cytat: "„System sprawdza się w codziennej pracy” (odbiór 1. etapu systemu przywozów, grudzień 2026).",
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak działa system w środku",
      wstep:
        "Zamiast jednej wielkiej przebudowy połączyliśmy trzy lekkie moduły wokół istniejącej skrzynki mailowej, arkuszy i chmury firmy.",
      kroki: [
        {
          numer: "01",
          tytul: "Dokument PZ trafia na wyznaczony adres mailowy",
          opis: "Pracownik wysyła PDF tak jak wcześniej, a system wyciąga pozycje, wagi oraz ceny, przypisuje arkusz właściwego handlowca i sam dobiera plik po roku dokumentu.",
        },
        {
          numer: "02",
          tytul: "Handlowiec, logistyka i magazyn pracują w jednym panelu przywozów",
          opis: "Handlowiec zgłasza awizację, logistyka planuje transport i godzinę, a zakład potwierdza przyjęcie. System codziennie przypomina o dostawach bez wpisanego przyjęcia.",
        },
        {
          numer: "03",
          tytul: "Skan pisma wpada do automatycznego archiwum",
          opis: "System odczytuje nadawcę, spółkę i datę, nadaje spójną nazwę pliku, odkłada dokument w SharePoincie i sam odrzuca duplikaty.",
        },
        {
          numer: "04",
          tytul: "Wątpliwy przypadek wraca pytaniem do pracownika",
          opis: "Gdy w dokumencie brakuje danych albo skan jest nieczytelny, system nie zgaduje: zatrzymuje wpis i wysyła krótkie pytanie mailem do wyznaczonej osoby.",
        },
      ],
      uwaga:
        "Pierwszy etap systemu przywozów ruszył w 20 dni od podpisu zamówienia (15 dni samej budowy), a przed odbiorem przeszedł 476 testów oraz test obciążenia na 100 przywozach (1 643 żądania, 0 błędów).",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby z produkcji",
      metryki: [
        { fakt: "Dokumenty PZ wpisane przez system (status sukces)", wartosc: "330 PZ (1 019 pozycji)", okres: "23.04 - 11.12.2026" },
        { fakt: "Grudniowe dokumenty PZ wpisane do arkuszy", wartosc: "42 PZ", okres: "01.12 - 11.12.2026" },
        { fakt: "Skala całego roku w arkuszach rozliczeń zakładu", wartosc: "399 PZ i 2 633 t materiału", okres: "rok 2026" },
        { fakt: "Realne użycie systemu przywozów na zakładzie", wartosc: "25 awizacji, 19 przyjętych", okres: "27.11 - 29.12.2026" },
        { fakt: "Czas uruchomienia 1. etapu przywozów", wartosc: "20 dni od zamówienia (15 dni budowy)", okres: "listopad 2026" },
        { fakt: "Testy odbiorcze przywozów i test obciążenia", wartosc: "476 testów (1 643 żądania, 0 błędów)", okres: "grudzień 2026" },
        { fakt: "Testy automatyczne modułu PZ po aktualizacji na 2027", wartosc: "525 testów, 0 błędów", okres: "29.12.2026" },
        { fakt: "Archiwum korespondencji (dwie spółki)", wartosc: "25 pism (17 auto, 8 z potwierdzeniem, 6 duplikatów odrzuconych)", okres: "20.10 - 29.12.2026" },
      ],
      czegoNieZrobiNaglowek: "Czego system nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "Nie podajemy liczby zaoszczędzonych godzin przed i po wdrożeniu, bo zakład nie zmierzył wcześniej dokładnego czasu ręcznego przepisywania jednego PZ.",
        "W pierwszym etapie system przywozów nie łączy się fizycznie z wagą najazdową ani nie wystawia gotowego dokumentu PZ prosto w Subiekcie (to osobne, kolejne etapy po portalu dla klientów).",
        "System nie domyśla się brakujących wag, cen ani nazw kontrahentów: przy nieczytelnym skanie zawsze czeka na potwierdzenie człowieka.",
      ],
      podsumowanieUczciwe:
        "Zamiast obietnicy pełnej automatyzacji wszystkiego naraz, zakład dostał trzy działające etapy, które zdjęły ręczne przepisywanie i dały wspólny harmonogram dostaw bez zatrzymywania pracy magazynu.",
    },
    cta: {
      naglowek: "Masz w firmie ręczne przepisywanie dokumentów lub pilnowanie dostaw?",
      opis: "Pokaż nam kilka przykładowych PDF-ów albo arkuszy z ostatniego tygodnia. Sprawdzimy, od jakiego jednego etapu warto zacząć. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Wypełnij krótki formularz (około 2 minuty) i wybierz termin rozmowy.",
    },
    powiazane: [
      { tytul: "Od jednego procesu do 8 systemów w 12 miesięcy", href: "/wdrozenia/od-jednego-procesu-do-8-systemow-recykling", etykieta: "Case study" },
      { tytul: "Automatyzacja spedycji TIMOCOM i Trans.eu", href: "/wdrozenia/automatyzacja-spedycji-timocom-trans-eu", etykieta: "Case study" },
      { tytul: "Agent AI czy klasyczna automatyzacja?", href: "/porownanie/agent-ai-czy-klasyczna-automatyzacja", etykieta: "Porównanie" },
    ],
  },
  {
    slug: "automatyzacja-spedycji-timocom-trans-eu",
    metaTitle: "Automatyzacja spedycji TIMOCOM i Trans.eu | LessManual",
    metaDescription:
      "88 relacji co 5 minut, 344 824 przejrzane oferty z TIMOCOM, 100 alertów, 7 wygranych spraw i 6 ogłoszeń na Trans.eu w dwa tygodnie.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Spółka spedycyjno-transportowa (11-50 osób)",
    okres: "16 - 29 grudnia 2026",
    krotkiTytul: "Automatyzacja spedycji TIMOCOM i Trans.eu",
    h1: "344 tys. ofert z TIMOCOM w dwa tygodnie: automatyzacja w firmie spedycyjnej",
    pierwsze50Slow:
      "Dla firmy spedycyjnej zbudowaliśmy system, który co 5 minut skanuje giełdę TIMOCOM na 88 relacjach, liczy realny koszt trasy z paliwem i mytem oraz wysyła spedytorom tylko opłacalne ładunki. Od odbioru 16 grudnia do 29 grudnia 2026 przejrzał 344 824 oferty, wskazał 7 wygranych spraw i wystawia zlecenia na Trans.eu.",
    kluczoweLiczby: [
      { wartosc: "344 824", etykieta: "przejrzane nowe oferty z TIMOCOM", okres: "16.12 - 29.12.2026" },
      { wartosc: "88 relacji", etykieta: "skanowanych co 5 minut w godzinach pracy", okres: "grudzień 2026" },
      { wartosc: "7 wygranych", etykieta: "spraw ze 100 wysłanych alertów", okres: "16.12 - 29.12.2026" },
      { wartosc: "6 ogłoszeń", etykieta: "wystawionych jednym kliknięciem na Trans.eu", okres: "16.12 - 29.12.2026" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało przed wdrożeniem",
      wstep:
        "Praca spedytora na giełdzie ładunków była wyścigiem z czasem: dobre zlecenia znikały w kilka minut, zanim dało się policzyć ich realną opłacalność.",
      punkty: [
        "Spedytor musiał ręcznie odświeżać giełdę na dziesiątkach stałych tras i filtrować setki nieopłacalnych ogłoszeń.",
        "Przeliczanie stawki po koszcie paliwa i opłatach drogowych na kalkulatorze albo w arkuszu zajmowało cenne minuty przy każdej ofercie.",
        "Po wygraniu ładunku trzeba było ręcznie przepisywać te same parametry trasy, żeby wystawić zlecenie przewoźnikom na Trans.eu.",
      ],
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak działa system w środku",
      wstep:
        "System łączy stały monitoring giełdy z twardą kalkulacją kosztów trasy i szybkim wystawianiem wygranych ładunków, zostawiając negocjacje w rękach spedytora.",
      kroki: [
        {
          numer: "01",
          tytul: "Skan 88 stałych relacji co 5 minut",
          opis: "W godzinach pracy system pobiera nowe oferty ładunków z giełdy TIMOCOM na wszystkich zdefiniowanych korytarzach firmy.",
        },
        {
          numer: "02",
          tytul: "Automatyczna kalkulacja kosztu trasy i marży",
          opis: "Dla każdej oferty liczy szacunkowy koszt przejazdu na podstawie aktualnych cen paliwa z biuletynu Komisji Europejskiej oraz taryf myta.",
        },
        {
          numer: "03",
          tytul: "Alert mailowy tylko dla opłacalnych ładunków",
          opis: "Spedytor nie przegląda tysięcy odrzuconych ofert: dostaje mailem gotową kartę wyłącznie tych ładunków, które spełniają próg opłacalności.",
        },
        {
          numer: "04",
          tytul: "Wystawienie wygranego ładunku na Trans.eu jednym kliknięciem",
          opis: "Gdy spedytor zamknie sprawę jako wygraną, system przenosi parametry ładunku i publikuje ogłoszenie dla przewoźników na Trans.eu.",
        },
      ],
      uwaga:
        "Moduł monitoringu TIMOCOM ruszył na produkcji 30 listopada 2026, a całość z wystawianiem na Trans.eu została odebrana przez klienta 16 grudnia 2026.",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby z produkcji",
      metryki: [
        { fakt: "Skala stałego monitoringu", wartosc: "88 relacji co 5 minut", okres: "grudzień 2026" },
        { fakt: "Przejrzane nowe oferty na giełdzie TIMOCOM", wartosc: "344 824 oferty", okres: "16.12 - 29.12.2026" },
        { fakt: "Wysłane maile z wybranymi, opłacalnymi ładunkami", wartosc: "100 alertów do spedytorów", okres: "16.12 - 29.12.2026" },
        { fakt: "Sprawy zamknięte przez spedytorów jako wygrane", wartosc: "7 wygranych spraw", okres: "16.12 - 29.12.2026" },
        { fakt: "Ogłoszenia wystawione automatycznie na Trans.eu", wartosc: "6 ogłoszeń", okres: "16.12 - 29.12.2026" },
        { fakt: "Pierwsze odpowiedzi przewoźników na koncie spedytorki", wartosc: "po 1 ofercie na 3 starszych frachtach", okres: "odczyt 29.12.2026" },
      ],
      czegoNieZrobiNaglowek: "Czego system nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "System nie zawiera umów przewozu samodzielnie i nie negocjuje stawek przez telefon ze zleceniodawcą ani z przewoźnikiem.",
        "Na dzień 29 grudnia 2026 spółka nie miała jeszcze zamkniętego i rozliczonego frachtu z przewoźnikiem pozyskanym wyłącznie przez Trans.eu (na dwa ogłoszenia bez podanej ceny z 28.12 nikt się nie zgłosił).",
        "Nie obiecujemy więc gotowego zysku w złotych z samej automatyzacji: system zdejmuje ręczne przeglądanie giełdy i liczenie kosztów, a wynik końcowy zależy od pracy spedytora i ceny na rynku.",
      ],
      podsumowanieUczciwe:
        "Spedytor przestał ręcznie przeklikiwać setki tysięcy ogłoszeń i zamiast liczyć kilometry na kalkulatorze, rozmawia tylko o trasach, które już na wejściu bronią marży.",
    },
    cta: {
      naglowek: "Prowadzisz spedycję i chcesz zdjąć ze spedytorów ręczne skanowanie giełd?",
      opis: "Sprawdzimy Twoje relacje, sposób liczenia kosztów i proces wystawiania zleceń. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Krótki formularz przed rozmową zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Odczyt dokumentów PZ, przywozy i archiwum pism", href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling", etykieta: "Case study" },
      { tytul: "Od jednego procesu do 8 systemów w 12 miesięcy", href: "/wdrozenia/od-jednego-procesu-do-8-systemow-recykling", etykieta: "Case study" },
      { tytul: "Automatyzacja AI czy zatrudnienie pracownika?", href: "/porownanie/automatyzacja-ai-czy-zatrudnienie-pracownika", etykieta: "Porównanie" },
    ],
  },
  {
    slug: "panel-spraw-i-przetargow-dla-handlowcow",
    metaTitle: "Panel spraw, przetargów i sygnałów B2B | LessManual",
    metaDescription:
      "310 spraw w jednym panelu, 57 podjętych kontaktów, 40 próśb o ofertę, 182 sygnały z firm i 96 przetargów przy 78% pokrycia źródeł.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Zakład recyklingu: dział handlowy i administracja",
    okres: "Wrzesień - grudzień 2026",
    krotkiTytul: "Panel spraw i przetargów dla handlowców",
    h1: "310 spraw sprzedażowych w 3 miesiące: przetargi i sygnały w przemyśle",
    pierwsze50Slow:
      "W zakładzie recyklingu połączyliśmy monitoring przetargów z codziennym wyszukiwaniem sygnałów z firm w Polsce i za granicą oraz jednym panelem wyników. Od końca września do grudnia 2026 handlowcy dostali 310 spraw, w tym 96 przetargów i 40 próśb o ofertę. Uczciwie pokazujemy też, nad czym pracujemy dalej: domknięciem raportowania wygranych kwot.",
    kluczoweLiczby: [
      { wartosc: "310 spraw", etykieta: "zebranych w jednym panelu wyników", okres: "29.09 - 29.12.2026" },
      { wartosc: "57 kontaktów", etykieta: "i 40 próśb o ofertę od klientów", okres: "29.09 - 29.12.2026" },
      { wartosc: "182 sygnały", etykieta: "z firm (106 zagranica, 76 Polska)", okres: "19.10 - 29.12.2026" },
      { wartosc: "96 przetargów", etykieta: "przy 78% pokrycia 3 880 list źródeł", okres: "04.09 - 29.12.2026" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało przed wdrożeniem",
      wstep:
        "Dział handlowy (3 handlowców) nie miał ani czasu codziennie przeszukiwać tysięcy stron urzędów, ani jednego miejsca, w którym właściciel widziałby los przekazanych tematów.",
      punkty: [
        "Przetargi w gminach, sądach, urzędach i spółkach umykały, bo nikt nie był w stanie każdego ranka sprawdzać kilku tysięcy list ogłoszeń.",
        "Gdy okazje trafiały do handlowców zwykłym mailem, właściciel nie wiedział, z kim już rozmawiano, kto poprosił o ofertę, a które sprawy utknęły.",
        "Ręczne szukanie firm ze zmianami operacyjnymi w Polsce i za granicą zabierało czas, który handlowcy powinni poświęcać na telefony i oferty.",
      ],
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak działa system w środku",
      wstep:
        "Cztery osobne źródła tematów sprzedażowych wpięliśmy do jednego prostego panelu wyników dla handlowców i zarządu.",
      kroki: [
        {
          numer: "01",
          tytul: "Poranny skan przetargów z odsiewaniem nietrafionych pakietów",
          opis: "System codziennie rano sprawdza listy ogłoszeń urzędów, gmin, sądów, prokuratur i spółek (3 044 z 3 880 list na odczyt 29.12), odrzucając pakiety komunalne spoza oferty zakładu.",
        },
        {
          numer: "02",
          tytul: "Codzienne sygnały z firm w Polsce i za granicą",
          opis: "Drugi moduł wyszukuje firmy z konkretną zmianą operacyjną (w Polsce, Niemczech i innych rynkach), dobiera kontakt i kieruje sprawę do właściwego handlowca.",
        },
        {
          numer: "03",
          tytul: "Kampanie mailowe z przekazaniem tylko realnych odpowiedzi",
          opis: "Odpowiedzi z zapytaniem o odbiór lub ofertę trafiają prosto do handlowca razem z kontekstem korespondencji, bez ręcznego przeklejania.",
        },
        {
          numer: "04",
          tytul: "Jeden panel spraw i tygodniowe podsumowanie dla właściciela",
          opis: "Wszystkie sprawy mają właściciela i status (nowa, kontakt podjęty, prośba o ofertę, odrzucona z powodem). Odrzucenia pomagają zawężać kolejne wyszukiwania.",
        },
      ],
      uwaga:
        "Z panelu korzysta 3 handlowców oraz zarząd spółki. Co tydzień właściciel dostaje zwięzłe zestawienie, co ruszyło z miejsca, a co czeka na decyzję.",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby z produkcji",
      metryki: [
        { fakt: "Wszystkie sprawy w jednym panelu wyników", wartosc: "310 spraw", okres: "29.09 - 29.12.2026" },
        { fakt: "Sprawy na etapie rozmowy i ofertowania", wartosc: "57 kontaktów podjętych, 40 próśb o ofertę", okres: "29.09 - 29.12.2026" },
        { fakt: "Pozostałe statusy w panelu (transparentny podział)", wartosc: "123 odrzucone, 86 czeka na ocenę, 4 bez ruchu", okres: "29.09 - 29.12.2026" },
        { fakt: "Sygnały z firm przekazane handlowcom", wartosc: "182 tematy (106 zagranica, 76 Polska)", okres: "19.10 - 29.12.2026" },
        { fakt: "Przetargi i ogłoszenia przekazane handlowcowi", wartosc: "96 przetargów", okres: "04.09 - 14.12.2026" },
        { fakt: "Poranne pokrycie źródeł przetargowych", wartosc: "78% (3 044 z 3 880 list ogłoszeń)", okres: "29.12.2026 rano" },
        { fakt: "Kampanie mailowe (lato + jesień Polska)", wartosc: "7 300 maili / 98 odpowiedzi (VI-VII); 18 firm i 35 spraw w panelu od X", okres: "VI - XII 2026" },
      ],
      czegoNieZrobiNaglowek: "Czego system nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "System dostarcza tematy i pilnuje widoczności statusów, ale nie dzwoni, nie wycenia materiału i nie zamyka sprzedaży za handlowca.",
        "Na dzień 29 grudnia 2026 żadna z 40 otwartych próśb o ofertę w panelu nie miała wpisanej końcowej wygranej kwoty w złotych. Nie deklarujemy więc przychodu w złotych, zanim ta pętla raportowania nie zostanie domknięta w I półroczu 2027.",
        "Pokrycie źródeł przetargowych wynosi 78%, bo część stron urzędów zmienia układ lub ma chwilowe przerwy; poranny monitoring wyłapuje te zmiany i zgłasza je do poprawy.",
      ],
      podsumowanieUczciwe:
        "Właściciel po raz pierwszy widzi w jednym miejscu, ile realnych okazji wpada do działu handlowego i na jakim etapie jest każda z nich, a handlowcy dzwonią zamiast szukać ogłoszeń po nocach.",
    },
    cta: {
      naglowek: "Chcesz, żeby handlowcy dostawali gotowe okazje i przetargi w jednym panelu?",
      opis: "Ustalimy wspólnie źródła, kryteria odrzucania śmieciowych ogłoszeń i prosty widok dla Ciebie. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Formularz przed rozmową zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Od jednego procesu do 8 systemów w 12 miesięcy", href: "/wdrozenia/od-jednego-procesu-do-8-systemow-recykling", etykieta: "Case study" },
      { tytul: "Odczyt dokumentów PZ i przywozy w recyklingu", href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling", etykieta: "Case study" },
      { tytul: "System AI na miarę czy gotowy chatbot?", href: "/porownanie/system-ai-na-miare-czy-gotowy-chatbot", etykieta: "Porównanie" },
    ],
  },
  {
    slug: "od-jednego-procesu-do-8-systemow-recykling",
    metaTitle: "Od 1 procesu do 8 systemów AI w 12 mies. | LessManual",
    metaDescription:
      "Historia właściciela zakładu recyklingu i spółki spedycyjnej: bezpieczny start od jednego procesu i rozbudowa do 8 działających systemów w rok.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Grupa dwóch spółek: recykling i spedycja (11-50 osób)",
    okres: "Grudzień 2025 - grudzień 2026",
    krotkiTytul: "Od 1 procesu do 8 systemów AI",
    h1: "Od jednego procesu do 8 systemów AI w rok: historia dwóch spółek",
    pierwsze50Slow:
      "Współpraca z grupą dwóch spółek z branży recyklingu i spedycji zaczęła się w grudniu 2025 od jednego prostego procesu, bez wielkiej strategii na sto stron. W ciągu 12 miesięcy uruchomiliśmy 8 działających systemów: od dokumentów przyjęcia i archiwum po spedycję oraz przetargi. Każdy kolejny etap ruszał po odbiorze poprzedniego.",
    kluczoweLiczby: [
      { wartosc: "8 systemów", etykieta: "działających w dwóch spółkach (4 operacje + 4 sprzedaż)", okres: "XII 2025 - XII 2026" },
      { wartosc: "12 miesięcy", etykieta: "etapowej rozbudowy bez zatrzymywania firmy", okres: "XII 2025 - XII 2026" },
      { wartosc: "14 dni", etykieta: "mediana decyzji przy kolejnych etapach (vs 42 dni na starcie)", okres: "rok 2026" },
      { wartosc: "20 dni", etykieta: "od podpisu do działania 1. etapu przywozów (15 dni budowy)", okres: "listopad 2026" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało na starcie współpracy",
      wstep:
        "Właściciel dwóch rozwijających się spółek (11-50 osób) przyszedł z polecenia pod koniec 2025 roku. Nie chciał wielomiesięcznego projektu IT z płatnością za obietnice na slajdach.",
      punkty: [
        "W firmie rosła liczba powtarzalnych obowiązków: szukanie okazji handlowych, przepisywanie PZ, pilnowanie przywozów, pisma w dwóch spółkach i skanowanie giełd spedycyjnych.",
        "Ryzyko wielkiego wdrożenia wszystkiego naraz było za wysokie: zespół musiał normalnie obsługiwać klientów i produkcję każdego dnia.",
        "Potrzebna była metoda, która pozwala sprawdzić wykonawcę na jednym małym temacie, odebrać działający wynik i dopiero wtedy decydować o kolejnym kroku.",
      ],
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak wyglądała rozbudowa krok po kroku",
      wstep:
        "Zamiast jednej umowy na przebudowę całej firmy, każdy system powstawał jako osobny, zamknięty etap z własną wyceną i odbiorem na prawdziwych danych.",
      kroki: [
        {
          numer: "01",
          tytul: "Grudzień 2025: start od jednego tematu sprzedażowego",
          opis: "Zaczęliśmy od jednego konkretnego wąskiego gardła, bez ruszania pozostałych działów. Cel był prosty: pokazać działający proces na realnych danych spółki.",
        },
        {
          numer: "02",
          tytul: "Wiosna 2026: odczyt dokumentów PZ dla zakładu",
          opis: "Po pierwszym działającym wdrożeniu doszedł automat przepisujący dokumenty przyjęcia do arkuszy handlowców (330 PZ i 1 019 pozycji do grudnia).",
        },
        {
          numer: "03",
          tytul: "Jesień 2026: przetargi, sygnały, panel wyników i archiwum pism",
          opis: "Włączyliśmy monitoring przetargów (96 ogłoszeń), sygnały z firm (182 tematy), wspólny panel 310 spraw oraz archiwum skanów korespondencji (25 pism).",
        },
        {
          numer: "04",
          tytul: "Listopad - grudzień 2026: system przywozów i spedycja TIMOCOM / Trans.eu",
          opis: "Etap 1 przywozów ruszył w 20 dni od zamówienia (476 testów, 25 awizacji), a w drugiej spółce ruszył skaner 88 relacji TIMOCOM (344 824 oferty w dwa tygodnie).",
        },
      ],
      uwaga:
        "Na styczeń 2027 zaplanowany jest kolejny zamówiony etap: portal samodzielnych awizacji dla klientów zakładu, budowany na gotowym fundamencie z 2026 roku.",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby po 12 miesiącach",
      metryki: [
        { fakt: "Liczba produkcyjnych systemów w obu spółkach", wartosc: "8 działających systemów", okres: "XII 2025 - XII 2026" },
        { fakt: "Podział obszarów", wartosc: "4 systemy operacyjne + 4 sprzedażowe w 1 panelu", okres: "stan 29.12.2026" },
        { fakt: "Tempo decyzji właściciela przy rozszerzeniach", wartosc: "mediana 14 dni (wobec 42 dni dla nowej firmy)", okres: "rok 2026" },
        { fakt: "Dokumenty i przywozy obsłużone w operacjach", wartosc: "330 PZ, 25 awizacji, 25 pism w archiwum", okres: "IV - XII 2026" },
        { fakt: "Spedycja i sprzedaż w liczbach", wartosc: "344 824 oferty TIMOCOM, 310 spraw w panelu", okres: "IX - XII 2026" },
        { fakt: "Testy stabilności na kluczowych modułach", wartosc: "476 testów przywozów + 525 testów PZ (0 błędów)", okres: "grudzień 2026" },
      ],
      czegoNieZrobiNaglowek: "Czego taki model pracy nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "Nie uruchomi 8 systemów w jeden miesiąc: rozbudowa wymagała spokojnego tempa, żeby pracownicy zdążyli przejąć każdy moduł do codziennej pracy.",
        "Nie zwalnia właściciela ani kierowników z udziału na etapie ustalania reguł i testowania odbiorczego na własnych dokumentach.",
        "Każdy system wymaga stałej opieki po wdrożeniu (np. gdy zmienia się układ strony urzędu, format dokumentu albo zaczyna się nowy rok w arkuszach).",
      ],
      podsumowanieUczciwe:
        "Najbezpieczniejsza droga do automatyzacji firmy 10-100 osób to nie wielki projekt na start, tylko jeden dobrze dobrany proces, twardy odbiór i dopiero potem dokładanie kolejnych klocków.",
    },
    cta: {
      naglowek: "Chcesz zacząć bezpiecznie od jednego procesu w swojej firmie?",
      opis: "Wybierzemy jeden temat z najszybszym efektem. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto, a przed startem dostajesz spisany zakres i warunek odbioru.",
      nota: "Wypełnij 7 krótkich pytań (około 2 minuty) i umów rozmowę.",
    },
    powiazane: [
      { tytul: "Odczyt dokumentów PZ i przywozy w recyklingu", href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling", etykieta: "Case study" },
      { tytul: "Panel spraw i przetargów dla handlowców", href: "/wdrozenia/panel-spraw-i-przetargow-dla-handlowcow", etykieta: "Case study" },
      { tytul: "Agencja AI czy własny programista na etat?", href: "/porownanie/agencja-ai-czy-wlasny-programista", etykieta: "Porównanie" },
    ],
  },
  {
    slug: "tresci-seo-sklep-led-google",
    metaTitle: "Treści SEO AI dla dwóch sklepów LED | LessManual",
    metaDescription:
      "9 843 kliknięcia z Google w 2026, 233 nowe wpisy w dwóch sklepach LED, 19,0% udziału w ruchu bloga w grudniu i 2 cytowania w AI Overviews.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Dwa sklepy internetowe z oświetleniem LED (1-10 osób)",
    okres: "Styczeń - grudzień 2026",
    krotkiTytul: "Treści SEO dla sklepów LED",
    h1: "9 843 kliknięcia z nowych wpisów w rok: system treści dla sklepu LED",
    pierwsze50Slow:
      "Dla dwóch sklepów internetowych z oświetleniem LED zbudowaliśmy system tworzenia poradników i rankingów produktów na aktualnych danych katalogu. W 2026 roku opublikował 233 nowe wpisy, w tym 18 rankingów. Nowe artykuły wygenerowały 9 843 kliknięcia z Google (19,0% ruchu bloga w grudniu) i 2 cytowania w AI Overviews.",
    kluczoweLiczby: [
      { wartosc: "9 843", etykieta: "kliknięcia z Google z nowych wpisów w 2026", okres: "01.01 - 26.12.2026" },
      { wartosc: "233 wpisy", etykieta: "w dwóch sklepach LED (116 + 117), w tym 18 rankingów", okres: "rok 2026" },
      { wartosc: "19,0%", etykieta: "udziału nowych wpisów w ruchu bloga w grudniu", okres: "01.12 - 26.12.2026" },
      { wartosc: "2 cytowania", etykieta: "w AI Overviews w Google (3 frazy w top 10)", okres: "pomiar 22.12.2026" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało przed wdrożeniem",
      wstep:
        "Sklepy z technicznym oświetleniem LED sprzedają setki wariantów taśm, profili i źródeł światła, gdzie klient przed zakupem szuka konkretnych parametrów, a nie ogólników.",
      punkty: [
        "Regularne pisanie merytorycznych poradników i rankingów dla dwóch sklepów naraz wymagało stałej pracy redakcyjnej i pilnowania aktualnej oferty.",
        "Ogólne teksty bez odwołania do realnych produktów ze sklepu nie budowały widoczności na konkretne zapytania zakupowe i nie trafiały do odpowiedzi AI.",
        "Ręczne sprawdzanie Google Search Console i dobieranie kolejnych tematów pod realny popyt zajmowało godziny co miesiąc.",
      ],
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak działa system w środku",
      wstep:
        "System łączy dane z katalogu produktów, zapytania z Google i publikację na WordPressie pod stałą opieką miesięczną i kontrolą właściciela.",
      kroki: [
        {
          numer: "01",
          tytul: "Dobór tematów i pytań z danych wyszukiwarki",
          opis: "System planuje poradniki techniczne i rankingi produktowe pod realne zapytania klientów obu sklepów, unikając powielania istniejących artykułów.",
        },
        {
          numer: "02",
          tytul: "Pobranie parametrów z aktualnej oferty sklepu",
          opis: "Zamiast zmyślać modele, system opiera rankingi i przykłady o realne produkty, moce i parametry dostępne w ofercie sklepów.",
        },
        {
          numer: "03",
          tytul: "Zatwierdzenie planu i publikacja na WordPressie",
          opis: "Właściciel akceptuje plan publikacji, a gotowe wpisy trafiają na blogi obu sklepów z uporządkowaną strukturą nagłówków pod Google i AI.",
        },
        {
          numer: "04",
          tytul: "Stały pomiar kliknięć i widoczności w AI",
          opis: "Regularnie odczytujemy wyniki w Google Search Console oraz cytowania w AI Overviews, żeby wzmacniać formaty, które realnie dowożą ruch.",
        },
      ],
      uwaga:
        "Najlepsze pojedyncze artykuły z 2026 roku przyniosły 1 359 kliknięć (poradnik o wnęce na zasłony), 879 kliknięć (oświetlenie wiaty) oraz 162 kliknięcia ze średnią pozycją 5,1 (ranking żarówek E27 dużej mocy).",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby z produkcji",
      metryki: [
        { fakt: "Kliknięcia z Google z nowych wpisów 2026 (pierwszy sklep)", wartosc: "9 843 kliknięcia", okres: "01.01 - 26.12.2026" },
        { fakt: "Udział nowych wpisów w kliknięciach bloga (wzrost w końcówce roku)", wartosc: "18,4% w XI, 19,0% w XII (891 z 4 696)", okres: "XI - XII 2026" },
        { fakt: "Liczba wpisów opublikowanych w dwóch sklepach LED", wartosc: "233 wpisy (116 w 1. sklepie + 117 w 2. sklepie)", okres: "rok 2026" },
        { fakt: "Rankingi produktowe w pierwszym sklepie", wartosc: "18 rankingów (328 kliknięć, 19 889 wyświetleń)", okres: "do 26.12.2026" },
        { fakt: "Wynik z raportu wrześniowego (punkt kontrolny w trakcie roku)", wartosc: "2 906 kliknięć z nowych artykułów", okres: "stan 21.09.2026" },
        { fakt: "Widoczność w odpowiedziach AI (drugi sklep)", wartosc: "2 cytowania w AI Overviews, 3 z 29 fraz w top 10, 6 w top 20", okres: "pomiar 22.12.2026" },
      ],
      czegoNieZrobiNaglowek: "Czego system nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "Same nowe wpisy nie cofają rynkowego spadku ruchu na starszych, ogólnych poradnikach blogowych (starsza część bloga miała w 2026 spadek odsłon rok do roku).",
        "Nie podajemy sprzedaży ani konwersji w złotych z bloga, bo mierzymy dziś wyłącznie widoczność i kliknięcia z wyszukiwarki, bez pełnego podglądu transakcji sklepu.",
        "System nie publikuje w ciemno tematów wrażliwych technicznie bez akceptacji planu przez właściciela sklepu.",
      ],
      podsumowanieUczciwe:
        "Nowe treści oparte o realny katalog produktów zbudowały stabilną, rosnącą część ruchu organicznego (19% kliknięć bloga w grudniu) i pierwsze cytowania w odpowiedziach AI.",
    },
    cta: {
      naglowek: "Prowadzisz sklep internetowy i chcesz budować ruch SEO na danych swojej oferty?",
      opis: "Sprawdzimy Twój katalog, blog i dane z Google Search Console, żeby policzyć, jakie tematy i rankingi mają sens. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Formularz zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Agent treści SEO dla agencji: 87 zleceń w 6 tyg.", href: "/wdrozenia/agent-tresci-seo-agencja", etykieta: "Case study" },
      { tytul: "Jak nasz AI-OS pracuje codziennie w LessManual", href: "/ai-os-jak-pracujemy-codziennie", etykieta: "AI-OS" },
      { tytul: "System AI na miarę czy gotowy chatbot?", href: "/porownanie/system-ai-na-miare-czy-gotowy-chatbot", etykieta: "Porównanie" },
    ],
  },
  {
    slug: "agent-tresci-seo-agencja",
    metaTitle: "Agent treści SEO dla agencji: 87 zleceń | LessManual",
    metaDescription:
      "87 zleceń w pierwsze 6 tygodni przy 0 błędów (wiersze 175+), przykład 2 370 słów / 16 784 znaki, 194 testy automatyczne, eksport Google Docs i DOCX.",
    etykietaPrawdy: "Działa u klientów",
    branza: "Firma copywriterska i SEO (1-10 osób)",
    okres: "Maj - grudzień 2026",
    krotkiTytul: "Agent treści SEO dla agencji",
    h1: "Agent treści SEO dla agencji: 87 zleceń w 6 tygodni bez błędów",
    pierwsze50Slow:
      "Dla firmy copywriterskiej i SEO zbudowaliśmy agenta treści połączonego z Google Sheets, panelem www i API Senuto. W pierwsze 6 tygodni obsłużył 87 zleceń przy 0 błędów (do czerwca wiersze 175+), zapisując długie teksty wprost do Google Docs i DOCX. Stabilności pilnują 194 testy automatyczne.",
    kluczoweLiczby: [
      { wartosc: "87 zleceń", etykieta: "w pierwsze 6 tygodni przy 0 błędów", okres: "V - VI 2026" },
      { wartosc: "175+", etykieta: "wierszy zleceń przekroczone do 30 czerwca", okres: "V - VI 2026" },
      { wartosc: "16 784 znaki", etykieta: "przykład produkcyjny (2 370 słów, ocena 90/100)", okres: "28.07.2026" },
      { wartosc: "194 testy", etykieta: "automatyczne pilnujące logiki i panelu", okres: "stan 18.12.2026" },
    ],
    coBolaloPrzed: {
      naglowek: "Co bolało przed wdrożeniem",
      wstep:
        "Zwykły czat z AI nie wystarczał w pracy agencji SEO: dawał niespójne teksty bez wytycznych frazowych i wymagał ręcznego składania każdego dokumentu pod standard klienta.",
      punkty: [
        "Przygotowanie długich artykułów eksperckich pod dokładne wytyczne frazowe z Senuto zabierało dużo powtarzalnej pracy przy każdym zleceniu.",
        "Ręczne formatowanie w Google Docs (style nagłówków, wypunktowania, pogrubienia, sekcje FAQ i źródła) pochłaniało czas redaktora.",
        "Brakowało automatycznej kontroli długości leadu, powtórzeń i kompletności sekcji przed oddaniem pliku do sprawdzenia.",
      ],
    },
    jakDzialaWewnatrz: {
      naglowek: "Jak działa system w środku",
      wstep:
        "Zlecenia wpisuje się w znanym zespole arkuszu Google Sheets albo w prostym panelu www, a cała produkcja i formatowanie dzieją się w tle.",
      kroki: [
        {
          numer: "01",
          tytul: "Zlecenie trafia z Google Sheets lub panelu www",
          opis: "Właściciel podaje temat, wytyczne i parametry zlecenia w jednym wierszu arkusza lub formularzu panelu. System sam ponawia zapis przy chwilowych błędach arkusza.",
        },
        {
          numer: "02",
          tytul: "Pobranie wytycznych frazowych z API Senuto",
          opis: "Agent pobiera analizę z Senuto na kluczu klienta. Gdy raport jeszcze się generuje, system sam wraca po niego co 5 minut zamiast przerywać zlecenie.",
        },
        {
          numer: "03",
          tytul: "Pisanie tekstu i twarda bramka jakości",
          opis: "Wbudowana bramka sprawdza długość leadu (300-400 znaków), brak powtórzeń, strukturę nagłówków i poprawność pytań FAQ oraz nadaje wynik punktowy.",
        },
        {
          numer: "04",
          tytul: "Eksport gotowego dokumentu do Google Docs i DOCX",
          opis: "Gotowy artykuł trafia prosto do Google Docs z dokładnym odwzorowaniem stylów redakcyjnych klienta oraz jako plik DOCX do pobrania.",
        },
      ],
      uwaga:
        "System przeszedł testy akceptacyjne 11 maja 2026 i od tamtej pory pracuje produkcyjnie przez cały II, III i IV kwartał 2026, chroniony pakietem 194 testów automatycznych.",
    },
    twardeLiczby: {
      naglowek: "Twarde liczby z produkcji",
      metryki: [
        { fakt: "Zlecenia obsłużone w pierwsze 6 tygodni", wartosc: "87 zleceń (40 Gotowe, 47 Do sprawdzenia, 0 błędów)", okres: "11.05 - 21.06.2026" },
        { fakt: "Skala pracy w arkuszu po niespełna 2 miesiącach", wartosc: "przekroczony wiersz 175+", okres: "do 30.06.2026" },
        { fakt: "Przykład długiego tekstu eksperckiego (wiersz 110)", wartosc: "2 370 słów / 16 784 znaki, bramka 90/100", okres: "28.07.2026" },
        { fakt: "Format wyjściowy dla redaktora", wartosc: "Google Docs (HTTP 200) + DOCX z mapowaniem stylów", okres: "V - XII 2026" },
        { fakt: "Testy automatyczne pilnujące jakości kodu", wartosc: "194 testy (część serwerowa + panel)", okres: "stan 18.12.2026" },
      ],
      czegoNieZrobiNaglowek: "Czego system nie zrobi (uczciwa granica)",
      czegoNieZrobi: [
        "System nie zastępuje końcowego sprawdzenia merytorycznego przez redaktora w tematach wrażliwych (prawnych, medycznych, finansowych) i celowo oznacza część zleceń jako „Do sprawdzenia”.",
        "System nie opłaca zewnętrznych narzędzi SEO za klienta: klucz API Senuto należy do właściciela firmy i wymaga okresowej wymiany w panelu (gdy klucz wygaśnie, teksty powstają bez wytycznych frazowych do czasu jego odnowienia).",
        "Nie zastąpi strategii SEO ani decyzji redakcyjnej, o czym pisać dla konkretnego klienta agencji.",
      ],
      podsumowanieUczciwe:
        "Zamiast surowego tekstu kopiowanego z okienka czatu, redaktor dostaje sformatowany dokument w Google Docs i DOCX, sprawdzony bramką jakości pod konkretne wytyczne SEO.",
    },
    cta: {
      naglowek: "Tworzysz regularnie treści lub dokumenty pod sztywne wytyczne klientów?",
      opis: "Pokaż nam swój obecny szablon w Google Docs lub DOCX i narzędzia SEO. Zbudujemy system pod Twój proces. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Formularz przed rozmową zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Treści SEO dla dwóch sklepów LED (9 843 kliknięcia)", href: "/wdrozenia/tresci-seo-sklep-led-google", etykieta: "Case study" },
      { tytul: "Jak nasz AI-OS pracuje codziennie w LessManual", href: "/ai-os-jak-pracujemy-codziennie", etykieta: "AI-OS" },
      { tytul: "Agent AI czy klasyczna automatyzacja?", href: "/porownanie/agent-ai-czy-klasyczna-automatyzacja", etykieta: "Porównanie" },
    ],
  },
];

const AI_OS_RAW: AiOsPageData = {
  path: "/ai-os-jak-pracujemy-codziennie",
  url: `${SITE_URL}/ai-os-jak-pracujemy-codziennie`,
  metaTitle: "AI-OS w LessManual: jak pracujemy codziennie | LessManual",
  metaDescription:
    "Jak nasze systemy AI pracują codziennie: monitoring 16 systemów o 6:45 (0 postojów), poczta 378 spraw (842 testy) i finanse 130 operacji do 2 gr.",
  okruszek: "AI-OS na co dzień",
  etykietaPrawdy: "Pracuje u nas codziennie",
  h1: "AI-OS w LessManual: jak nasze systemy pracują codziennie w firmie",
  pierwsze50Slow:
    "W LessManual codziennie pracują nasze własne systemy AI: poranny monitoring 16 systemów o 6:45 (0 postojów), asystent poczty obsługujący 378 spraw (842 testy) oraz strażnik finansów wczytujący 130 operacji bankowych ze zgodnością do 2 groszy. Żaden mail ani wdrożenie nie wychodzi bez zatwierdzenia człowieka.",
  kluczoweLiczby: [
    { wartosc: "16 systemów", etykieta: "skanowanych codziennie rano o 6:45", okres: "odczyt 29.12.2026" },
    { wartosc: "378 spraw", etykieta: "w asystencie poczty (842 testy automatyczne)", okres: "grudzień 2026" },
    { wartosc: "130 operacji", etykieta: "bankowych ze zgodnością do 2 groszy", okres: "01.11 - 29.12.2026" },
    { wartosc: "0 postojów", etykieta: "w porannym monitoringu i 21/21 testów blokad", okres: "odczyt 29.12.2026" },
  ],
  systemyNaglowek: "Co dokładnie pracuje u nas każdego dnia",
  systemyWstep:
    "Zanim zaproponujemy klientowi rozwiązanie, sami pracujemy na tych samych zasadach: twarde testy, poranna kontrola i zero akcji bez bramki człowieka. Poniżej liczby z naszych własnych logów z grudnia 2026.",
  systemy: [
    {
      id: "monitoring-645",
      nazwa: "Poranny monitoring systemów i strażnik kosztów",
      rytm: "Codziennie o 6:15 i 6:45",
      coRobi:
        "O 6:15 sprawdza koszty chmury, a o 6:45 skanuje stan wszystkich 16 produkcyjnych systemów (naszych i klientów) oraz zbiera pilne awarie w jedną kolejkę z alertem mailowym, zanim zacznie się dzień pracy.",
      liczby: [
        "16 systemów sprawdzanych codziennie o 6:45 (0 postojów na odczyt 29.12.2026)",
        "21/21 zaliczonych testów blokad bezpieczeństwa",
        "Rachunek wydzielonej chmury wewnętrznych systemów: 4,50 USD za okres 1-29.12.2026",
      ],
    },
    {
      id: "asystent-poczty",
      nazwa: "Asystent firmowej poczty",
      rytm: "Co 15 minut na 3 skrzynkach",
      coRobi:
        "Przegląda 3 firmowe skrzynki mailowe, klasyfikuje wiadomości, pilnuje otwartych spraw czekających na odpowiedź i przygotowuje szkice robocze bez wysyłania czegokolwiek za właściciela.",
      liczby: [
        "378 spraw zarejestrowanych w tabeli poczty (43 dotknięte jednego dnia, 38 ze szkicem na 23.12)",
        "842 testy automatyczne pilnujące logiki (odczyt 29.12.2026)",
        "0 błędów w logach po poprawce limitu tokenów z 29.12.2026",
      ],
    },
    {
      id: "straznik-finansow",
      nazwa: "Strażnik firmowych finansów",
      rytm: "Codziennie o 6:30",
      coRobi:
        "Przelicza stan rachunków firmowych z wyciągu bankowego, otwarte faktury oraz podatki i podaje w jednym krótkim akapicie, na ile dni wystarcza gotówki przy dwóch wariantach wypłaty.",
      liczby: [
        "130 operacji z trzech rachunków firmowych wczytanych z wyciągu mBank (01.11 - 29.12.2026)",
        "Zgodność wyliczeń do 2 groszy z niezależnym ręcznym przeliczeniem",
        "0 błędów w logach i oba alarmy kontrolne na zielono (29.12.2026)",
      ],
    },
  ],
  bramkaNaglowek: "Zasada bramki człowieka: na czym nigdy nie oszczędzamy",
  bramkaWstep:
    "Najczęstsza obawa właściciela firmy przed AI jest słuszna: co będzie, jeśli system wyśle błędnego maila do klienta albo przepali budżet? Dlatego w naszych systemach (i u klientów) działają cztery twarde zasady.",
  bramkaZasady: [
    {
      tytul: "Zero wysyłki i publikacji bez zgody",
      opis: "System przygotowuje szkic, wycenę, raport albo projekt dokumentu. Kliknięcie „wyślij” lub „opublikuj” należy zawsze do wyznaczonej osoby.",
    },
    {
      tytul: "Gdy brakuje danych, system staje i pyta",
      opis: "Przy nieczytelnym skanie, nietypowym rabacie albo niepewnej klasyfikacji system nie zgaduje, tylko odkłada sprawę do krótkiej decyzji człowieka.",
    },
    {
      tytul: "Twarde limity kosztów i dzienne bezpieczniki",
      opis: "Każdy proces ma sztywny limit dziennych wywołań i poranną kontrolę kosztów, więc nie ma mowy o niekontrolowanym rachunku w chmurze.",
    },
    {
      tytul: "Testy przed wdrożeniem zamiast testowania na klientach",
      opis: "Przed każdą zmianą uruchamiamy zestawy testów automatycznych (setki przypadków granicznych), a dane z logów sprawdzamy każdego ranka o 6:45.",
    },
  ],
  cta: {
    naglowek: "Chcesz zobaczyć, jak podobna dyscyplina zadziała w Twoim procesie?",
    opis: "Opowiedz o jednym powtarzalnym zadaniu, które dziś zabiera czas Tobie albo zespołowi. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto, a przed startem spisujemy efekt i granice działania.",
    nota: "Formularz zajmuje około 2 minut.",
  },
  powiazane: [
    { tytul: "Zobacz 7 wdrożeń działających u klientów", href: "/wdrozenia", etykieta: "Wdrożenia" },
    { tytul: "Jak pracujemy: czas, model AI, dane i programy", href: "/jak-pracujemy", etykieta: "Zasady" },
    { tytul: "Agent AI czy klasyczna automatyzacja?", href: "/porownanie/agent-ai-czy-klasyczna-automatyzacja", etykieta: "Porównanie" },
  ],
};

const POROWNANIA_RAW: readonly Omit<PorownanieItem, "path" | "url">[] = [
  {
    slug: "system-ai-na-miare-czy-gotowy-chatbot",
    metaTitle: "System AI na miarę czy gotowy chatbot? | LessManual",
    metaDescription:
      "Uczciwe porównanie dla firm 10-100 osób: kiedy wystarczy gotowy chatbot w abonamencie, a kiedy potrzebny jest system AI połączony z ERP i CRM.",
    etykietaPrawdy: "Porównanie z jawnymi kryteriami",
    krotkiTytul: "System AI na miarę czy gotowy chatbot",
    h1: "System AI na miarę czy gotowy chatbot: co wybrać dla firmy 10-100 osób?",
    pierwsze50Slow:
      "Gotowy chatbot w abonamencie wygrywa, gdy chcesz w dwa dni przetestować odpowiedzi na podstawowe pytania ze strony i nie potrzebujesz połączenia z programami firmy. System AI na miarę ma sens dopiero wtedy, gdy proces dotyka ERP, CRM lub dokumentów, a pomyłka kosztuje pieniądze. Poniżej uczciwe kryteria i wady obu dróg.",
    opcjaA: {
      nazwa: "System AI na miarę (pod proces i programy firmy)",
      krotkaNazwa: "System AI na miarę",
      podsumowanie:
        "Rozwiązanie budowane pod Twoje dokumenty, reguły i programy (np. Subiekt, Comarch Optima, SharePoint, CRM), z testami i twardą bramką przed błędem.",
    },
    opcjaB: {
      nazwa: "Gotowy chatbot w abonamencie (SaaS)",
      krotkaNazwa: "Gotowy chatbot",
      podsumowanie:
        "Narzędzie pudełkowe uruchamiane w kilka godzin na bazie strony www lub pliku PDF z cennikiem, rozliczane w stałym abonamencie miesięcznym.",
    },
    kryteriaNaglowek: "Porównanie według jawnych kryteriów",
    kryteria: [
      {
        kryterium: "Czas uruchomienia",
        opcjaA: "Zwykle 2-6 tygodni dla pierwszego etapu (np. 15 dni budowy przy systemie przywozów).",
        opcjaB: "1-3 dni robocze od założenia konta i wrzucenia bazy FAQ.",
      },
      {
        kryterium: "Koszt na starcie",
        opcjaA: "Wyższy próg wejścia: pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto plus opieka.",
        opcjaB: "Niski próg wejścia: miesięczny abonament bez dużej opłaty wdrożeniowej.",
      },
      {
        kryterium: "Połączenie z ERP, CRM i arkuszami",
        opcjaA: "Pełne dopasowanie do Twoich programów, plików importu, kartotek i uprawnień zespołu.",
        opcjaB: "Ograniczone do gotowych wtyczek dostawcy; przy polskich ERP najczęściej brak integracji.",
      },
      {
        kryterium: "Kontrola błędów i wyjątków",
        opcjaA: "Twarde reguły walidacji, bramki zatrzymania i setki testów na Twoich prawdziwych sprawach.",
        opcjaB: "Ogólne ustawienia dostawcy; trudniej wymusić, kiedy dokładnie bot ma milczeć i przekazać sprawę.",
      },
      {
        kryterium: "Zaangażowanie właściciela na starcie",
        opcjaA: "Wymaga kilku godzin na spisanie reguł procesu, przekazanie próbek dokumentów i odbiór.",
        opcjaB: "Minimalne: wystarczy wkleić treść strony albo listę najczęstszych pytań.",
      },
      {
        kryterium: "Własność rozwiązania po czasie",
        opcjaA: "Kod, konfiguracja, dane i dokumentacja przechodzą do Ciebie po zakończeniu opieki.",
        opcjaB: "Korzystasz z narzędzia tylko dopóki płacisz abonament; logika zostaje u dostawcy.",
      },
    ],
    wadyNaglowek: "Uczciwe wady obu opcji",
    wadyWstep:
      "Żadne z tych rozwiązań nie jest dobre w każdej sytuacji. Zaczynamy od wad systemu na miarę, czyli tego, co sami budujemy.",
    wadyOpcjiA: {
      tytul: "Wady systemu AI na miarę (naszego rozwiązania)",
      punkty: [
        "Wymaga progu wejścia od kilkunastu tysięcy złotych netto, więc nie zwróci się przy małej liczbie prostych pytań ze strony.",
        "Nie ruszy jutro rano: wdrożenie wymaga 2-6 tygodni budowy, testów i przejścia przez odbiór na realnych danych.",
        "Potrzebuje czasu właściciela lub kierownika na spisanie wyjątków i zasad, bo system nie domyśli się niepisanych ustaleń w firmie.",
      ],
    },
    wadyOpcjiB: {
      tytul: "Wady gotowego chatbota w abonamencie",
      punkty: [
        "Zwykle kończy się na odpowiadaniu tekstem: nie wpisze dokumentu do arkusza, nie sprawdzi stanu w polskim ERP ani nie przypilnuje obiegu w firmie.",
        "Przy niestandardowych pytaniach o ceny, rabaty lub terminy potrafi brzmieć pewnie nawet wtedy, gdy mija się z aktualnym stanem w firmie.",
        "Gdy potrzeby urosną, trafiasz na sufit możliwości szablonu i i tak musisz budować integrację od nowa.",
      ],
    },
    decyzjaNaglowek: "Kiedy wybrać którą drogę",
    kiedyWybracA: {
      tytul: "Wybierz system AI na miarę, gdy:",
      punkty: [
        "Proces dotyka dokumentów, zamówień, ERP, CRM albo codziennej pracy operacyjnej zespołu.",
        "Pomyłka w liczbie, cenie lub terminie ma realny koszt finansowy albo wizerunkowy.",
        "Chcesz mieć kontrolę nad tym, gdzie leżą dane, i móc rozbudowywać system o kolejne etapy.",
      ],
    },
    kiedyWybracB: {
      tytul: "Wybierz gotowego chatbota, gdy:",
      punkty: [
        "Chcesz szybko i tanio przetestować odpowiedzi na 20 powtarzalnych pytań na stronie www.",
        "Chatbot nie musi zapisywać danych do programów firmy ani podejmować decyzji o dostępności.",
        "Wolumen spraw jest mały i nie uzasadnia dziś budżetu rzędu kilkunastu tysięcy złotych netto.",
      ],
    },
    kiedyPolaczyc: {
      tytul: "Kiedy warto zacząć od testu, zanim zamówisz budowę",
      opis: "Jeśli masz wątpliwości, czy klienci w ogóle chcą rozmawiać z automatem na Twojej stronie, przetestuj proste narzędzie przez miesiąc. Zobaczysz realne pytania klientów i dopiero z tym materiałem ocenisz, czy warto budować integrację na miarę.",
    },
    przykladZPraktyki: {
      tytul: "Przykład z naszej praktyki",
      opis: "W zakładzie recyklingu gotowy chatbot nie pomógłby w niczym: problemem nie były pytania ze strony, tylko 330 dokumentów PZ przepisywanych ręcznie do arkuszy i 25 awizacji dostaw. Tam sens miał wyłącznie prosty system połączony ze skrzynką i harmonogramem zakładu.",
    },
    cta: {
      naglowek: "Wciąż nie masz pewności, czy potrzebujesz systemu na miarę?",
      opis: "Opisz swój proces w 2 minuty. Jeśli w Twojej sytuacji lepiej sprawdzi się gotowy chatbot za kilkaset złotych miesięcznie, powiemy Ci to wprost na rozmowie.",
      nota: "Bez sprzedaży na siłę. Formularz zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Agent AI czy klasyczna automatyzacja?", href: "/porownanie/agent-ai-czy-klasyczna-automatyzacja", etykieta: "Porównanie" },
      { tytul: "Agencja AI czy własny programista na etat?", href: "/porownanie/agencja-ai-czy-wlasny-programista", etykieta: "Porównanie" },
      { tytul: "Odczyt dokumentów PZ i przywozy w recyklingu", href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling", etykieta: "Case study" },
    ],
  },
  {
    slug: "agencja-ai-czy-wlasny-programista",
    metaTitle: "Agencja AI czy własny programista na etat? | LessManual",
    metaDescription:
      "Rachunek dla firmy 10-100 osób: kiedy opłaca się zatrudnić własnego programistę AI, a kiedy zlecić wdrożenie wyspecjalizowanej firmie.",
    etykietaPrawdy: "Porównanie z jawnymi kryteriami",
    krotkiTytul: "Agencja AI czy własny programista",
    h1: "Agencja AI czy własny programista na etat: rachunek dla firmy 10-100 osób",
    pierwsze50Slow:
      "Własny programista opłaca się, gdy budujesz produkt cyfrowy jako główny biznes albo masz ciągłą kolejkę prac na pełny etat przez cały rok. Zewnętrzna firma wdrażająca AI wygrywa, gdy potrzebujesz uruchomić 2-5 konkretnych systemów w kilka tygodni bez kosztów rekrutacji i utrzymania działu IT. Poniżej porównanie ryzyk i wad.",
    opcjaA: {
      nazwa: "Zewnętrzna firma wdrażająca AI (agencja / partner)",
      krotkaNazwa: "Firma wdrażająca AI",
      podsumowanie:
        "Zlecasz konkretne etapy ze spisanym efektem i odbiorem, a po uruchomieniu korzystasz ze stałej opieki lub przejmujesz kod.",
    },
    opcjaB: {
      nazwa: "Własny programista AI na etacie lub stałym B2B",
      krotkaNazwa: "Własny programista",
      podsumowanie:
        "Zatrudniasz osobę wewnątrz firmy, która codziennie zna kontekst zespołu, utrzymuje systemy i realizuje kolejne pomysły bez zewnętrznych wycen.",
    },
    kryteriaNaglowek: "Porównanie według jawnych kryteriów",
    kryteria: [
      {
        kryterium: "Czas do pierwszego działającego systemu",
        opcjaA: "Kilka tygodni od podpisu (bez miesięcy na rekrutację i wdrożenie pracownika).",
        opcjaB: "Najpierw 1-3 miesiące rekrutacji, potem 1-2 miesiące poznawania firmy i budowy pierwszego modułu.",
      },
      {
        kryterium: "Struktura kosztów",
        opcjaA: "Płacisz za konkretny etap (pierwszy system zwykle od kilkunastu tysięcy złotych netto) i opcjonalną opiekę; możesz zatrzymać prace po etapie.",
        opcjaB: "Stały comiesięczny koszt etatu lub kontraktu przez cały rok, niezależnie od tego, czy akurat masz pełną kolejkę zadań.",
      },
      {
        kryterium: "Ryzyko rekrutacji i oceny jakości kodu",
        opcjaA: "Odbierasz działający system po testach na swoich danych; nie musisz sam umieć weryfikować kodu na rozmowie o pracę.",
        opcjaB: "Jeśli w firmie nie ma dziś szefa IT, trudno rzetelnie ocenić umiejętności kandydata i jakość jego architektury.",
      },
      {
        kryterium: "Dostępność na co dzień przy biurku",
        opcjaA: "Praca w ustalonych oknach, raportach i priorytetach; drobne zmiany spoza opieki wymagają ustalenia zakresu.",
        opcjaB: "Osoba jest na miejscu codziennie, słyszy rozmowy zespołu i reaguje na bieżące pomysły od ręki.",
      },
      {
        kryterium: "Ryzyko odejścia jednej osoby (bus factor)",
        opcjaA: "Przy dobrej umowie masz pełną dokumentację, testy i przejęcie kodu przy rozstaniu.",
        opcjaB: "Gdy jedyny programista odchodzi lub idzie na długie zwolnienie, cała wiedza o systemach bywa w jednej głowie.",
      },
      {
        kryterium: "Skala zapotrzebowania na prace",
        opcjaA: "Najlepsza dla 1-8 systemów wdrażanych etapami w firmie, której główny biznes to nie IT.",
        opcjaB: "Najlepsza przy ciągłym rozwoju własnej aplikacji lub kilkunastu aktywnych projektach jednocześnie.",
      },
    ],
    wadyNaglowek: "Uczciwe wady obu opcji",
    wadyWstep:
      "Obie drogi niosą realne ryzyka dla właściciela. Pokazujemy najpierw wady współpracy z zewnętrzną firmą, czyli z nami.",
    wadyOpcjiA: {
      tytul: "Wady firmy wdrażającej AI (naszego modelu)",
      punkty: [
        "Zewnętrzny wykonawca nie siedzi codziennie przy biurku Twojego zespołu, więc każda nowa funkcja wymaga jasnego opisania na piśmie.",
        "Przy słabej umowie grozi uzależnienie od dostawcy (dlatego zawsze wymagaj w umowie własności kodu, danych i dokumentacji przy rozstaniu).",
        "Jeśli masz pracę na pełny etat dla 2-3 programistów non stop, rozliczanie kolejnych etapów zewnętrznie wyjdzie drożej niż własny zespół.",
      ],
    },
    wadyOpcjiB: {
      tytul: "Wady zatrudnienia własnego programisty",
      punkty: [
        "W firmie bez dyrektora technicznego bardzo łatwo zatrudnić osobę, która umie pisać prototypy w czacie, ale nie potrafi utrzymać stabilnej produkcji, testów i bezpieczeństwa danych.",
        "Stały koszt wynagrodzenia biegnie przez 12 miesięcy w roku, także wtedy, gdy systemy już działają i potrzebują tylko kilku godzin opieki miesięcznie.",
        "Urlop, choroba albo nagłe odejście jedynego specjalisty potrafią zatrzymać rozwój i naprawę awarii na tygodnie.",
      ],
    },
    decyzjaNaglowek: "Kiedy wybrać którą drogę",
    kiedyWybracA: {
      tytul: "Wybierz firmę wdrażającą AI, gdy:",
      punkty: [
        "Twoim głównym biznesem jest produkcja, handel, spedycja lub usługi, a nie budowa oprogramowania.",
        "Chcesz uruchomić pierwsze 1-5 systemów w tym kwartale i płacić za odebrany wynik zamiast za sam proces nauki.",
        "Nie masz dziś w firmie osoby, która mogłaby zrekrutować i technicznie nadzorować programistę AI.",
      ],
    },
    kiedyWybracB: {
      tytul: "Wybierz własnego programistę, gdy:",
      punkty: [
        "Budujesz własny produkt cyfrowy albo oprogramowanie jest główną przewagą rynkową Twojej spółki.",
        "Masz spisaną kolejkę prac programistycznych na co najmniej 12 miesięcy pełnego etatu i osobę, która pokieruje pracą techniczną.",
        "Potrzebujesz codziennych, drobnych zmian w wewnętrznych aplikacjach przez cały tydzień.",
      ],
    },
    kiedyPolaczyc: {
      tytul: "Model pośredni, który działa najczęściej w firmach 30-100 osób",
      opis: "Pierwsze 2-4 systemy buduje partner zewnętrzny razem z testami i dokumentacją. Dopiero gdy firma widzi zwrot i stałe zapotrzebowanie na rozwój, zatrudnia własną osobę techniczną i przejmuje utrzymanie kod po kodzie.",
    },
    przykladZPraktyki: {
      tytul: "Przykład z naszej praktyki",
      opis: "Grupa dwóch spółek z branży recyklingu i spedycji uruchomiła z nami 8 systemów w 12 miesięcy bez budowania własnego działu IT i bez ryzyka rekrutacji. Właściciel płacił wyłącznie za kolejne odebrane etapy i stałą opiekę.",
    },
    cta: {
      naglowek: "Zastanawiasz się, czy na tym etapie lepiej zlecić pierwszy proces, czy zatrudnić osobę?",
      opis: "Policzmy to spokojnie na Twojej liście procesów. Jeśli masz kolejkę prac pod pełny etat, podpowiemy, jak bezpiecznie to ułożyć zamiast sprzedawać zewnętrzne wdrożenie.",
      nota: "Krótki formularz zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Od jednego procesu do 8 systemów w 12 miesięcy", href: "/wdrozenia/od-jednego-procesu-do-8-systemow-recykling", etykieta: "Case study" },
      { tytul: "Automatyzacja AI czy zatrudnienie pracownika?", href: "/porownanie/automatyzacja-ai-czy-zatrudnienie-pracownika", etykieta: "Porównanie" },
      { tytul: "Jak pracujemy: czas, model AI, dane i programy", href: "/jak-pracujemy", etykieta: "Zasady" },
    ],
  },
  {
    slug: "agent-ai-czy-klasyczna-automatyzacja",
    metaTitle: "Agent AI czy klasyczna automatyzacja? | LessManual",
    metaDescription:
      "Kiedy wystarczy prosta, tańsza i w 100% przewidywalna automatyzacja regułowa, a kiedy naprawdę potrzebujesz agenta AI? Przykłady z produkcji.",
    etykietaPrawdy: "Porównanie z jawnymi kryteriami",
    krotkiTytul: "Agent AI czy klasyczna automatyzacja",
    h1: "Agent AI czy klasyczna automatyzacja: kiedy wystarczy prostszy automat?",
    pierwsze50Slow:
      "Jeśli proces ma stałe wejście, stały format pliku i jasne reguły „jeśli A, zrób B”, wybierz klasyczną automatyzację: jest tańsza, szybsza i nigdy nie zmyśla. Agenta AI warto użyć dopiero tam, gdzie dane przychodzą w nieuporządkowanych mailach, skanach albo rozmowach. Najlepsze systemy łączą oba podejścia w jednym procesie.",
    opcjaA: {
      nazwa: "Agent AI (model językowy z narzędziami i bramkami)",
      krotkaNazwa: "Agent AI",
      podsumowanie:
        "Rozumie swobodny tekst, różne układy PDF-ów, maile pisane po swojemu i niejednoznaczne opisy, a potem układa je w sztywną strukturę.",
    },
    opcjaB: {
      nazwa: "Klasyczna automatyzacja (kod i sztywne reguły)",
      krotkaNazwa: "Klasyczna automatyzacja",
      podsumowanie:
        "Deterministyczny program: dla tych samych danych wejściowych zawsze daje dokładnie ten sam wynik, w ułamku sekundy i bez kosztu modelu językowego.",
    },
    kryteriaNaglowek: "Porównanie według jawnych kryteriów",
    kryteria: [
      {
        kryterium: "Format danych wejściowych",
        opcjaA: "Radzi sobie z mailami od ludzi, zdjęciami, skanami z pieczątkami i różnymi szablonami PDF.",
        opcjaB: "Wymaga stałego formatu (XML, CSV, ten sam formularz, stałe API bez niespodzianek).",
      },
      {
        kryterium: "Powtarzalność wyniku",
        opcjaA: "Probabilistyczna: wymaga sztywnej walidacji, testów na niewidzianych próbkach i bramki pewności.",
        opcjaB: "100% powtarzalna: ta sama reguła zadziała identycznie za pierwszym i za milionowym razem.",
      },
      {
        kryterium: "Koszt bieżący działania",
        opcjaA: "Zmienny koszt wywołań modelu AI zależny od objętości tekstów i dokumentów.",
        opcjaB: "Bliski zera w utrzymaniu chmurowym przy prostych skryptach i regułach.",
      },
      {
        kryterium: "Szybkość działania",
        opcjaA: "Od kilku do kilkudziesięciu sekund na złożony dokument lub analizę.",
        opcjaB: "Milisekundy przy porównywaniu liczb, stawek i reguł warunkowych.",
      },
      {
        kryterium: "Gdzie najczęściej zawodzi",
        opcjaA: "Gdy bez twardych reguł próbuje liczyć matematykę, stawki podatkowe albo zgadywać brakujące pola.",
        opcjaB: "Gdy kontrahent zmieni jedną kolumnę w fakturze albo napisze wyjątek w treści maila zamiast w tabeli.",
      },
      {
        kryterium: "Koszt budowy i testowania",
        opcjaA: "Wymaga zbioru prawdziwych przykładów testowych i sprawdzania przypadków granicznych.",
        opcjaB: "Szybsza i tańsza w budowie, dopóki wejście nie rozrasta się w setki wyjątków tekstowych.",
      },
    ],
    wadyNaglowek: "Uczciwe wady obu opcji",
    wadyWstep:
      "Nie wciskamy AI tam, gdzie zwykły skrypt zadziała lepiej. Zobacz ograniczenia obu podejść.",
    wadyOpcjiA: {
      tytul: "Wady agenta AI (tam, gdzie często jest nadużywany)",
      punkty: [
        "Ma zmienne koszty modeli AI, które przy źle zaprojektowanym procesie potrafią rosnąć szybciej niż korzyść biznesowa.",
        "Wymaga testów na niewidzianych wcześniej przykładach oraz twardych bramek zatrzymania przy niskiej pewności.",
        "Jest wolniejszy i mniej przewidywalny od kodu przy prostej matematyce, sumowaniu kwot i twardych progach cenowych.",
      ],
    },
    wadyOpcjiB: {
      tytul: "Wady klasycznej automatyzacji regułowej",
      punkty: [
        "Wykłada się, gdy każdy klient przysyła zamówienie w innym PDF-ie albo opisuje je zwykłym mailem.",
        "Przy dużej liczbie wyjątków językowych lista sztywnych reguł „jeśli słowo X” staje się krucha i droga w utrzymaniu.",
        "Nie potrafi streścić długiego przetargu ani ocenić z kontekstu, czy dane ogłoszenie pasuje do oferty firmy.",
      ],
    },
    decyzjaNaglowek: "Kiedy wybrać którą drogę",
    kiedyWybracA: {
      tytul: "Wybierz agenta AI, gdy:",
      punkty: [
        "Dane przychodzą od ludzi w dowolnej formie: maile, skany pism, zróżnicowane PDF-y, opisy przetargów.",
        "Trzeba zrozumieć kontekst, zaklasyfikować sprawę albo wyciągnąć konkretne pola z nieuporządkowanego tekstu.",
        "Masz przynajmniej 20 prawdziwych spraw z przeszłości, na których można rzetelnie przetestować jakość przed startem.",
      ],
    },
    kiedyWybracB: {
      tytul: "Wybierz klasyczną automatyzację, gdy:",
      punkty: [
        "Dane są już ustrukturyzowane (API, plik CSV/XML, formularz ze stałymi polami).",
        "Potrzebujesz liczyć marżę, paliwo, myto, podatki albo wykrywać duplikaty po identyfikatorze.",
        "Każde odstępstwo od sztywnej reguły jest błędem i nie potrzebujesz interpretacji języka.",
      ],
    },
    kiedyPolaczyc: {
      tytul: "Najlepsza architektura w praktyce: AI czyta, kod liczy i pilnuje",
      opis: "W większości naszych systemów produkcyjnych model AI służy wyłącznie do zrozumienia tekstu lub skanu, a wszystkie obliczenia, wykrywanie duplikatów, uprawnienia i blokady wykonuje zwykły, w 100% przewidywalny kod.",
    },
    przykladZPraktyki: {
      tytul: "Przykład z naszej praktyki",
      opis: "W systemie spedycyjnym dla TIMOCOM (344 824 przejrzane oferty) liczenie paliwa, myta i progu opłacalności robią czyste reguły w kodzie, bez modelu językowego. Natomiast w archiwum korespondencji (25 pism) model AI odczytuje nadawcę i spółkę ze skanu, a reguły w kodzie pilnują nazw plików i odrzuciły 6 duplikatów.",
    },
    cta: {
      naglowek: "Nie wiesz, czy Twój proces wymaga AI, czy prostszego automatu?",
      opis: "Sprawdzimy to na próbce Twoich danych. Jeśli wystarczy prosta automatyzacja bez modelu AI, zbudujemy właśnie ją, bo będzie tańsza i pewniejsza. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
      nota: "Krótki formularz przed rozmową zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "System AI na miarę czy gotowy chatbot?", href: "/porownanie/system-ai-na-miare-czy-gotowy-chatbot", etykieta: "Porównanie" },
      { tytul: "Automatyzacja spedycji TIMOCOM i Trans.eu", href: "/wdrozenia/automatyzacja-spedycji-timocom-trans-eu", etykieta: "Case study" },
      { tytul: "Jak nasz AI-OS pracuje codziennie w LessManual", href: "/ai-os-jak-pracujemy-codziennie", etykieta: "AI-OS" },
    ],
  },
  {
    slug: "automatyzacja-ai-czy-zatrudnienie-pracownika",
    metaTitle: "Automatyzacja AI czy zatrudnienie pracownika? | LessManual",
    metaDescription:
      "Kiedy lepiej zatrudnić nową osobę, a kiedy wdrożyć system AI? Uczciwe kryteria, wady obu dróg i realia firm 10-100 osób bez zmyślonych oszczędności.",
    etykietaPrawdy: "Porównanie z jawnymi kryteriami",
    krotkiTytul: "Automatyzacja AI czy nowy pracownik",
    h1: "Automatyzacja AI czy zatrudnienie pracownika: kiedy co się naprawdę opłaca?",
    pierwsze50Slow:
      "Nowego pracownika zatrudnij wtedy, gdy brakuje Ci rąk do relacji z klientami, negocjacji, obsługi reklamacji i elastycznych zadań bez powtarzalnego schematu. System AI wygrywa przy dużej liczbie powtarzalnych dokumentów, sprawdzeń i zapytań, gdzie liczy się praca bez urlopów i błędów zmęczenia. Najczęściej wygrywa połączenie obu.",
    opcjaA: {
      nazwa: "System AI przejmujący powtarzalną część pracy",
      krotkaNazwa: "Automatyzacja AI",
      podsumowanie:
        "Zdejmuje z obecnego zespołu przepisywanie dokumentów, poranne skanowanie źródeł, selekcję ofert lub wstępne przygotowanie szkiców.",
    },
    opcjaB: {
      nazwa: "Zatrudnienie nowego pracownika",
      krotkaNazwa: "Nowy pracownik",
      podsumowanie:
        "Dodatkowa osoba w zespole zdolna do rozmów, relacji, oceniania nietypowych sytuacji i elastycznego reagowania na zmienne priorytety.",
    },
    kryteriaNaglowek: "Porównanie według jawnych kryteriów",
    kryteria: [
      {
        kryterium: "Rodzaj wykonywanej pracy",
        opcjaA: "Powtarzalne schematy, duży wolumen dokumentów, ogłoszeń, skanów lub zapytań o stałej strukturze celu.",
        opcjaB: "Rozmowy handlowe, negocjacje, trudne reklamacje, wizyty u klientów i zadania zmieniające się z tygodnia na tydzień.",
      },
      {
        kryterium: "Dostępność i skala w szczytach",
        opcjaA: "Pracuje o 6:45 rano, w weekend i przy nagłym skoku liczby spraw bez nadgodzin i zmęczenia.",
        opcjaB: "Stała liczba godzin w tygodniu, urlopy, zwolnienia lekarskie i naturalny spadek koncentracji przy monotonnej pracy.",
      },
      {
        kryterium: "Koszt w czasie",
        opcjaA: "Jednorazowe wdrożenie etapu (zwykle od kilkunastu tysięcy złotych netto) plus znacznie niższa opieka miesięczna.",
        opcjaB: "Stały koszt wynagrodzenia z narzutami co miesiąc przez cały okres zatrudnienia plus koszt rekrutacji i wdrożenia.",
      },
      {
        kryterium: "Radzenie sobie z wyjątkami",
        opcjaA: "Słabe bez człowieka: nietypową sprawę musi zatrzymać i przekazać do decyzji pracownika.",
        opcjaB: "Bardzo wysokie: człowiek zadzwoni, dopyta, połączy fakty i weźmie odpowiedzialność za decyzję.",
      },
      {
        kryterium: "Czas potrzebny od obecnego zespołu na starcie",
        opcjaA: "Wymaga spisania jasnych zasad i sprawdzenia próbek przed startem.",
        opcjaB: "Wymaga rekrutacji, przeszkolenia z programów firmy i codziennego nadzoru w pierwszych miesiącach.",
      },
      {
        kryterium: "Ryzyko przy niskim wolumenie spraw",
        opcjaA: "Wysokie: automat dla 10 dokumentów miesięcznie po prostu się nie zwróci.",
        opcjaB: "Niskie: pracownik między dokumentami obsłuży telefon, paczki albo sprawy administracyjne.",
      },
    ],
    wadyNaglowek: "Uczciwe wady obu opcji",
    wadyWstep:
      "Automatyzacja nie zastępuje ludzi wszędzie, a nowy etat nie rozwiązuje każdego wąskiego gardła. Zaczynamy od wad systemu AI.",
    wadyOpcjiA: {
      tytul: "Wady automatyzacji AI (naszego rozwiązania)",
      punkty: [
        "Nie zastąpi człowieka w relacjach, negocjacjach, telefonach reklamacyjnych ani w decyzjach wymagających zdrowego rozsądku.",
        "Wymaga na starcie wkładu czasu zespołu na spisanie zasad i daje mierzalny zwrot dopiero wtedy, gdy proces ma stały, powtarzalny wolumen.",
        "Nie zrobi „przy okazji” pięciu drobnych zadań biurowych spoza swojego zakresu, tak jak nowy pracownik.",
      ],
    },
    wadyOpcjiB: {
      tytul: "Wady zatrudnienia nowego pracownika do monotonnej pracy",
      punkty: [
        "Dobre osoby szybko męczą się całodniowym przepisywaniem PDF-ów albo przeklikiwaniem giełd, co prowadzi do rotacji i pomyłek.",
        "Gdy rośnie wolumen spraw (np. setki tysięcy ogłoszeń giełdowych albo tysiące źródeł przetargowych), jeden etat fizycznie nie wystarczy.",
        "Koszt etatu wraca co miesiąc na stałe, a w razie odejścia pracownika firmę czeka kolejna rekrutacja i szkolenie od zera.",
      ],
    },
    decyzjaNaglowek: "Kiedy wybrać którą drogę",
    kiedyWybracA: {
      tytul: "Wybierz automatyzację AI, gdy:",
      punkty: [
        "Obecny zespół marnuje czas na powtarzalne przepisywanie, sprawdzanie setek ogłoszeń lub porządkowanie skanów zamiast rozmawiać z klientami.",
        "Proces ma wyraźny wolumen i da się zapisać reguły: co system robi sam, a kiedy pyta człowieka.",
        "Chcesz zwiększyć przepustowość obecnych specjalistów bez dokładania kolejnego etatu administracyjnego.",
      ],
    },
    kiedyWybracB: {
      tytul: "Wybierz nowego pracownika, gdy:",
      punkty: [
        "Wąskim gardłem są rozmowy z klientami, obsługa na miejscu, negocjacje albo fizyczna realizacja usług.",
        "Zadania w firmie są bardzo różnorodne i żadna pojedyncza czynność nie powtarza się wystarczająco często.",
        "Proces nie jest jeszcze poukładany w firmie i sam nie wiesz, według jakich zasad powinien przebiegać.",
      ],
    },
    kiedyPolaczyc: {
      tytul: "Najczęstszy wygrany scenariusz: obecny zespół plus system",
      opis: "W firmach 10-100 osób system AI rzadko zwalnia kogokolwiek. Zamiast tego zdejmuje nudną, masową część pracy, dzięki czemu obecni handlowcy, spedytorzy i administracja obsługują większą skalę bez dokupywania kolejnego etatu do wklepywania danych.",
    },
    przykladZPraktyki: {
      tytul: "Przykład z naszej praktyki",
      opis: "Żaden pojedynczy pracownik nie przejrzy ręcznie 344 824 ofert na TIMOCOM w dwa tygodnie ani ponad 3 000 list przetargów każdego ranka. Z drugiej strony system nie zadzwoni do przewoźnika i nie zamknie umowy z klientem. Dlatego w obu wdrożeniach system robi odsiew, a doświadczony człowiek prowadzi rozmowę.",
    },
    cta: {
      naglowek: "Zastanawiasz się, czy lepiej dołożyć etat, czy odciążyć obecny zespół systemem?",
      opis: "Rozpiszemy z Tobą, która część pracy jest powtarzalna, a która wymaga człowieka. Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto, a decyzję podejmujesz po twardym rachunku.",
      nota: "Formularz przed rozmową zajmuje około 2 minut.",
    },
    powiazane: [
      { tytul: "Agencja AI czy własny programista na etat?", href: "/porownanie/agencja-ai-czy-wlasny-programista", etykieta: "Porównanie" },
      { tytul: "Automatyzacja spedycji TIMOCOM i Trans.eu", href: "/wdrozenia/automatyzacja-spedycji-timocom-trans-eu", etykieta: "Case study" },
      { tytul: "Panel spraw i przetargów dla handlowców", href: "/wdrozenia/panel-spraw-i-przetargow-dla-handlowcow", etykieta: "Case study" },
    ],
  },
];

function utwardzRekordZMeta<
  T extends { metaTitle: string; metaDescription: string; etykietaPrawdy: EtykietaPrawdy },
>(rekord: T): T {
  const { metaTitle, metaDescription, etykietaPrawdy, ...reszta } = rekord;
  return {
    ...(utwardz(reszta) as Omit<T, "metaTitle" | "metaDescription" | "etykietaPrawdy">),
    metaTitle,
    metaDescription,
    etykietaPrawdy,
  } as T;
}

export const WDROZENIA_INDEX = utwardzRekordZMeta(WDROZENIA_INDEX_RAW);
export const POROWNANIE_INDEX = utwardzRekordZMeta(POROWNANIE_INDEX_RAW);

export const CASE_STUDIES: readonly CaseStudyItem[] = CASE_STUDIES_RAW.map((item) => {
  const path = `/wdrozenia/${item.slug}`;
  return utwardzRekordZMeta({
    ...item,
    path,
    url: `${SITE_URL}${path}`,
  });
});

export const AI_OS_PAGE: AiOsPageData = utwardzRekordZMeta(AI_OS_RAW);

export const POROWNANIA: readonly PorownanieItem[] = POROWNANIA_RAW.map((item) => {
  const path = `/porownanie/${item.slug}`;
  return utwardzRekordZMeta({
    ...item,
    path,
    url: `${SITE_URL}${path}`,
  });
});

export function getCaseStudy(slug: string): CaseStudyItem | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

export function getPorownanie(slug: string): PorownanieItem | undefined {
  return POROWNANIA.find((item) => item.slug === slug);
}
