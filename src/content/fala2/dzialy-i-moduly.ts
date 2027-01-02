// Warstwa danych Fali 2 (Część A): 5 stron działów, 13 precyzyjnych podstron modułów/integracji
// oraz strona kosztowa /ile-kosztuje-system-ai (łącznie 19 stron).
// Źródła prawdy:
// - materialy/cto/strona-2027/fala1-cmo/01-mapa-intencji-fala2.md (Części 1 i 2)
// - materialy/cto/strona-2027/fala1-cso/01-katalog-prawdy.md
// - materialy/cto/strona-2027/05-MASTER-PLAN-CEO.md
// Brak nazw klientów w treści publicznej do czasu pisemnych zgód. Zero em-dashy, zero cennika klas.

import { SITE_URL } from "@/content/site";
import { twardeSpacje, utwardz } from "@/lib/twarde-spacje";

export type EtykietaPrawdy =
  | "Działa u klientów"
  | "Pracuje u nas codziennie"
  | "Zbudujemy na Twoich danych";

export type DzialSlug = "logistyka" | "operacje" | "sprzedaz" | "recepcja" | "marketing";

export type FaqPozycja = {
  q: string;
  a: string;
};

export type LinkPowiazany = {
  tytul: string;
  opis: string;
  href: string;
  etykieta?: string;
};

export type DowodFala2 = {
  liczba: string;
  opis: string;
  okres: string;
  branza: string;
};

export type PrzedPo = {
  przed: readonly string[];
  po: readonly string[];
};

export type DzialFala2 = {
  slug: DzialSlug;
  nazwa: string;
  path: string;
  url: string;
  /** Tytuł w Google (do 60 znaków, zwykłe spacje). */
  metaTitle: string;
  /** Opis w Google (do 155 znaków, zwykłe spacje). */
  metaDescription: string;
  h1: string;
  /** Pierwsze 50 słów odpowiadające wprost na H1 (cel GEO). */
  pierwsze50Slow: string;
  etykietaPrawdy: EtykietaPrawdy;
  etykietaDopisek: string;
  przedPo: PrzedPo;
  dowody: readonly DowodFala2[];
  uczciwaUwaga: string;
  powiazaneWdrozenia: readonly LinkPowiazany[];
  faq: readonly FaqPozycja[];
  ctaTekst: string;
  ctaHref: string;
  ctaUwaga: string;
};

export type ModulFala2 = {
  slug: string;
  dzialSlug: DzialSlug;
  dzialNazwa: string;
  nazwaKrotka: string;
  path: string;
  url: string;
  /** Tytuł w Google (do 60 znaków, zwykłe spacje). */
  metaTitle: string;
  /** Opis w Google (do 155 znaków, zwykłe spacje). */
  metaDescription: string;
  h1: string;
  /** Pierwsze 50 słów odpowiadające wprost na H1 (cel GEO). */
  pierwsze50Slow: string;
  etykietaPrawdy: EtykietaPrawdy;
  etykietaDopisek: string;
  krotkiOpis: string;
  problem: string;
  jakDziala: readonly string[];
  poKrokach?: string;
  dowody: readonly DowodFala2[];
  integracje: readonly string[];
  ograniczenia: readonly string[];
  czegoNieZrobi: readonly string[];
  caseStudy?: LinkPowiazany;
  faq: readonly FaqPozycja[];
  ctaTekst: string;
  ctaHref: string;
  ctaUwaga: string;
};

export type CzynnikCeny = {
  tytul: string;
  opis: string;
};

export type TranszaRozliczenia = {
  procent: string;
  moment: string;
  opis: string;
};

export type OpcjaStartu = {
  tytul: string;
  czas: string;
  opis: string;
  korzysc: string;
};

export type StronaKosztowaFala2 = {
  path: "/ile-kosztuje-system-ai";
  url: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  pierwsze50Slow: string;
  etykietaPrawdy: EtykietaPrawdy;
  etykietaDopisek: string;
  zdanieKosztowe: string;
  wyjasnienieKwoty: string;
  czynnikiCeny: readonly CzynnikCeny[];
  rozliczenie: {
    tytul: string;
    wstep: string;
    transze: readonly TranszaRozliczenia[];
    uwaga: string;
  };
  bezpiecznyStart: {
    tytul: string;
    wstep: string;
    opcje: readonly OpcjaStartu[];
  };
  opieka: {
    tytul: string;
    wstep: string;
    zasady: readonly string[];
    uwagaModele: string;
  };
  narzedzia: readonly LinkPowiazany[];
  faq: readonly FaqPozycja[];
  ctaTekst: string;
  ctaHref: string;
  ctaUwaga: string;
};

const DOMYSLNA_UWAGA_CTA =
  "Pierwszy krok to rozmowa z Bartkiem (45 minut, przy Mapie AI lub pilocie 30 minut). Przed nią wypełniasz 7 krótkich pytań, około 2 minut.";

const SUROWE_DZIALY: readonly DzialFala2[] = [
  {
    slug: "logistyka",
    nazwa: "Logistyka",
    path: "/systemy/logistyka",
    url: `${SITE_URL}/systemy/logistyka`,
    metaTitle: "Automatyzacja logistyki i spedycji AI | LessManual",
    metaDescription:
      "Systemy AI dla logistyki: odczyt dokumentów PZ, awizacje dostaw oraz giełdy TIMOCOM i Trans.eu. Sprawdzone w zakładzie recyklingu i spedycji.",
    h1: "Automatyzacja logistyki i spedycji: dokumenty, przywozy i giełdy transportowe",
    pierwsze50Slow:
      "Systemy AI dla logistyki w LessManual przejmują przepisywanie dokumentów przyjęcia, awizacje dostaw oraz sprawdzanie opłacalności ładunków na giełdach TIMOCOM i Trans.eu. Pracują u klientów w branży recyklingu i spedycji: odczytały 330 dokumentów przyjęcia i sprawdziły 344 824 oferty transportowe w grudniu 2026. Zaczynamy od jednego procesu, bez zatrzymywania firmy.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Zakład recyklingu i spółka spedycyjna (odczyt 29.12.2026)",
    przedPo: {
      przed: [
        "Ktoś codziennie przepisuje dokumenty przyjęcia, wagi i ceny ze skanów do arkuszy handlowców.",
        "Handlowiec, logistyka i magazyn ustalają przywozy przez telefon, a właściciel sam pilnuje, co przyjechało.",
        "Spedytor ręcznie odświeża giełdę transportową i liczy na kalkulatorze, czy stawka pokrywa paliwo i myto.",
      ],
      po: [
        "Dokument wysłany mailem sam trafia do właściwego arkusza, a przy brakującym polu system odsyła pytanie.",
        "Handlowiec zgłasza przywóz w jednym panelu, logistyka planuje transport, a magazyn wpisuje przyjęcie.",
        "System co 5 minut skanuje relacje na TIMOCOM, wylicza koszt trasy i podsyła tylko opłacalne ładunki.",
      ],
    },
    dowody: [
      {
        liczba: "330 dokumentów PZ",
        opis: "1 019 pozycji wpisanych przez system ze statusem sukces",
        okres: "23.04 - 11.12.2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
      {
        liczba: "344 824 oferty",
        opis: "przejrzane z TIMOCOM na 88 relacjach, 100 maili do spedytorów i 7 wygranych spraw",
        okres: "16.12 - 29.12.2026",
        branza: "Spółka spedycyjno-transportowa",
      },
      {
        liczba: "25 awizacji",
        opis: "19 przyjętych na zakład po starcie etapu zbudowanego w 15 dni (476 testów odbiorczych)",
        okres: "27.11 - 29.12.2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
    ],
    uczciwaUwaga:
      "Systemy nie negocjują stawek przez telefon i nie podpisują zleceń transportowych za spedytora. Przy wątpliwych polach na dokumencie system zatrzymuje wpis i kieruje sprawę do wyznaczonej osoby.",
    powiazaneWdrozenia: [
      {
        tytul: "Jak zakład recyklingu zautomatyzował dokumenty PZ, przywozy i archiwum pism",
        opis: "330 dokumentów PZ, 25 awizacji dostaw i 25 pism w archiwum z automatycznym odrzucaniem duplikatów.",
        href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling",
        etykieta: "Wdrożenie",
      },
      {
        tytul: "344 tys. ofert z TIMOCOM w dwa tygodnie: automatyzacja w firmie spedycyjnej",
        opis: "Skanowanie 88 relacji co 5 minut, wycena kosztów paliwa i myta oraz wystawianie wygranych zleceń na Trans.eu.",
        href: "/wdrozenia/automatyzacja-spedycji-timocom-trans-eu",
        etykieta: "Wdrożenie",
      },
    ],
    faq: [
      {
        q: "Czy muszę zatrzymać magazyn lub spedycję na czas wdrożenia?",
        a: "Nie. Nowy system testujemy obok bieżącej pracy na nowych dokumentach albo wybranej grupie relacji. Zespół przechodzi na niego dopiero po odbiorze.",
      },
      {
        q: "Od którego modułu w logistyce najlepiej zacząć?",
        a: "Od jednego procesu z największą liczbą powtarzalnych dokumentów albo ręcznego sprawdzania. W zakładzie recyklingu zaczęliśmy od prostego etapu, a potem dokładaliśmy kolejne moduły po odbiorze poprzedniego.",
      },
      {
        q: "Czy system łączy się bezpośrednio z wagą i programem magazynowym?",
        a: "Zależy od programu i tego, jakie połączenie udostępnia. Sprawdzamy to na pierwszej rozmowie. Gdy bezpośrednie połączenie nie ma sensu na start, dane trafiają do arkusza lub pliku importu.",
      },
      {
        q: "Ile kosztuje pierwszy system dla logistyki?",
        a: "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto. Dokładny zakres, efekt zapisany liczbą i cenę każdego etapu dostajesz na piśmie po rozmowie.",
      },
    ],
    ctaTekst: "Porozmawiaj o logistyce",
    ctaHref: "/?system=logistyka#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "operacje",
    nazwa: "Operacje",
    path: "/systemy/operacje",
    url: `${SITE_URL}/systemy/operacje`,
    metaTitle: "Automatyzacja operacji, zamówień i dokumentów | LessManual",
    metaDescription:
      "Łączymy skrzynkę mailową, dokumenty i programy ERP (Subiekt, Optima, enova365) w jeden proces. Archiwum pism i panel firmy działają u klientów.",
    h1: "Automatyzacja operacji w firmie: zamówienia, pisma i jeden panel kontroli",
    pierwsze50Slow:
      "Systemy operacyjne LessManual łączą skrzynkę mailową, dokumenty i programy magazynowe lub księgowe w jeden działający proces. U naszego klienta z branży recyklingu działają archiwum korespondencji i panel kontrolny, który zebrał 310 spraw od końca września 2026. System nie zgaduje brakujących danych: w wątpliwych przypadkach pyta wyznaczoną osobę.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Archiwum pism i panel firmy w produkcji; integracje ERP budujemy na Twoich danych",
    przedPo: {
      przed: [
        "Zamówienia przychodzą w mailach, PDF-ach i arkuszach, a dwie osoby ręcznie przepisują je do ERP.",
        "Skany pism i umów lądują w losowych folderach pod nazwami ze skanera, czasem podwójnie.",
        "W firmie działa kilka narzędzi, ale właściciel nie widzi w jednym miejscu, co utknęło i u kogo.",
      ],
      po: [
        "System odczytuje zamówienie i dopasowuje kartotekę produktu, a pracownik zatwierdza gotowy szkic.",
        "Skan pisma sam dostaje nazwę z datą, spółką i nadawcą, trafia do właściwego folderu, a duplikaty są odrzucane.",
        "Właściciel otwiera jeden panel i widzi status każdej sprawy oraz cotygodniowe podsumowanie bez odpytywania zespołu.",
      ],
    },
    dowody: [
      {
        liczba: "310 spraw",
        opis: "zebranych w jednym panelu właściciela (57 kontaktów podjętych, 40 próśb o ofertę)",
        okres: "29.09 - 29.12.2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
      {
        liczba: "25 pism",
        opis: "17 zapisanych w pełni automatycznie, 8 po potwierdzeniu pracownika, 6 odrzuconych duplikatów",
        okres: "20.10 - 29.12.2026",
        branza: "Dwie spółki z grupy przemysłowej",
      },
      {
        liczba: "8 systemów",
        opis: "uruchamianych etapami przez 12 miesięcy w dwóch spółkach jednego właściciela",
        okres: "XII 2025 - XII 2026",
        branza: "Zakład recyklingu i spółka spedycyjna",
      },
    ],
    uczciwaUwaga:
      "Archiwum korespondencji i panel firmy pracują produkcyjnie u klientów. Integracje z Subiekt GT, Subiekt nexo, Comarch ERP Optima i enova365 budujemy pod konkretny układ danych klienta i bez zatwierdzenia człowieka system nie wystawia faktur.",
    powiazaneWdrozenia: [
      {
        tytul: "Od jednego procesu do 8 systemów AI w rok: historia dwóch spółek",
        opis: "Jak bezpiecznie zacząć od jednego wąskiego gardła i dokładać kolejne moduły dopiero po odbiorze.",
        href: "/wdrozenia/od-jednego-procesu-do-8-systemow-recykling",
        etykieta: "Wdrożenie",
      },
      {
        tytul: "Agent AI czy klasyczna automatyzacja: kiedy wystarczy prostszy automat?",
        opis: "Uczciwe kryteria wyboru między prostymi regułami a systemem z modelem AI.",
        href: "/porownanie/agent-ai-czy-klasyczna-automatyzacja",
        etykieta: "Porównanie",
      },
    ],
    faq: [
      {
        q: "Czy muszę wymieniać Subiekta, Optimę albo enova365, żeby wdrożyć automatyzację?",
        a: "Nie. Budujemy system wokół programów, na których już pracuje firma. Na rozmowie sprawdzamy, czy dane najlepiej przekazać przez interfejs programu, czy przez plik importu.",
      },
      {
        q: "Co się stanie, gdy klient wyśle zamówienie z błędną nazwą towaru albo bez ilości?",
        a: "System nie zgaduje i nie wrzuca śmieci do ERP. Zatrzymuje pozycję do decyzji pracownika i jasno pokazuje, czego brakuje.",
      },
      {
        q: "Czy archiwum pism obsłuży więcej niż jedną spółkę?",
        a: "Tak. W działającym wdrożeniu jeden system rozpoznaje nadawcę, datę i właściwą spółkę dla dwóch powiązanych firm oraz odkłada pliki w osobnych strukturach folderów.",
      },
      {
        q: "Gdzie przechowywane są nasze dokumenty?",
        a: "Standardowo na infrastrukturze w Unii Europejskiej albo w chmurze Twojej firmy, na przykład w Microsoft 365 SharePoint. Przed przekazaniem danych podpisujemy umowę powierzenia.",
      },
    ],
    ctaTekst: "Porozmawiaj o operacjach",
    ctaHref: "/?system=operacje#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "sprzedaz",
    nazwa: "Sprzedaż",
    path: "/systemy/sprzedaz",
    url: `${SITE_URL}/systemy/sprzedaz`,
    metaTitle: "Automatyzacja sprzedaży B2B: przetargi, CRM | LessManual",
    metaDescription:
      "Monitoring przetargów, okazje sprzedażowe, notatki ze spotkań do CRM i oferty z cennika. 96 przetargów i 182 sygnały z firm u klienta B2B.",
    h1: "Automatyzacja sprzedaży B2B: przetargi, okazje i porządek w CRM",
    pierwsze50Slow:
      "Automatyzacja sprzedaży B2B zdejmuje z handlowców szukanie okazji, przepisywanie notatek i składanie ofert. U klienta pod NDA system dostarczył 967 firm dla ponad 50 handlowców (X-XII 2026), a w zakładzie recyklingu 96 przetargów i 182 sygnały z firm. Rozmowę i zamknięcie sprzedaży zawsze prowadzi Twój handlowiec.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "967 firm dla 50+ handlowców (NDA) oraz przetargi i sygnały w produkcji; notatki CRM i oferty pracują u nas",
    przedPo: {
      przed: [
        "Handlowcy dowiadują się o przetargach i inwestycjach w firmach za późno, bo nikt nie ma czasu codziennie przeglądać setek stron.",
        "Po spotkaniach i telefonach ustalenia zostają w notesie albo w głowie handlowca, a CRM świeci pustkami.",
        "Złożenie powtarzalnej oferty PDF lub DOCX zajmuje kilka godzin, przez co klient wybiera szybszą konkurencję.",
      ],
      po: [
        "Rano handlowiec dostaje gotową listę przetargów i sygnałów z firm z Polski i zagranicy razem z powodem kontaktu.",
        "Krótka notatka głosowa albo nagranie spotkania zamienia się w gotowy wpis w HubSpot lub Pipedrive z kolejnymi krokami.",
        "System składa projekt wyceny z aktualnego cennika w układzie graficznym firmy, a człowiek zatwierdza cenę i wysyłkę.",
      ],
    },
    dowody: [
      {
        liczba: "967 firm · 50+ osób",
        opis: "firm z powodem do rozmowy, briefem i osobą decyzyjną ze źródłem; ponad 50 osób pracuje na nich w jednym panelu",
        okres: "12.10 - 11.12.2026",
        branza: "Zespół sprzedaży B2B (klient pod NDA)",
      },
      {
        liczba: "96 przetargów",
        opis: "przekazanych handlowcom z porannego skanu ponad 3 000 list ogłoszeń dziennie",
        okres: "04.09 - 14.12.2026",
        branza: "Zakład recyklingu (dział handlowy)",
      },
      {
        liczba: "182 sygnały z firm",
        opis: "106 z zagranicy i 76 z Polski, z powodem do rozmowy i przypisaniem do handlowca",
        okres: "19.10 - 29.12.2026",
        branza: "Zakład recyklingu (dział handlowy)",
      },
      {
        liczba: "310 spraw w panelu",
        opis: "z widocznym statusem każdego handlowca, w tym 40 spraw na etapie prośby o ofertę",
        okres: "29.09 - 29.12.2026",
        branza: "Zakład recyklingu (dział handlowy)",
      },
    ],
    uczciwaUwaga:
      "System nie zamyka sprzedaży za handlowca i nie wysyła ofert bez zgody człowieka. U klienta w panelu widać 40 próśb o ofertę, ale na koniec grudnia 2026 nie ma jeszcze wpisanych wygranych kwot w złotych, więc nie obiecujemy konkretnego przychodu.",
    powiazaneWdrozenia: [
      {
        tytul: "967 firm z powodem do rozmowy: codzienny panel dla ponad 50 handlowców (NDA)",
        opis: "Wyszukiwarka firm B2B działająca codziennie od 12.10.2026 z briefem, osobą decyzyjną ze źródłem i danymi z rejestrów.",
        href: "/wdrozenia/wyszukiwarka-firm-dla-50-handlowcow",
        etykieta: "Wdrożenie",
      },
      {
        tytul: "310 spraw sprzedażowych w 3 miesiące: przetargi i sygnały w przemyśle",
        opis: "Pełny obraz wdrożenia: co zadziałało od razu, a co domykamy w raportowaniu wygranych.",
        href: "/wdrozenia/panel-spraw-i-przetargow-dla-handlowcow",
        etykieta: "Wdrożenie",
      },
      {
        tytul: "AI-OS w LessManual: jak nasze systemy pracują codziennie w firmie",
        opis: "Zobacz, jak sami korzystamy z automatycznych notatek, poczty i ofertowania każdego dnia.",
        href: "/ai-os-jak-pracujemy-codziennie",
        etykieta: "U nas codziennie",
      },
    ],
    faq: [
      {
        q: "Czy system sam wysyła maile lub oferty do klientów?",
        a: "Nie bez Twojej wyraźnej decyzji. W ofertowaniu i notatkach CRM system przygotowuje gotowy szkic, a handlowiec albo właściciel zatwierdza cenę i wysyłkę.",
      },
      {
        q: "Czy monitoring przetargów działa także poza Polską?",
        a: "Tak. U naszego klienta system codziennie szuka okazji w Polsce, Niemczech i Czechach, a trafne sprawy kieruje do handlowca odpowiedzialnego za dany rynek.",
      },
      {
        q: "Z jakimi CRM-ami łączycie notatki ze spotkań?",
        a: "Najczęściej z HubSpot i Pipedrive, ale łączymy się też z własnymi bazami i arkuszami, jeśli firma jeszcze nie korzysta z klasycznego CRM.",
      },
      {
        q: "Co, jeśli system podsuwa nietrafione przetargi albo sygnały?",
        a: "Handlowiec oznacza sprawę jako odrzuconą i jednym zdaniem podaje powód. Na tej podstawie w ramach opieki zawężamy kryteria i wycinamy nietrafione kategorie.",
      },
    ],
    ctaTekst: "Porozmawiaj o sprzedaży",
    ctaHref: "/?system=sprzedaz#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "recepcja",
    nazwa: "Recepcja",
    path: "/systemy/recepcja",
    url: `${SITE_URL}/systemy/recepcja`,
    metaTitle: "AI recepcja i obsługa telefonów dla firm | LessManual",
    metaDescription:
      "System AI dla recepcji odbiera powtarzalne pytania z telefonu i maila, sprawdza wolne terminy i przekazuje trudne sprawy zespołowi.",
    h1: "AI recepcja i obsługa zapytań: telefony, maile i umawianie terminów",
    pierwsze50Slow:
      "System AI dla recepcji odbiera powtarzalne pytania z maila i telefonu, sprawdza wolne terminy w kalendarzu firmy i przekazuje trudne sprawy od razu do właściwej osoby. Budujemy go pod Twoje reguły i cennik, na Twoich danych. System nie udziela porad prawnych ani medycznych i nie zmyśla terminów.",
    etykietaPrawdy: "Zbudujemy na Twoich danych",
    etykietaDopisek: "Opis procesu, integracji i ograniczeń; zero udawanych liczb z produkcji",
    przedPo: {
      przed: [
        "Gdy linia jest zajęta albo klient dzwoni po godzinach pracy, połączenie przepada i dzwoni do konkurencji.",
        "Recepcja albo biuro odpowiada dziesiątki razy dziennie na te same pytania o cennik, dojazd i wolne terminy.",
        "Po rozmowie telefonicznej brakuje notatki, o co klient pytał i kto ma oddzwonić.",
      ],
      po: [
        "Agent głosowy lub asystent mailowy odpowiada od razu po polsku według aktualnego cennika i zasad firmy.",
        "System sprawdza wolne okienka w kalendarzu, zbiera dane do kontaktu i zapisuje propozycję terminu.",
        "Nietypowe reklamacje, prośby o wyjątki i pytania spoza bazy wiedzy trafiają od razu do pracownika z krótkim podsumowaniem.",
      ],
    },
    dowody: [],
    uczciwaUwaga:
      "Ten moduł ma u nas etykietę „Zbudujemy na Twoich danych”: nie pokazujemy zmyślonych procentów odebranych telefonów ani projektów, które nie pracują dziś na produkcji. Zaczynamy od testu na Twoich prawdziwych scenariuszach pytań.",
    powiazaneWdrozenia: [
      {
        tytul: "System AI na miarę czy gotowy chatbot: co wybrać dla firmy 10-100 osób?",
        opis: "Kiedy wystarczy prosty gotowy chatbot w abonamencie, a kiedy potrzebujesz integracji z kalendarzem i programami firmy.",
        href: "/porownanie/system-ai-na-miare-czy-gotowy-chatbot",
        etykieta: "Porównanie",
      },
      {
        tytul: "Automatyzacja obsługi klienta: 5 procesów, od których warto zacząć",
        opis: "Praktyczny przegląd zapytań, które da się odciążyć bez pogorszenia kontaktu z klientem.",
        href: "/blog/automatyzacja-obslugi-klienta-5-procesow",
        etykieta: "Artykuł",
      },
    ],
    faq: [
      {
        q: "Czy klient usłyszy, że rozmawia z systemem AI?",
        a: "Tak. Stawiamy na pełną przejrzystość: rozmówca od początku wie, że łączy się z asystentem głosowym firmy, i w każdej chwili może poprosić o kontakt z człowiekiem.",
      },
      {
        q: "Czy agent głosowy zastąpi całą recepcję?",
        a: "Nie. Przejmuje powtarzalne pytania, połączenia przy zajętej linii i godziny poza pracą biura. Złożone rozmowy, reklamacje i sprzedaż zostają po stronie Twojego zespołu.",
      },
      {
        q: "Jak dbacie o to, żeby system nie obiecał klientowi złej ceny albo nieistniejącego terminu?",
        a: "Agent odpowiada wyłącznie z zatwierdzonej bazy wiedzy i sprawdza prawdziwy kalendarz. Jeśli nie ma odpowiedzi w materiałach firmy, nie zgaduje, tylko zapisuje prośbę o oddzwonienie.",
      },
      {
        q: "Czy można najpierw przetestować recepcję AI bez ryzyka?",
        a: "Tak. Możemy zacząć od dwutygodniowego pilota na ograniczonym zestawie pytań i testowym numerze, zanim podłączysz system pod główną linię firmy.",
      },
    ],
    ctaTekst: "Porozmawiaj o recepcji AI",
    ctaHref: "/?system=recepcja#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "marketing",
    nazwa: "Marketing",
    path: "/systemy/marketing",
    url: `${SITE_URL}/systemy/marketing`,
    metaTitle: "Automatyzacja marketingu i treści SEO AI | LessManual",
    metaDescription:
      "Poradniki i rankingi produktów na danych Twojego sklepu pod Google i AI. 9 843 kliknięcia z nowych wpisów w 2026 oraz 87 zleceń w 6 tygodni.",
    h1: "Automatyzacja marketingu i treści SEO na danych Twojego sklepu",
    pierwsze50Slow:
      "System treści SEO i GEO przygotowuje poradniki oraz rankingi produktów bezpośrednio na podstawie parametrów, cen i stanów magazynowych Twojego sklepu. W 2026 roku nowe wpisy z naszego systemu dały sklepowi z oświetleniem LED 9 843 kliknięcia z Google i pierwsze cytowania w AI Overviews. Nic nie wychodzi bez akceptacji.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Dwa sklepy internetowe LED oraz firma copywriterska i SEO (odczyt XII 2026)",
    przedPo: {
      przed: [
        "Sklep nie ma czasu na regularne poradniki i porównania, więc ruch organiczny przejmuje konkurencja.",
        "Teksty pisane z ogólnych czatów zmyślają parametry produktów, linkują niedostępne modele i nie pasują do stylu sklepu.",
        "Agencja SEO traci godziny na ręczne składanie wytycznych frazowych i formatowanie długich dokumentów w Google Docs.",
      ],
      po: [
        "System pobiera prawdziwe parametry, ceny i dostępność z katalogu sklepu i przygotowuje plan wpisów do akceptacji.",
        "Gotowe poradniki i rankingi mają wbudowaną bramkę jakości, spójne nagłówki i odpowiadają wprost na pytania kupujących.",
        "W agencji SEO system sam pobiera wytyczne frazowe, sprawdza tekst bramką jakości i eksportuje gotowy dokument do Google Docs i DOCX.",
      ],
    },
    dowody: [
      {
        liczba: "9 843 kliknięcia",
        opis: "z Google z 233 nowych wpisów (w tym 18 rankingów) w dwóch sklepach LED, 19% ruchu bloga w grudniu",
        okres: "01.01 - 26.12.2026",
        branza: "Dwa sklepy z oświetleniem LED",
      },
      {
        liczba: "87 zleceń, 0 błędów",
        opis: "obsłużonych w pierwsze 6 tygodni (do 30.06 ponad 175 wierszy), 194 testy automatyczne",
        okres: "V - XII 2026",
        branza: "Firma copywriterska i SEO",
      },
      {
        liczba: "2 cytowania AI",
        opis: "pierwsze cytowania bloga w Google AI Overviews dla mierzonych fraz produktowych",
        okres: "pomiar 22.12.2026",
        branza: "Sklep z oświetleniem LED",
      },
    ],
    uczciwaUwaga:
      "System treści nie gwarantuje sprzedaży ani pierwszych miejsc w Google z dnia na dzień. Starsze wpisy na stronie potrafią tracić ruch przez zmiany wyszukiwarki, a ostateczny plan publikacji zawsze zatwierdza właściciel lub redaktor.",
    powiazaneWdrozenia: [
      {
        tytul: "9 843 kliknięcia z nowych wpisów w rok: system treści dla sklepu LED",
        opis: "233 nowe poradniki i rankingi w dwóch sklepach oraz 18-19% udziału nowych treści w kliknięciach bloga.",
        href: "/wdrozenia/tresci-seo-sklep-led-google",
        etykieta: "Wdrożenie",
      },
      {
        tytul: "Agent treści SEO dla agencji: 87 zleceń w 6 tygodni bez błędów",
        opis: "Połączenie z Google Sheets, API Senuto, bramką jakości i eksportem gotowego formatu do Google Docs.",
        href: "/wdrozenia/agent-tresci-seo-agencja",
        etykieta: "Wdrożenie",
      },
    ],
    faq: [
      {
        q: "Czy system publikuje artykuły na blogu bez mojej zgody?",
        a: "Nie. Właściciel albo osoba z zespołu zatwierdza plan tematów i harmonogram publikacji, a przy nowych kategoriach także gotowe szkice przed wyjściem na stronę.",
      },
      {
        q: "Skąd system zna parametry i ceny naszych produktów?",
        a: "Czyta je bezpośrednio z Twojego sklepu, pliku produktowego albo bazy katalogowej. Nie zmyśla specyfikacji z pamięci modelu.",
      },
      {
        q: "Czy to działa też dla agencji SEO, która obsługuje wielu klientów?",
        a: "Tak. Zbudowaliśmy osobny system dla firmy copywriterskiej i SEO połączony z Google Sheets, API Senuto i eksportem sformatowanych dokumentów do Google Docs oraz DOCX.",
      },
      {
        q: "Czy treści są przygotowane tylko pod Google, czy też pod odpowiedzi AI?",
        a: "Pod oba źródła: każdy poradnik i ranking ma zwięzłą odpowiedź na początku, twarde parametry w tabelach i konkretne pytania FAQ, które ułatwiają cytowanie w AI Overviews.",
      },
    ],
    ctaTekst: "Porozmawiaj o treściach SEO",
    ctaHref: "/?system=marketing#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
];

const SUROWE_MODULY: readonly ModulFala2[] = [
  // --- LOGISTYKA (3 moduły) ---
  {
    slug: "odczyt-dokumentow",
    dzialSlug: "logistyka",
    dzialNazwa: "Logistyka",
    nazwaKrotka: "Odczyt dokumentów i faktur",
    path: "/systemy/logistyka/odczyt-dokumentow",
    url: `${SITE_URL}/systemy/logistyka/odczyt-dokumentow`,
    metaTitle: "Odczyt dokumentów i faktur AI z maila do ERP | LessManual",
    metaDescription:
      "Automatyczny odczyt PZ, WZ i faktur z maila do arkusza lub ERP. W zakładzie recyklingu system wpisał 330 dokumentów przyjęcia (1 019 pozycji).",
    h1: "Automatyczny odczyt dokumentów i faktur z maila do programu firmy",
    pierwsze50Slow:
      "System odczytu dokumentów pobiera PDF-y i skany z wyznaczonej skrzynki mailowej, wyciąga pozycje, ilości, wagi oraz ceny i wpisuje je wprost do arkusza lub programu firmy. W zakładzie recyklingu od kwietnia do grudnia 2026 wpisał 330 dokumentów przyjęcia (1 019 pozycji). Nieczytelnych pól nie zgaduje, tylko wysyła pytanie do pracownika.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Zakład recyklingu: 330 dokumentów PZ (1 019 pozycji), 23.04 - 11.12.2026",
    krotkiOpis:
      "Odbiera PDF-y i skany ze skrzynki mailowej, wyciąga pozycje, wagi i ceny oraz wpisuje dane do arkusza albo pliku importu ERP.",
    problem:
      "W firmach logistycznych, produkcyjnych i handlowych ktoś codziennie przepisuje te same pola z dokumentów PZ, WZ, faktur kosztowych albo listów przewozowych. To mechaniczna praca pełna literówek, a gdy ta osoba idzie na urlop, dokumenty stoją w miejscu.",
    jakDziala: [
      "Pracownik albo kontrahent wysyła PDF lub skan dokumentu mailem na jeden ustalony adres firmy.",
      "System pobiera załącznik, odczytuje nagłówek oraz wszystkie wiersze z nazwą towaru, wagą, ilością i ceną.",
      "Sprawdza poprawność sum, datę dokumentu oraz to, czy ten sam numer nie został już wcześniej zapisany.",
      "Wpisuje dane do właściwego arkusza, tabeli albo pliku importu dla programu magazynowo-księgowego.",
      "Gdy skan jest ucięty albo brakuje kluczowego pola, nie zgaduje wartości, tylko wysyła mail z listą braków do pracownika.",
    ],
    poKrokach:
      "W działającym wdrożeniu po aktualizacji na rok 2027 system sam dobiera właściwy plik po roku z daty dokumentu, a poprawności pilnuje 525 testów automatycznych.",
    dowody: [
      {
        liczba: "330 dokumentów PZ",
        opis: "1 019 pozycji wpisanych przez system ze statusem sukces",
        okres: "23.04 - 11.12.2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
      {
        liczba: "525 testów",
        opis: "testów automatycznych przeszło bez błędu po aktualizacji obsługi roku 2027",
        okres: "stan 29.12.2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
    ],
    integracje: [
      "Skrzynki mailowe (Microsoft 365, Google Workspace, IMAP)",
      "Arkusze Google Sheets oraz pliki Excel w SharePoint / OneDrive",
      "Pliki importu i interfejsy programów magazynowych i księgowych (np. Subiekt GT, Comarch ERP Optima)",
      "PDF cyfrowe, skany wielostronicowe oraz czytelne zdjęcia dokumentów",
    ],
    ograniczenia: [
      "Przed startem potrzebujemy 15-30 prawdziwych, zanonimizowanych albo roboczych przykładów dokumentów z różnych źródeł.",
      "Bezpośredni zapis do programu ERP zależy od tego, czy dany program udostępnia interfejs albo import plików; sprawdzamy to na pierwszej rozmowie.",
      "Nie obiecujemy konkretnej liczby oszczędzonych godzin bez wcześniejszego zmierzenia czasu ręcznego wpisu w Twojej firmie.",
    ],
    czegoNieZrobi: [
      "Nie zgaduje nieczytelnych kwot, wag ani numerów dokumentów z zamazanego zdjęcia.",
      "Nie księguje dokumentów kosztowych i nie wysyła przelewów bez zatwierdzenia człowieka.",
      "Nie zastępuje fizycznej weryfikacji towaru na magazynie ani kontroli merytorycznej faktury.",
    ],
    caseStudy: {
      tytul: "Jak zakład recyklingu zautomatyzował dokumenty PZ, przywozy i archiwum pism",
      opis: "Zobacz pełny opis wdrożenia z twardymi liczbami i granicami systemu.",
      href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Jakie typy dokumentów może odczytywać system?",
        a: "Dokumenty przyjęcia PZ, wydania WZ, faktury kosztowe, zamówienia klientów i listy przewozowe. Zawsze budujemy zestaw reguł pod konkretny typ dokumentu, z którym pracujesz.",
      },
      {
        q: "Co się dzieje, gdy ktoś wyśle ten sam dokument dwa razy?",
        a: "System rozpoznaje numer i parametry dokumentu, więc duplikat nie wpada ponownie do arkusza ani do rejestru.",
      },
      {
        q: "Czy zespół musi zmieniać swój obecny program?",
        a: "Nie. Dokument dalej idzie mailem tak jak dziś, a dane pojawiają się w arkuszu albo programie, z którego zespół już korzysta.",
      },
      {
        q: "Ile kosztuje wdrożenie odczytu dokumentów?",
        a: "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto. Dokładną wycenę dostajesz na piśmie po obejrzeniu próbki Twoich dokumentów.",
      },
    ],
    ctaTekst: "Sprawdź na swoich dokumentach",
    ctaHref: "/?system=odczyt-dokumentow#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "awizacja-przywozow",
    dzialSlug: "logistyka",
    dzialNazwa: "Logistyka",
    nazwaKrotka: "Awizacja przywozów i dostaw",
    path: "/systemy/logistyka/awizacja-przywozow",
    url: `${SITE_URL}/systemy/logistyka/awizacja-przywozow`,
    metaTitle: "System awizacji dostaw i przyjęć na zakład | LessManual",
    metaDescription:
      "Jeden harmonogram dla handlowca, logistyki i magazynu bez telefonów. Pierwszy etap uruchomiony w 15 dni budowy, 25 awizacji w grudniu 2026.",
    h1: "System awizacji dostaw i przyjęć na zakład w jednym miejscu",
    pierwsze50Slow:
      "System awizacji łączy handlowca, logistykę i magazyn w jednym harmonogramie dostaw. Handlowiec zgłasza przywóz, logistyka planuje transport, a zakład potwierdza przyjęcie bez telefonów i podwójnego wpisywania. U naszego klienta pierwszy etap ruszył w 20 dni od podpisu zamówienia, 15 dni budowy, i obsłużył 25 awizacji do końca grudnia.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Zakład recyklingu: 25 awizacji, 19 przyjęć (27.11 - 29.12.2026)",
    krotkiOpis:
      "Wspólny panel awizacji dla handlowca, logistyki i magazynu z codziennym przypomnieniem o niezamkniętych dostawach.",
    problem:
      "Gdy handlowiec umawia odbiór materiału, logistyka organizuje auto, a magazyn przyjmuje towar, informacja krąży w telefonach, SMS-ach i osobnych arkuszach. Właściciel osobiście pilnuje przywozów, bo nikt nie widzi aktualnego statusu w jednym miejscu.",
    jakDziala: [
      "Handlowiec wpisuje nową awizację w prostym formularzu: kontrahent, rodzaj materiału, szacowana waga i okno czasowe.",
      "Dział logistyki widzi zgłoszenie od razu, dopisuje przewoźnika, numer rejestracyjny oraz dokładną godzinę przyjazdu.",
      "Magazyn lub plac widzi dzienny harmonogram wjazdów i jednym kliknięciem potwierdza faktyczne przyjęcie dostawy.",
      "System codziennie przypomina o zaplanowanych przywozach, które nie mają jeszcze wpisanego przyjęcia na zakład.",
    ],
    poKrokach:
      "Pierwszy etap budujemy szybko, żeby zespół od razu odłożył telefony i luźne arkusze. Kolejne kroki, takie jak portal samodzielnych awizacji dla stałych dostawców, dokładamy dopiero po odbiorze etapu bazowego.",
    dowody: [
      {
        liczba: "20 dni od podpisu",
        opis: "15 dni budowy pierwszego etapu do uruchomienia na produkcji (odbiór 11.12.2026)",
        okres: "XI - XII 2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
      {
        liczba: "476 testów",
        opis: "testów przed odbiorem oraz próba obciążenia: 100 przywozów, 1 643 żądania, 0 błędów",
        okres: "grudzień 2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
      {
        liczba: "25 awizacji",
        opis: "i 19 dostaw przyjętych na zakład w pierwszym miesiącu pracy na produkcji",
        okres: "27.11 - 29.12.2026",
        branza: "Zakład recyklingu (11-50 osób)",
      },
    ],
    integracje: [
      "Panel webowy działający na komputerze w biurze i telefonie na placu lub magazynie",
      "Powiadomienia mailowe o nowych awizacjach, zmianach terminów i zaległych przyjęciach",
      "Możliwość rozbudowy o portal dla zewnętrznych dostawców oraz eksport danych do arkuszy lub ERP",
    ],
    ograniczenia: [
      "Wymaga ustalenia prostych ról (kto zgłasza, kto planuje transport, kto zatwierdza przyjęcie) przed startem budowy.",
      "Fizyczna integracja ze sterownikiem wagi najazdowej lub bezpośrednie wystawianie PZ w ERP to osobny, kolejny etap po sprawdzeniu sprzętu i programu.",
    ],
    czegoNieZrobi: [
      "Nie waży fizycznie samochodu za pracownika na wadze bez osobnej integracji sprzętowej.",
      "Nie ustala samodzielnie cen skupu ani stawek frachtowych z przewoźnikiem.",
      "Nie zastępuje fizycznej kontroli jakości towaru na placu.",
    ],
    caseStudy: {
      tytul: "Jak zakład recyklingu zautomatyzował dokumenty PZ, przywozy i archiwum pism",
      opis: "Szczegóły wdrożenia Systemu Przywozów, testy obciążeniowe i opinia po odbiorze etapu 1.",
      href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Ile czasu zajmuje uruchomienie pierwszego etapu awizacji?",
        a: "W zakładzie recyklingu pierwszy etap ruszył 20 dni od podpisu zamówienia (15 dni budowy), a po 22 dniach pracownicy mieli dostęp. Twój termin zapisujemy w zakresie przed startem.",
      },
      {
        q: "Czy pracownik na magazynie poradzi sobie z obsługą na telefonie?",
        a: "Tak. Widok magazynu zawiera tylko listę dzisiejszych wjazdów i proste potwierdzenie przyjęcia, bez zbędnych zakładek.",
      },
      {
        q: "Czy w kolejnym etapie dostawcy mogą sami zgłaszać awizacje?",
        a: "Tak. Po odbiorze etapu wewnętrznego można dołożyć prosty portal dla stałych klientów lub dostawców, którzy wybierają wolne okno czasowe bez dzwonienia.",
      },
    ],
    ctaTekst: "Porozmawiaj o systemie awizacji",
    ctaHref: "/?system=awizacja-przywozow#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "gieldy-transportowe-timocom-transeu",
    dzialSlug: "logistyka",
    dzialNazwa: "Logistyka",
    nazwaKrotka: "Giełdy TIMOCOM i Trans.eu",
    path: "/systemy/logistyka/gieldy-transportowe-timocom-transeu",
    url: `${SITE_URL}/systemy/logistyka/gieldy-transportowe-timocom-transeu`,
    metaTitle: "Automatyzacja TIMOCOM i Trans.eu dla spedycji | LessManual",
    metaDescription:
      "System co 5 minut sprawdza oferty TIMOCOM, liczy koszt paliwa i myta oraz wystawia zlecenia na Trans.eu. 344 824 przejrzane oferty w grudniu 2026.",
    h1: "Automatyzacja giełd transportowych TIMOCOM i Trans.eu dla spedycji",
    pierwsze50Slow:
      "System dla spedycji co 5 minut przegląda oferty na giełdzie TIMOCOM na wybranych relacjach, dolicza koszt paliwa i myta oraz podsyła spedytorowi tylko ładunki z zadaną marżą. Od 16 do 29 grudnia 2026 u klienta sprawdził 344 824 oferty i wystawia wygrane zlecenia jednym kliknięciem na Trans.eu.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Spółka spedycyjna: 344 824 oferty z TIMOCOM na 88 relacjach (16-29.12.2026)",
    krotkiOpis:
      "Skanuje wybrane relacje co 5 minut, liczy realny koszt trasy z paliwem i mytem oraz pomaga wystawić wygrany ładunek na Trans.eu.",
    problem:
      "Spedytor traci codziennie godziny na ręczne odświeżanie giełdy, sprawdzanie kilometrów i przeliczanie w głowie lub Excelu, czy po paliwie i opłatach drogowych zostanie jakakolwiek marża. W tym czasie najlepsze ładunki znikają w kilka minut.",
    jakDziala: [
      "Ustalamy listę relacji, typ pojazdu, wymagane stawki oraz progi opłacalności dla Twojej spedycji.",
      "System co 5 minut w godzinach pracy pobiera nowe oferty z giełdy TIMOCOM na wskazanych kierunkach.",
      "Dla każdej oferty przelicza długość trasy, aktualny koszt paliwa (z biuletynu Komisji Europejskiej) oraz taryfy myta.",
      "Spedytor dostaje alert mailowy wyłącznie dla ładunków mieszczących się w zadanym progu marży.",
      "Po wygraniu frachtu spedytor jednym kliknięciem wystawia ogłoszenie dla przewoźników na giełdzie Trans.eu.",
    ],
    dowody: [
      {
        liczba: "344 824 oferty",
        opis: "nowe oferty przejrzane automatycznie z giełdy TIMOCOM na 88 stałych relacjach",
        okres: "16.12 - 29.12.2026",
        branza: "Spółka spedycyjno-transportowa",
      },
      {
        liczba: "100 alertów, 7 wygranych",
        opis: "100 maili z wybranymi ładunkami do spedytorów, 7 wygranych spraw i 6 ogłoszeń na Trans.eu",
        okres: "16.12 - 29.12.2026",
        branza: "Spółka spedycyjno-transportowa",
      },
    ],
    integracje: [
      "Giełda TIMOCOM (odczyt ofert w ramach aktywnego konta firmy)",
      "Giełda Trans.eu (wystawianie wygranych zleceń dla przewoźników)",
      "Aktualne stawki paliwa z biuletynu Komisji Europejskiej oraz kalkulacja myta",
      "Alerty mailowe i panel spraw dla zespołu spedytorów",
    ],
    ograniczenia: [
      "System korzysta z legalnych, aktywnych kont giełdowych Twojej firmy i działa w ramach ustalonych relacji.",
      "W naszym wdrożeniu (stan 29.12.2026) na 3 frachty spłynęły już pierwsze oferty przewoźników na Trans.eu, ale nie podajemy jeszcze rozliczonego zysku w złotych ze spedycji.",
    ],
    czegoNieZrobi: [
      "Nie dzwoni do załadowców ani przewoźników i nie negocjuje stawki głosem.",
      "Nie podpisuje zleceń transportowych bez decyzji spedytora.",
      "Nie weryfikuje wiarygodności płatniczej nowego kontrahenta poza danymi z giełdy.",
    ],
    caseStudy: {
      tytul: "344 tys. ofert z TIMOCOM w dwa tygodnie: automatyzacja w firmie spedycyjnej",
      opis: "Pełny przebieg wdrożenia od startu 30.11 przez odbiór 16.12 po liczby z końca grudnia.",
      href: "/wdrozenia/automatyzacja-spedycji-timocom-trans-eu",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Czy system wylicza realne koszty tras w Europie, nie tylko same kilometry?",
        a: "Tak. Do kalkulacji wchodzi długość trasy, aktualne ceny paliwa z biuletynu Komisji Europejskiej oraz taryfy myta dla konkretnych krajów.",
      },
      {
        q: "Ile relacji może pilnować taki system jednocześnie?",
        a: "W działającej firmie spedycyjnej skanuje 88 stałych relacji co 5 minut w godzinach pracy. Liczbę relacji dobieramy pod profil Twojej floty lub spedycji.",
      },
      {
        q: "Czy spedytor zachowuje pełną kontrolę nad wystawieniem ładunku na Trans.eu?",
        a: "Tak. System nie publikuje nic w ciemno: spedytor wybiera wygraną sprawę i zatwierdza wystawienie ogłoszenia na Trans.eu jednym kliknięciem.",
      },
    ],
    ctaTekst: "Porozmawiaj o spedycji",
    ctaHref: "/?system=gieldy-transportowe-timocom-transeu#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },

  // --- OPERACJE (5 modułów) ---
  {
    slug: "zamowienia-z-maili-subiekt-gt",
    dzialSlug: "operacje",
    dzialNazwa: "Operacje",
    nazwaKrotka: "Zamówienia do Subiekt GT / nexo",
    path: "/systemy/operacje/zamowienia-z-maili-subiekt-gt",
    url: `${SITE_URL}/systemy/operacje/zamowienia-z-maili-subiekt-gt`,
    metaTitle: "Zamówienia z maili do Subiekt GT i nexo | LessManual",
    metaDescription:
      "Automatyczne przyjmowanie zamówień z maila i PDF do Subiekt GT oraz Subiekt nexo. Dopasowanie kartoteki i szkic do akceptacji pracownika.",
    h1: "Automatyczne zamówienia z maili do Subiekt GT i Subiekt nexo",
    pierwsze50Slow:
      "System przyjmowania zamówień czyta treść maila i załączniki, dopasowuje nazwy produktów klienta do Twojej kartoteki w Subiekt GT lub Subiekt nexo i przygotowuje gotowy szkic zamówienia. Zbudujemy go na Twoich przykładach zamówień i cennikach. Bez zatwierdzenia przez pracownika lub klienta system nie wystawia faktury ani dokumentu magazynowego.",
    etykietaPrawdy: "Zbudujemy na Twoich danych",
    etykietaDopisek: "Import zamówienia sprawdzony na wersji testowej Subiekt GT; budujemy pod Twoją kartotekę",
    krotkiOpis:
      "Czyta treść maili, PDF-y i arkusze z zamówieniami, mapuje nazwy klienta na Twoją kartotekę i przygotowuje szkic zamówienia do Subiekta.",
    problem:
      "W hurtowniach i firmach dystrybucyjnych każdy klient zamawia po swojemu: jeden w treści maila, drugi w PDF ze swojego ERP, trzeci w Excelu z własnymi skrótami nazw. Zespół traci godziny na ręczne szukanie indeksów w Subiekcie i wklepywanie dziesiątek pozycji.",
    jakDziala: [
      "System pobiera nowe zamówienia z wyznaczonej skrzynki mailowej razem z załącznikami (PDF, XLSX, CSV).",
      "Rozpoznaje kontrahenta oraz wyciąga nazwy produktów, indeksy, jednostki miary i ilości z dokumentu.",
      "Dopasowuje potoczne nazwy klienta do Twojej kartoteki towarowej w Subiekt GT lub Subiekt nexo według słownika synonimów i historii zamówień.",
      "Pozycje pewne trafiają do gotowego szkicu zamówienia (np. pliku importu jako zamówienie od klienta lub przez Sferę), a pozycje niejednoznaczne są wyraźnie podświetlone.",
      "Pracownik sprawdza oznaczone wyjątki i zatwierdza zamówienie w Subiekcie.",
    ],
    dowody: [],
    integracje: [
      "Subiekt GT (import pliku zamówienia od klienta sprawdzony na wersji testowej; możliwa Sfera dla Subiekt GT)",
      "Subiekt nexo i Subiekt nexo PRO (import dokumentów lub Sfera, zależnie od licencji)",
      "Skrzynki mailowe Microsoft 365, Google Workspace oraz załączniki PDF, Excel i CSV",
    ],
    ograniczenia: [
      "Skuteczność dopasowania zależy od jakości Twojej kartoteki towarowej i bazy synonimów nazw stosowanych przez klientów.",
      "Wymagany jest dostęp do eksportu kartoteki towarów i 20-30 przykładowych zamówień przed startem budowy.",
      "Ten moduł budujemy pod konkretny układ danych klienta, więc nie pokazujemy tu liczb z cudzego wdrożenia produkcyjnego.",
    ],
    czegoNieZrobi: [
      "Nie wystawia faktury VAT ani dokumentu WZ bez zatwierdzenia przez pracownika.",
      "Nie przyznaje samodzielnie niestandardowych rabatów ani kredytu kupieckiego.",
      "Nie zgaduje indeksu towaru, gdy klient wpisał niejednoznaczną nazwę bez rozmiaru lub wariantu.",
    ],
    caseStudy: {
      tytul: "Agent AI czy klasyczna automatyzacja: kiedy wystarczy prostszy automat?",
      opis: "Dlaczego przy zamówieniach z maili łączymy AI do odczytu z twardymi regułami walidacji kartoteki.",
      href: "/porownanie/agent-ai-czy-klasyczna-automatyzacja",
      etykieta: "Porównanie",
    },
    faq: [
      {
        q: "Czy do integracji z Subiekt GT muszę mieć wykupioną Sferę?",
        a: "Nie zawsze. Sprawdziliśmy na wersji testowej wprowadzanie zamówienia przez plik importu (zamówienie od klienta). Jeśli potrzebujesz bezpośredniego zapisu w czasie rzeczywistym, omawiamy użycie Sfery przed startem.",
      },
      {
        q: "Co, jeśli klient pisze w mailu „to samo co ostatnio, tylko 20 sztuk zamiast 10”?",
        a: "System potrafi oznaczyć takie zamówienie i podpowiedzieć ostatnie pozycje tego kontrahenta, ale zawsze zatrzymuje je do akceptacji pracownika.",
      },
      {
        q: "Czy mogę najpierw przetestować system na 20 naszych prawdziwych zamówieniach?",
        a: "Tak. Szybki pilot trwa dwa tygodnie na próbce Twoich maili i kartoteki, bez ingerencji w produkcyjną bazę Subiekta.",
      },
    ],
    ctaTekst: "Sprawdź integrację z Subiektem",
    ctaHref: "/?system=zamowienia-z-maili-subiekt-gt#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "integracja-comarch-optima",
    dzialSlug: "operacje",
    dzialNazwa: "Operacje",
    nazwaKrotka: "Integracja Comarch ERP Optima",
    path: "/systemy/operacje/integracja-comarch-optima",
    url: `${SITE_URL}/systemy/operacje/integracja-comarch-optima`,
    metaTitle: "Integracja AI z Comarch ERP Optima | LessManual",
    metaDescription:
      "Automatyczne wprowadzanie zamówień i faktur z maila do Comarch ERP Optima przez plik importu lub interfejs, bez wymiany ERP.",
    h1: "Automatyzacja dokumentów i zamówień w Comarch ERP Optima",
    pierwsze50Slow:
      "Integracja AI z Comarch ERP Optima pozwala automatycznie odczytywać zamówienia i faktury kosztowe z maila, weryfikować dane kontrahenta oraz przekazywać gotowe pozycje do importu lub przez interfejs programu. System budujemy na Twoich dokumentach, bez wymiany obecnego ERP. Braki w danych i nietypowe rabaty zawsze zatrzymuje do sprawdzenia.",
    etykietaPrawdy: "Zbudujemy na Twoich danych",
    etykietaDopisek: "Import rezerwacji odbiorcy sprawdzony na wersji testowej; budujemy pod Twoją Optimę",
    krotkiOpis:
      "Odczyt zamówień i faktur kosztowych z maila oraz przekazanie zweryfikowanych pozycji do Comarch ERP Optima bez wymiany programu.",
    problem:
      "Firmy pracujące na Comarch ERP Optima mają porządek w magazynie i księgowości, ale wejście danych do programu nadal odbywa się ręcznie: ktoś przepisuje zamówienia z maili jako rezerwacje odbiorcy albo wklepuje pozycje z faktur zakupowych.",
    jakDziala: [
      "System odbiera maile z zamówieniami lub fakturami zakupowymi z wyznaczonych skrzynek firmy.",
      "Odczytuje NIP, dane kontrahenta, kody towarów, ilości oraz ceny netto i sprawdza spójność kwot.",
      "Porównuje pozycje z aktualną kartoteką z Comarch ERP Optima i oznacza każdy niezgodny indeks lub nietypowy rabat.",
      "Generuje gotowy plik importu (np. rezerwację odbiorcy sprawdzoną na wersji testowej) albo przekazuje dane przez uzgodniony interfejs.",
      "Ostateczne zatwierdzenie dokumentu w Optimie należy do pracownika.",
    ],
    dowody: [],
    integracje: [
      "Comarch ERP Optima (plik importu jako rezerwacja odbiorcy sprawdzony na wersji testowej lub interfejs zgodny z licencją)",
      "Skrzynki mailowe firmowe (Microsoft 365, Google Workspace)",
      "Załączniki PDF, Excel, skany faktur i zamówienia w treści wiadomości",
    ],
    ograniczenia: [
      "Sposób zapisu (plik importu vs interfejs API) dobieramy do wersji Optimy (stacjonarna albo chmurowa) i posiadanych modułów.",
      "Przed startem weryfikujemy format importu z Twoim opiekunem wdrożeniowym Optimy lub informatykiem.",
      "Nie pokazujemy liczb produkcyjnych, bo każdą integrację budujemy indywidualnie pod konfigurację bazy klienta.",
    ],
    czegoNieZrobi: [
      "Nie modyfikuje zaksięgowanych dokumentów ani nie zmienia struktury bazy danych Comarch ERP Optima.",
      "Nie przepuszcza faktur z niezgodną sumą kontrolną ani zamówień bez dopasowanego kontrahenta.",
      "Nie podejmuje decyzji o zmianie limitu kredytowego kontrahenta.",
    ],
    caseStudy: {
      tytul: "Jak pracujemy: czas wdrożenia, model AI, dane i programy",
      opis: "Zobacz listę programów uruchomionych u klientów i sprawdzonych na wersjach testowych.",
      href: "/jak-pracujemy",
      etykieta: "Jak pracujemy",
    },
    faq: [
      {
        q: "Czy integracja działa z Comarch ERP Optima w wersji stacjonarnej i w chmurze?",
        a: "Tak, ale mechanizm przekazywania danych wygląda inaczej w obu wariantach. Na pierwszej rozmowie ustalamy wersję Optimy i wybieramy najbezpieczniejszą drogę importu.",
      },
      {
        q: "Czy taki system narusza gwarancję albo wsparcie producenta ERP?",
        a: "Nie. Nie grzebiemy bezpośrednio w tabelach SQL bazy danych: korzystamy z oficjalnych mechanizmów importu lub autoryzowanych interfejsów programu.",
      },
      {
        q: "Ile trwa sprawdzenie, czy integracja ma sens w naszej firmie?",
        a: "Pierwsza rozmowa trwa 45 minut. Jeśli chcesz zobaczyć działanie na własnych dokumentach przed pełnym wdrożeniem, robimy dwutygodniowy pilot.",
      },
    ],
    ctaTekst: "Sprawdź integrację z Optimą",
    ctaHref: "/?system=integracja-comarch-optima#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "integracja-enova365",
    dzialSlug: "operacje",
    dzialNazwa: "Operacje",
    nazwaKrotka: "Integracja z enova365",
    path: "/systemy/operacje/integracja-enova365",
    url: `${SITE_URL}/systemy/operacje/integracja-enova365`,
    metaTitle: "Integracja systemów AI z enova365 | LessManual",
    metaDescription:
      "Łączymy systemy AI z enova365 w odczycie dokumentów, obiegu pism i przygotowaniu danych do rozliczeń. Budowa etapami z Twoim opiekunem enova365.",
    h1: "Integracja systemów AI z enova365 dla firm 10-100 osób",
    pierwsze50Slow:
      "Łączymy systemy AI z enova365 w obszarach, które wymagają ręcznego przepisywania: odczyt dokumentów z maila, kwalifikacja zapytań i przygotowanie danych do rozliczeń lub magazynu. Zakres połączenia sprawdzamy z Twoim opiekunem enova365 przed startem prac. Budujemy system etapami na Twoich danych, bez ingerencji w stabilność bieżącej bazy.",
    etykietaPrawdy: "Zbudujemy na Twoich danych",
    etykietaDopisek: "Zakres połączenia uzgadniamy z Twoim opiekunem enova365 przed startem",
    krotkiOpis:
      "Odczyt dokumentów z maila, porządkowanie zapytań i przygotowanie danych do enova365 bez wielomiesięcznego projektu ERP.",
    problem:
      "Średnie firmy pracujące na enova365 często chcą zautomatyzować konkretny wycinek pracy, na przykład wpływające dokumenty albo obieg pism, bez uruchamiania kosztownej, wielomiesięcznej przebudowy całego ERP.",
    jakDziala: [
      "Na starcie ustalamy z Tobą i Twoim partnerem enova365 dokładny punkt styku: jakie dane wchodzą i w jakim formacie.",
      "System AI przejmuje etap przed enova365: odbiera dokumenty z maila, wyciąga pola, weryfikuje kompletność i odrzuca duplikaty.",
      "Dla wątpliwych spraw kieruje krótkie pytanie do właściwej osoby w firmie zamiast wrzucać niepełny rekord.",
      "Zweryfikowany zestaw danych trafia do enova365 przez uzgodniony plik wymiany albo oficjalny interfejs (WebAPI / moduł integracyjny).",
    ],
    dowody: [],
    integracje: [
      "enova365 (przez oficjalne formaty importu lub uzgodnione API we współpracy z opiekunem systemu)",
      "Poczta firmowa (Microsoft 365, Google Workspace) i foldery SharePoint",
      "Dokumenty PDF, skany, arkusze zestawień oraz formularze zgłoszeniowe",
    ],
    ograniczenia: [
      "Wymagany jest krótki kontakt techniczny z Twoim opiekunem enova365 przed podpisaniem zakresu, żeby potwierdzić licencje i sposób wymiany danych.",
      "Nie wdrażamy ani nie zastępujemy modułów księgowo-kadrowych samej enova365.",
    ],
    czegoNieZrobi: [
      "Nie wprowadza nieautoryzowanych zmian bezpośrednio w bazie SQL enova365.",
      "Nie zastępuje partnera wdrożeniowego enova365 przy aktualizacjach samego systemu ERP.",
      "Nie zatwierdza dokumentów finansowych ani kadrowych bez udziału uprawnionego pracownika.",
    ],
    caseStudy: {
      tytul: "Od jednego procesu do 8 systemów AI w rok: historia dwóch spółek",
      opis: "Zobacz, jak wygląda bezpieczna budowa automatyzacji etapami bez zatrzymywania firmy.",
      href: "/wdrozenia/od-jednego-procesu-do-8-systemow-recykling",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Czy musicie współpracować z naszym partnerem od enova365?",
        a: "Tak, to najlepsza i najbezpieczniejsza droga. Jedna krótka rozmowa techniczna z opiekunem enova365 pozwala ustalić format wymiany danych bez ryzyka dla aktualizacji ERP.",
      },
      {
        q: "Od jakiego procesu w otoczeniu enova365 najłatwiej zacząć?",
        a: "Od dokumentów i zapytań, które dziś przychodzą mailem i wymagają ręcznego przepisania przed założeniem sprawy w enova365.",
      },
      {
        q: "Czy po wdrożeniu będziemy uzależnieni od LessManual?",
        a: "Nie. Jeśli zakończysz opiekę, przekazujemy pełny kod, dokumentację techniczną i dostępy, więc system może przejąć Twój dział IT lub partner ERP.",
      },
    ],
    ctaTekst: "Porozmawiaj o integracji z enova365",
    ctaHref: "/?system=integracja-enova365#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "archiwum-korespondencji",
    dzialSlug: "operacje",
    dzialNazwa: "Operacje",
    nazwaKrotka: "Archiwum korespondencji i pism",
    path: "/systemy/operacje/archiwum-korespondencji",
    url: `${SITE_URL}/systemy/operacje/archiwum-korespondencji`,
    metaTitle: "Automatyczne archiwum pism i korespondencji AI | LessManual",
    metaDescription:
      "System rozpoznaje nadawcę, spółkę i datę ze skanu pisma, nazywa plik i odkłada go do folderu. 25 pism i 6 odrzuconych duplikatów u klienta.",
    h1: "Automatyczne archiwum korespondencji i pism ze skanów",
    pierwsze50Slow:
      "System archiwum odbiera skan pisma ze skanera lub maila, odczytuje nadawcę, spółkę i datę, nadaje spójną nazwę pliku i zapisuje dokument w odpowiednim folderze. U naszego klienta w dwóch spółkach od 20 października 2026 przetworzył 25 pism i sam odrzucił 6 duplikatów. Gdy nie ma pewności, pyta pracownika mailem.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Dwie spółki przemysłowe: 25 pism, 6 odrzuconych duplikatów (20.10 - 29.12.2026)",
    krotkiOpis:
      "Odczytuje skany pism przychodzących, rozpoznaje spółkę, nadawcę i datę, odkłada plik do SharePoint lub dysku i wycina duplikaty.",
    problem:
      "Sekretariat lub administracja traci czas na ręczne nazywanie skanów pism z urzędów, umów i poczty papierowej oraz przekładanie ich między folderami dla kilku spółek. Po miesiącu trudno szybko znaleźć konkretne pismo, bo każdy nazywa pliki inaczej.",
    jakDziala: [
      "Pracownik wrzuca plik na skaner sieciowy albo wysyła skan mailem na wyznaczony adres archiwum.",
      "System odczytuje treść pisma: rozpoznaje nadawcę, datę, temat oraz spółkę, której dokument dotyczy.",
      "Sprawdza, czy identyczne pismo nie zostało już zapisane wcześniej; duplikat odrzuca automatycznie.",
      "Nadaje spójną nazwę pliku według ustalonego wzoru i zapisuje dokument w docelowym folderze (np. w SharePoincie).",
      "Jeśli skan jest nieczytelny albo spółka nie wynika wprost z pisma, wysyła krótkie pytanie mailowe do pracownika administracji.",
    ],
    dowody: [
      {
        liczba: "25 pism",
        opis: "17 zapisanych w pełni automatycznie i 8 po szybkim potwierdzeniu pracownika",
        okres: "20.10 - 29.12.2026",
        branza: "Dwie spółki z grupy zakładu recyklingu",
      },
      {
        liczba: "6 duplikatów",
        opis: "odrzuconych automatycznie bez zaśmiecania folderów w SharePoincie",
        okres: "20.10 - 29.12.2026",
        branza: "Dwie spółki z grupy zakładu recyklingu",
      },
    ],
    integracje: [
      "Microsoft 365 (SharePoint, OneDrive, poczta firmowa)",
      "Google Workspace (Google Drive, Gmail)",
      "Skanery biurowe wysyłające pliki na adres e-mail (scan-to-email)",
    ],
    ograniczenia: [
      "Wymaga ustalenia jasnej struktury folderów i wzoru nazewnictwa plików przed startem prac.",
      "Jakość rozpoznawania pisma odręcznego (np. odręczne notatki na marginesie) jest niższa niż druku; takie dokumenty system kieruje do potwierdzenia przez człowieka.",
    ],
    czegoNieZrobi: [
      "Nie usuwa ani nie nadpisuje istniejących pism w archiwum bez śladu.",
      "Nie odpowiada samodzielnie na pisma urzędowe ani nie pilnuje terminów prawnych, jeśli nie jest to częścią osobnego modułu.",
      "Nie zgaduje spółki ani nadawcy, gdy jakość skanu jest zbyt słaba.",
    ],
    caseStudy: {
      tytul: "Jak zakład recyklingu zautomatyzował dokumenty PZ, przywozy i archiwum pism",
      opis: "Zobacz, jak archiwum korespondencji działa razem z dokumentami PZ i awizacjami.",
      href: "/wdrozenia/odczyt-dokumentow-i-przywozy-recykling",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Czy muszę kupować nowy skaner, żeby to działało?",
        a: "Nie. Wystarczy zwykły skaner biurowy z funkcją wysyłki skanu na e-mail albo wrzucanie plików do jednego folderu roboczego.",
      },
      {
        q: "Jak system zachowuje się, gdy nie jest pewien, do której spółki przypisać pismo?",
        a: "Nie odkłada pliku w ciemno. Wysyła mail do wyznaczonej osoby z administracji z pytaniem o potwierdzenie, a po odpowiedzi zapisuje plik we właściwym miejscu.",
      },
      {
        q: "Czy archiwum może działać na naszym Microsoft 365 SharePoint?",
        a: "Tak. W działającym wdrożeniu wszystkie pisma trafiają bezpośrednio do biblioteki dokumentów firmy w SharePoincie.",
      },
    ],
    ctaTekst: "Porozmawiaj o archiwum pism",
    ctaHref: "/?system=archiwum-korespondencji#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "panel-firmy",
    dzialSlug: "operacje",
    dzialNazwa: "Operacje",
    nazwaKrotka: "Panel firmy dla właściciela",
    path: "/systemy/operacje/panel-firmy",
    url: `${SITE_URL}/systemy/operacje/panel-firmy`,
    metaTitle: "Panel firmy: kontrola systemów AI i spraw | LessManual",
    metaDescription:
      "Jeden panel dla właściciela: status wszystkich spraw, odpowiedzialne osoby i tygodniowe podsumowanie. 310 spraw u klienta w IV kw. 2026.",
    h1: "Panel firmy: wyniki wszystkich systemów i spraw w jednym widoku",
    pierwsze50Slow:
      "Panel firmy zbiera w jednym miejscu sprawy ze wszystkich działających automatyzacji, pokazuje osobę odpowiedzialną oraz aktualny status każdej z nich. U klienta w branży przemysłowej od końca września do grudnia 2026 panel zebrał 310 spraw, w tym 40 na etapie prośby o ofertę. Co tydzień właściciel dostaje gotowe podsumowanie.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Zakład recyklingu: 310 spraw w jednym panelu (29.09 - 29.12.2026)",
    krotkiOpis:
      "Jedno miejsce dla właściciela z wynikami wszystkich działających systemów, statusem spraw przy każdym pracowniku i tygodniowym podsumowaniem.",
    problem:
      "Gdy w firmie pracuje kilka automatyzacji albo źródeł zapytań, każda wysyła wyniki w inne miejsce. Właściciel nie wie, ile spraw faktycznie trafiło do zespołu, co zostało podjęte, a co leży bez odpowiedzi od dwóch tygodni.",
    jakDziala: [
      "Każdy podłączony system (np. przetargi, sygnały z firm, kampanie mailowe, dokumenty) zapisuje nowe sprawy w jednej wspólnej bazie.",
      "Sprawa od razu dostaje właściciela w zespole i czytelny status: czeka na ocenę, kontakt podjęty, prośba o ofertę lub odrzucona z powodem.",
      "Pracownik zmienia status jednym kliknięciem bez przepisywania danych do dodatkowych tabelek.",
      "Właściciel w każdej chwili widzi stan firmy na jednym ekranie, a raz w tygodniu dostaje gotowe podsumowanie zmian.",
    ],
    dowody: [
      {
        liczba: "310 spraw",
        opis: "zebranych w jednym panelu (57 kontaktów podjętych, 40 próśb o ofertę, 123 odrzucone z powodem)",
        okres: "29.09 - 29.12.2026",
        branza: "Zakład recyklingu (3 handlowców + zarząd)",
      },
    ],
    integracje: [
      "Wszystkie systemy AI zbudowane przez LessManual w Twojej firmie",
      "Cotygodniowe raporty mailowe dla właściciela lub zarządu",
      "Możliwość eksportu zestawień do arkuszy lub połączenia z firmowym CRM",
    ],
    ograniczenia: [
      "Panel ma największy sens, gdy w firmie działają przynajmniej dwa procesy lub źródła spraw; u naszego klienta powstał jako kolejny etap po pierwszych systemach.",
      "Panel pokazuje to, co zespół w nim zaznacza: wymaga prostego nawyku oznaczania statusu sprawy przez pracowników.",
    ],
    czegoNieZrobi: [
      "Nie zmusi zespołu do oddzwonienia do klienta, ale od razu pokaże, które sprawy czekają na reakcję.",
      "Nie zastępuje pełnego programu księgowego ani magazynowego ERP.",
      "Nie wymyśla kwot wygranych ofert, dopóki handlowiec albo system fakturujący ich nie wpisze.",
    ],
    caseStudy: {
      tytul: "310 spraw sprzedażowych w 3 miesiące: przetargi i sygnały w przemyśle",
      opis: "Zobacz, jak panel firmy spina kilka systemów w jeden widok dla właściciela.",
      href: "/wdrozenia/panel-spraw-i-przetargow-dla-handlowcow",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Czy warto zaczynać współpracę od samego panelu firmy?",
        a: "Zwykle lepiej najpierw uruchomić jeden lub dwa konkretne systemy, które dostarczają sprawy lub przetwarzają dokumenty, a potem spiąć je w panelu. Tak zrobiliśmy w zakładzie recyklingu.",
      },
      {
        q: "Czy panel pokazuje tylko ogólne słupki, czy konkretne sprawy?",
        a: "Pokazuje konkretne firmy, źródło sprawy, osobę odpowiedzialną i powód odrzucenia, więc od razu widać, co działa, a co poprawić.",
      },
      {
        q: "Czy pracownicy widzą tylko swoje sprawy, czy całą firmę?",
        a: "Uprawnienia ustawiamy tak, jak chcesz: właściciel widzi całość, a pracownik może widzieć wyłącznie swój dział albo swoje sprawy.",
      },
    ],
    ctaTekst: "Porozmawiaj o panelu firmy",
    ctaHref: "/?system=panel-firmy#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },

  // --- SPRZEDAŻ (3 moduły) ---
  {
    slug: "okazje-sprzedazowe-i-przetargi",
    dzialSlug: "sprzedaz",
    dzialNazwa: "Sprzedaż",
    nazwaKrotka: "Okazje sprzedażowe i przetargi",
    path: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
    url: `${SITE_URL}/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi`,
    metaTitle: "Monitoring przetargów i okazji sprzedażowych AI | LessManual",
    metaDescription:
      "Wyszukiwarka firm B2B i przetargów: 967 firm dla 50+ handlowców (klient pod NDA) oraz 96 przetargów i 182 sygnały z firm u drugiego klienta.",
    h1: "Monitoring przetargów i okazji sprzedażowych dla handlowców B2B",
    pierwsze50Slow:
      "System codziennie skanuje rejestry, przetargi, ogłoszenia i strony firm pod sygnały z profilu Twojego klienta. U klienta pod NDA dostarczył 967 firm dla ponad 50 handlowców w jednym panelu (X-XII 2026), a w zakładzie recyklingu 96 przetargów i 182 sygnały. Handlowiec dzwoni z gotowym powodem rozmowy.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Działa codziennie od 12.10.2026 (967 firm dla 50+ osób pod NDA) oraz 96 przetargów i 182 sygnały w recyklingu",
    krotkiOpis:
      "Codziennie rano skanuje platformy przetargowe, urzędy i wiadomości o firmach w Polsce i za granicą, odsiewając szum.",
    problem:
      "Informacje o przetargach w gminach, instytucjach oraz o zmianach w firmach potencjalnych klientów są publiczne, ale rozrzucone po tysiącach stron. Handlowcy nie mają czasu ich codziennie sprawdzać, więc o dobrym temacie dowiadują się po terminie.",
    jakDziala: [
      "Wspólnie spisujemy dokładny profil pasujących przetargów, sygnałów zmian w firmach i rynków (Polska oraz kraje eksportu).",
      "System codziennie rano skanuje platformę e-Zamówienia, listy ogłoszeń urzędów oraz wybrane źródła branżowe.",
      "Odrzuca ogłoszenia spoza Twojej branży (np. całe pakiety komunalne, gdy szukasz wyłącznie sprzętu), żeby nie zasypywać skrzynki.",
      "Trafne sprawy trafiają mailem i do panelu prosto do handlowca odpowiedzialnego za dany rynek, z krótkim powodem kontaktu.",
      "Odrzucone przez handlowca tematy z podanym powodem wykorzystujemy w ramach opieki do dalszego zawężania filtrów.",
    ],
    dowody: [
      {
        liczba: "967 firm · 50+ osób",
        opis: "do 11.12.2026 system dał handlowcom 967 firm z powodem kontaktu i briefem, a ponad 50 osób pracuje na nich w jednym panelu",
        okres: "12.10 - 11.12.2026",
        branza: "Zespół sprzedaży B2B (klient pod NDA)",
      },
      {
        liczba: "96 przetargów",
        opis: "przekazanych handlowcowi przy porannym skanie 3 044 z 3 880 list ogłoszeń (78% pokrycia)",
        okres: "04.09 - 14.12.2026",
        branza: "Zakład recyklingu (dział handlowy)",
      },
      {
        liczba: "182 sygnały z firm",
        opis: "106 z zagranicy (m.in. Niemcy i Czechy) oraz 76 z Polski",
        okres: "19.10 - 29.12.2026",
        branza: "Zakład recyklingu (dział handlowy)",
      },
    ],
    integracje: [
      "Platforma e-Zamówienia oraz wybrane strony BIP gmin, urzędów, sądów i spółek",
      "Publiczne rejestry i wiadomości branżowe z Polski oraz rynków zagranicznych",
      "Poczta handlowców, panel firmy albo eksport spraw do CRM",
    ],
    ograniczenia: [
      "Strony urzędów potrafią okresowo zmieniać układ albo blokować odczyt; dlatego w ramach opieki codziennie rano monitorujemy pokrycie źródeł i na bieżąco poprawiamy odczyt.",
      "System dostarcza wyselekcjonowane okazje, ale wynik sprzedażowy zależy od szybkości i jakości kontaktu handlowca.",
    ],
    czegoNieZrobi: [
      "Nie składa oferty przetargowej ani dokumentacji formalnej za Twoją firmę.",
      "Nie prowadzi rozmów telefonicznych i nie negocjuje warunków z kupcem.",
      "Nie gwarantuje wygranej w przetargu ani konkretnej wartości podpisanych umów.",
    ],
    caseStudy: {
      tytul: "967 firm z powodem do rozmowy: codzienny panel dla ponad 50 handlowców (NDA)",
      opis: "Działa codziennie od 12.10.2026 u klienta pod NDA: powód kontaktu, brief przed rozmową, osoba decyzyjna ze źródłem i dane z rejestrów.",
      href: "/wdrozenia/wyszukiwarka-firm-dla-50-handlowcow",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Czym to się różni od zwykłej płatnej wyszukiwarki przetargów po słowach kluczowych?",
        a: "Wyszukiwarka po słowach kluczowych wysyła dziesiątki nietrafionych ogłoszeń dziennie. Nasz system czyta treść ogłoszenia, odrzuca niepasujące pakiety i łączy przetargi z sygnałami z firm prywatnych.",
      },
      {
        q: "Czy system działa dla rynków zagranicznych?",
        a: "Tak. U naszego klienta 106 ze 182 przekazanych sygnałów z firm pochodziło z rynków zagranicznych (m.in. z Niemiec i Czech).",
      },
      {
        q: "Jak szybko handlowcy dostają tematy?",
        a: "Codziennie rano na skrzynkę i do wspólnego panelu, dzięki czemu dzień pracy zaczynają od gotowych spraw do obdzwonienia.",
      },
    ],
    ctaTekst: "Porozmawiaj o okazjach i przetargach",
    ctaHref: "/?system=okazje-sprzedazowe-i-przetargi#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "transkrypcja-spotkan-i-notatki-do-crm",
    dzialSlug: "sprzedaz",
    dzialNazwa: "Sprzedaż",
    nazwaKrotka: "Notatki ze spotkań do CRM",
    path: "/systemy/sprzedaz/transkrypcja-spotkan-i-notatki-do-crm",
    url: `${SITE_URL}/systemy/sprzedaz/transkrypcja-spotkan-i-notatki-do-crm`,
    metaTitle: "Transkrypcja spotkań i notatki głosowe do CRM | LessManual",
    metaDescription:
      "Nagranie spotkania lub krótka notatka głosowa zamienia się w gotowy wpis w HubSpot lub Pipedrive. Pracuje u nas codziennie w LessManual.",
    h1: "Automatyczne notatki ze spotkań i notatki głosowe do CRM (HubSpot, Pipedrive)",
    pierwsze50Slow:
      "System zamienia nagranie spotkania lub krótką notatkę głosową handlowca po wyjściu od klienta w gotowy wpis w HubSpot albo Pipedrive: ustalenia, kolejne kroki, terminy i ryzyka. Pracuje u nas w LessManual codziennie przy własnych rozmowach. Handlowiec zatwierdza podsumowanie jednym kliknięciem, zamiast wypełniać formularze wieczorem.",
    etykietaPrawdy: "Pracuje u nas codziennie",
    etykietaDopisek: "Używany każdego dnia w LessManual przy własnych rozmowach i zadaniach CRM",
    krotkiOpis:
      "Zamienia nagranie spotkania albo krótką notatkę głosową po wizycie u klienta w uporządkowany wpis w HubSpot lub Pipedrive.",
    problem:
      "Handlowcy dobrze rozmawiają z klientami, ale nie lubią wpisywać notatek do CRM. Po tygodniu nikt nie pamięta, co dokładnie obiecano klientowi, jaki był termin decyzji i kiedy trzeba zrobić follow-up.",
    jakDziala: [
      "Handlowiec po rozmowie online albo po wyjściu od klienta wysyła nagranie spotkania lub dwuminutową notatkę głosową.",
      "System transkrybuje nagranie po polsku i wyciąga strukturę ustaloną dla Twojej firmy: potrzeby klienta, kwoty, decyzje, ryzyka i terminy.",
      "Dopasowuje wpis do właściwej firmy i szansy sprzedaży w HubSpot, Pipedrive lub Twojej bazie.",
      "Przygotowuje gotowe podsumowanie, listę zadań na kolejne dni oraz opcjonalny szkic maila podsumowującego dla klienta.",
      "Handlowiec sprawdza kartę i jednym kliknięciem zatwierdza zapis do CRM.",
    ],
    dowody: [
      {
        liczba: "Codziennie w LessManual",
        opis: "każda rozmowa i notatka w naszej firmie trafia do CRM, rejestru zadań i podsumowania z kontrolą człowieka",
        okres: "praca ciągła 2026",
        branza: "Wewnętrzny system LessManual",
      },
      {
        liczba: "378 spraw, 842 testy",
        opis: "obsługiwanych przez powiązany system poczty i historii rozmów w naszym wewnętrznym środowisku",
        okres: "stan 29.12.2026",
        branza: "Wewnętrzny system LessManual",
      },
    ],
    integracje: [
      "HubSpot CRM oraz Pipedrive (notatki, zadania, aktualizacje pól szansy sprzedaży)",
      "Nagrania spotkań (Google Meet, Microsoft Teams, Zoom) oraz notatki głosowe z telefonu",
      "Firmowe skrzynki mailowe (szkice podsumowań bez automatycznej wysyłki)",
    ],
    ograniczenia: [
      "Nagrywanie spotkań z klientami wymaga ich wyraźnej zgody na początku rozmowy; przy wizytach na żywo bezpieczniejszą opcją jest krótka notatka głosowa handlowca nagrana po wyjściu.",
      "Jakość pól w CRM zależy od spójnej listy pól i etapów sprzedaży w Twojej firmie.",
    ],
    czegoNieZrobi: [
      "Nie wysyła podsumowania mailem bezpośrednio do klienta bez akceptacji handlowca.",
      "Nie nadpisuje ręcznie wprowadzonych kwot ani etapów bez wyraźnego potwierdzenia.",
      "Nie nagrywa rozmów po cichu bez wiedzy uczestników.",
    ],
    caseStudy: {
      tytul: "AI-OS w LessManual: jak nasze systemy pracują codziennie w firmie",
      opis: "Zobacz, jak używamy automatyzacji rozmów, poczty i zadań we własnej firmie.",
      href: "/ai-os-jak-pracujemy-codziennie",
      etykieta: "U nas codziennie",
    },
    faq: [
      {
        q: "Czy handlowiec musi nagrywać całe spotkanie z klientem?",
        a: "Nie. Wielu klientów nie lubi nagrywania rozmów. Równie dobrze działa 60-sekundowa notatka głosowa nagrana przez handlowca w aucie zaraz po wyjściu ze spotkania.",
      },
      {
        q: "Czy system radzi sobie z polskim językiem branżowym i nazwami produktów?",
        a: "Tak. Do konfiguracji dopisujemy słownik Twoich produktów, skrótów branżowych i nazw głównych kontrahentów.",
      },
      {
        q: "Czy to działa tylko z HubSpotem i Pipedrivem?",
        a: "Nie. Jeśli firma pracuje na innym CRM z dostępnym API albo na własnym panelu, podłączamy zapis bezpośrednio tam.",
      },
    ],
    ctaTekst: "Porozmawiaj o notatkach do CRM",
    ctaHref: "/?system=transkrypcja-spotkan-i-notatki-do-crm#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
  {
    slug: "automatyzacja-ofert-b2b",
    dzialSlug: "sprzedaz",
    dzialNazwa: "Sprzedaż",
    nazwaKrotka: "Automatyzacja ofertowania B2B",
    path: "/systemy/sprzedaz/automatyzacja-ofert-b2b",
    url: `${SITE_URL}/systemy/sprzedaz/automatyzacja-ofert-b2b`,
    metaTitle: "Automatyzacja ofertowania B2B z cennika | LessManual",
    metaDescription:
      "System wycenia pozycje z aktualnego cennika i składa gotową ofertę DOCX lub PDF w układzie firmy. Pracuje u nas codziennie w LessManual.",
    h1: "Automatyzacja ofertowania B2B: wyceny i oferty z cennika firmy",
    pierwsze50Slow:
      "System ofertowania zbiera dane z zapytania klienta lub rozmowy, liczy pozycje na podstawie Twojego aktualnego cennika i składa gotowy dokument DOCX lub PDF w układzie graficznym firmy. Pracuje u nas w LessManual codziennie przy tworzeniu własnych wycen. Cenę i wysyłkę zawsze zatwierdza człowiek, bez zgadywania rabatów.",
    etykietaPrawdy: "Pracuje u nas codziennie",
    etykietaDopisek: "Codziennie używany w LessManual do tworzenia własnych ofert DOCX i PDF",
    krotkiOpis:
      "Składa wyceny i dokumenty ofertowe DOCX/PDF na podstawie Twojego cennika, wariantów i szablonu graficznego firmy.",
    problem:
      "Przygotowanie porządnej oferty B2B z wariantami, zakresem i wyceną zajmuje handlowcowi albo właścicielowi od godziny do połowy dnia. Klienci czekają po kilka dni, a przy ręcznym kopiowaniu starych plików łatwo zostawić cudzą nazwę firmy albo nieaktualną cenę.",
    jakDziala: [
      "Handlowiec przekazuje zapytanie klienta, notatkę z rozmowy albo wypełnia krótki formularz parametrów wyceny.",
      "System pobiera ceny i reguły kalkulacji wyłącznie z Twojego zatwierdzonego cennika i wariantów oferty.",
      "Składa pełną treść oferty w układzie graficznym Twojej firmy (DOCX do edycji oraz gotowy PDF).",
      "Automatyczna bramka kontroli sprawdza zgodność sum, poprawność danych klienta oraz brak pozostałości z poprzednich ofert.",
      "Człowiek przegląda dokument, wprowadza ewentualne korekty i sam decyduje o wysyłce.",
    ],
    dowody: [
      {
        liczba: "Codziennie w LessManual",
        opis: "nasz własny system generuje oferty DOCX i PDF z jednego cennika i przechodzi automatyczną bramkę kontroli przed wysyłką",
        okres: "praca ciągła 2026",
        branza: "Wewnętrzny system LessManual",
      },
    ],
    integracje: [
      "Firmowe cenniki w arkuszach Excel, Google Sheets lub bazie ERP/CRM",
      "Szablony graficzne DOCX i eksport gotowego PDF ze spójnym formatowaniem marki",
      "Połączenie z CRM (zapis wysłanej oferty przy szansie sprzedaży) oraz pocztą (szkic maila)",
    ],
    ograniczenia: [
      "System wymaga uporządkowanego cennika i jasnych reguł kalkulacji: jeśli każda wycena powstaje „na wyczucie” bez wzorów, najpierw trzeba spisać reguły wyceny.",
      "Projekt indywidualny wymagający wyceny podwykonawców nadal wymaga ręcznego wpisania cen zewnętrznych.",
    ],
    czegoNieZrobi: [
      "Nie wymyśla cen ani rabatów spoza Twojego cennika.",
      "Nie wysyła oferty do klienta bez jawnego zatwierdzenia przez handlowca lub właściciela.",
      "Nie zmienia zapisów prawnych ani warunków umowy bez akceptacji człowieka.",
    ],
    caseStudy: {
      tytul: "AI-OS w LessManual: jak nasze systemy pracują codziennie w firmie",
      opis: "Sprawdź, jak działają nasze wewnętrzne bramki kontroli dokumentów i wycen.",
      href: "/ai-os-jak-pracujemy-codziennie",
      etykieta: "U nas codziennie",
    },
    faq: [
      {
        q: "Czy oferta wygląda jak surowy tekst z czatu, czy jak nasz firmowy dokument?",
        a: "Jak Twój firmowy dokument: z Twoim układem, logo, tabelami wyceny, stopką i gotowym plikiem DOCX oraz PDF.",
      },
      {
        q: "Jak zabezpieczacie oferty przed błędnymi kwotami z AI?",
        a: "Model AI nie liczy kwot „z głowy”. Wszystkie obliczenia robi deterministyczny kod na bazie Twojego cennika, a bramka kontroli weryfikuje sumy przed oddaniem pliku.",
      },
      {
        q: "Czy handlowiec może łatwo poprawić wygenerowaną ofertę przed wysłaniem?",
        a: "Tak. System oddaje edytowalny plik DOCX oraz gotowy PDF, więc przed wysłaniem można dopisać indywidualną uwagę albo zmienić wariant.",
      },
    ],
    ctaTekst: "Porozmawiaj o automatyzacji ofert",
    ctaHref: "/?system=automatyzacja-ofert-b2b#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },

  // --- RECEPCJA (1 moduł) ---
  {
    slug: "agent-glosowy-ai-recepcja",
    dzialSlug: "recepcja",
    dzialNazwa: "Recepcja",
    nazwaKrotka: "Agent głosowy AI",
    path: "/systemy/recepcja/agent-glosowy-ai-recepcja",
    url: `${SITE_URL}/systemy/recepcja/agent-glosowy-ai-recepcja`,
    metaTitle: "Agent głosowy AI do obsługi telefonów | LessManual",
    metaDescription:
      "Agent głosowy AI po polsku odbiera telefony, odpowiada z bazy wiedzy, sprawdza wolne terminy i przekazuje trudne sprawy zespołowi.",
    h1: "Agent głosowy AI do obsługi telefonów i umawiania terminów",
    pierwsze50Slow:
      "Agent głosowy AI odbiera połączenia telefoniczne po polsku, odpowiada na powtarzalne pytania z Twojej bazy wiedzy, sprawdza wolne godziny w kalendarzu i zapisuje sprawę dla zespołu. Zbudujemy go na Twoich scenariuszach rozmów. Gdy rozmówca ma nietypową reklamację lub prosi o człowieka, agent przekazuje zgłoszenie zamiast improwizować.",
    etykietaPrawdy: "Zbudujemy na Twoich danych",
    etykietaDopisek: "Budowany na Twoich scenariuszach rozmów, cenniku i kalendarzu",
    krotkiOpis:
      "Odbiera telefony po polsku przy zajętej linii lub po godzinach pracy, odpowiada z bazy wiedzy i zapisuje termin albo oddzwonienie.",
    problem:
      "W firmach usługowych, serwisach, hurtowniach i gabinetach telefon dzwoni wtedy, gdy zespół obsługuje klientów na miejscu. Nieodebrane połączenia rzadko oddzwaniają drugi raz, a ręczne odpowiadanie na pytania o godziny otwarcia czy cennik przerywa pracę.",
    jakDziala: [
      "Spisujemy listę najczęstszych pytań dzwoniących, zasady umawiania terminów oraz sytuacje, w których sprawa musi trafić do człowieka.",
      "Agent głosowy odbiera połączenie po polsku (np. po kilku dzwonkach, gdy recepcja jest zajęta, albo poza godzinami pracy).",
      "Rozpoznaje intencję dzwoniącego, odpowiada wyłącznie na podstawie Twojej bazy wiedzy i sprawdza wolne godziny w kalendarzu.",
      "Zapisuje podsumowanie rozmowy, numer telefonu i ustaloną sprawę w kalendarzu, CRM albo na skrzynce zespołu.",
      "Gdy klient prosi o człowieka albo zgłasza nietypowy problem, agent przekierowuje połączenie lub tworzy pilne zadanie oddzwonienia.",
    ],
    dowody: [],
    integracje: [
      "Telefonia firmowa (przekierowanie przy zajętej linii, po kilku dzwonkach lub po godzinach pracy)",
      "Kalendarze Google Calendar, Microsoft 365 oraz wybrane systemy rezerwacji z API",
      "Powiadomienia z podsumowaniem rozmowy na e-mail, Slack lub do CRM",
    ],
    ograniczenia: [
      "Rozmowy w dużym hałasie (np. z głośnej hali lub słabego zasięgu w trasie) mogą wymagać powtórzenia danych albo szybkiego oddzwonienia przez człowieka.",
      "Każda minuta połączenia generuje zmienny koszt telefonii i modelu głosowego po stronie dostawców, który szacujemy przed startem.",
      "Zgodnie z naszą zasadą prawdy nie podajemy zmyślonych statystyk wdrożeń recepcji: przed decyzją sprawdzasz głos i logikę rozmowy na własnych scenariuszach.",
    ],
    czegoNieZrobi: [
      "Nie udziela porad medycznych, prawnych ani wiążących diagnoz technicznych.",
      "Nie zmyśla wolnych terminów ani cen, których nie ma w bazie wiedzy firmy.",
      "Nie udaje człowieka, gdy rozmówca zapyta wprost, z kim rozmawia.",
    ],
    caseStudy: {
      tytul: "System AI na miarę czy gotowy chatbot: co wybrać dla firmy 10-100 osób?",
      opis: "Porównanie prostych gotowych narzędzi z systemem spiętym z kalendarzem i regułami firmy.",
      href: "/porownanie/system-ai-na-miare-czy-gotowy-chatbot",
      etykieta: "Porównanie",
    },
    faq: [
      {
        q: "Czy agent głosowy musi odbierać wszystkie telefony w firmie?",
        a: "Nie. Najbezpieczniejszy start to włączenie go jako wsparcia: gdy główna linia jest zajęta, nikt nie odbiera przez kilka dzwonków albo po godzinach pracy biura.",
      },
      {
        q: "Jak naturalnie brzmi głos po polsku i jak szybko odpowiada?",
        a: "Współczesne modele głosowe mówią płynnie po polsku z krótkim czasem reakcji, ale zawsze pokazujemy próbkę rozmowy przed podjęciem decyzji, żebyś sam ocenił brzmienie.",
      },
      {
        q: "Co z RODO przy nagrywaniu lub transkrypcji rozmów telefonicznych?",
        a: "Przed startem ustalamy komunikat na początku połączenia oraz podpisujemy umowę powierzenia przetwarzania danych, ze wskazaniem używanych usług telefonii i AI.",
      },
    ],
    ctaTekst: "Porozmawiaj o agencie głosowym",
    ctaHref: "/?system=agent-glosowy-ai-recepcja#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },

  // --- MARKETING (1 moduł) ---
  {
    slug: "tresci-sklepu-pod-google",
    dzialSlug: "marketing",
    dzialNazwa: "Marketing",
    nazwaKrotka: "Treści SEO i rankingi sklepu",
    path: "/systemy/marketing/tresci-sklepu-pod-google",
    url: `${SITE_URL}/systemy/marketing/tresci-sklepu-pod-google`,
    metaTitle: "System treści SEO i rankingów dla sklepu | LessManual",
    metaDescription:
      "Poradniki i rankingi produktów na aktualnych danych Twojego sklepu pod Google i AI. 9 843 kliknięcia z nowych wpisów w 2026 roku.",
    h1: "System treści SEO i rankingów produktów dla sklepu internetowego",
    pierwsze50Slow:
      "System treści pobiera parametry, ceny i dostępność produktów bezpośrednio z Twojego sklepu, sprawdza zapytania w Google i przygotowuje gotowe poradniki oraz porównania modeli. W sklepie z oświetleniem LED nowe wpisy z 2026 roku dały 9 843 kliknięcia z Google i cytowania w AI Overviews. Właściciel zatwierdza każdy plan publikacji.",
    etykietaPrawdy: "Działa u klientów",
    etykietaDopisek: "Dwa sklepy LED (9 843 kliknięcia w 2026) oraz agencja SEO (87 zleceń w 6 tyg.)",
    krotkiOpis:
      "Tworzy poradniki techniczne i rankingi produktów prosto na parametrach, cenach i stanach magazynowych Twojego sklepu.",
    problem:
      "Właściciele sklepów technicznych wiedzą, że konkretne poradniki i porównania modeli ściągają gotowych kupujących z Google i odpowiedzi AI. Ręczne pisanie, sprawdzanie cen i pilnowanie aktualności oferty zajmuje jednak zbyt wiele godzin, więc blog stoi w miejscu.",
    jakDziala: [
      "System pobiera aktualny katalog produktów sklepu (parametry, ceny, dostępność) oraz dane o zapytaniach kupujących.",
      "Przygotowuje miesięczny plan poradników i rankingów produktów, który zatwierdza właściciel sklepu.",
      "Pisze artykuły w spójnej strukturze pod Google i AI: konkretna odpowiedź na początku, tabele parametrów, realne różnice między modelami i FAQ.",
      "Bramka jakości sprawdza zgodność z danymi katalogu, linkowanie do dostępnych produktów i poprawność formatowania.",
      "Publikuje gotowe wpisy według harmonogramu (np. w WordPress/WooCommerce albo jako eksport do Google Docs i DOCX), a co miesiąc dostajesz raport wyników.",
    ],
    dowody: [
      {
        liczba: "9 843 kliknięcia",
        opis: "z Google z 233 nowych wpisów (116 w jednym sklepie, w tym 18 rankingów, i 117 w drugim)",
        okres: "01.01 - 26.12.2026",
        branza: "Dwa sklepy z oświetleniem LED",
      },
      {
        liczba: "18-19% ruchu bloga",
        opis: "udział nowych wpisów z 2026 w kliknięciach bloga w listopadzie i grudniu 2026 plus 2 cytowania AI Overviews",
        okres: "XI - XII 2026",
        branza: "Sklep z oświetleniem LED",
      },
      {
        liczba: "87 zleceń, 0 błędów",
        opis: "w pierwsze 6 tygodni działania wersji dla agencji SEO (tekst 2 370 słów, wynik bramki 90/100, 194 testy)",
        okres: "V - XII 2026",
        branza: "Firma copywriterska i SEO",
      },
    ],
    integracje: [
      "WordPress / WooCommerce oraz sklepy z feedem produktowym XML/CSV lub API",
      "Google Search Console (pomiar kliknięć i zapytań) oraz API narzędzi SEO (np. Senuto po stronie klienta)",
      "Eksport sformatowanych dokumentów do Google Docs oraz DOCX",
    ],
    ograniczenia: [
      "Wymaga rzetelnych parametrów produktów w sklepie: jeśli opisy produktów są puste, system nie dopisze danych technicznych z powietrza.",
      "Nie obiecujemy konkretnej wartości sprzedaży w złotych bez podłączonego pomiaru konwersji w analityce sklepu.",
      "Koszt zewnętrznych narzędzi SEO (np. Senuto) pozostaje po stronie klienta.",
    ],
    czegoNieZrobi: [
      "Nie publikuje artykułów bez zatwierdzonego planu tematów.",
      "Nie wymyśla parametrów technicznych ani certyfikatów produktów, których nie ma w katalogu.",
      "Nie gwarantuje automatycznie pozycji nr 1 w Google przy silnej konkurencji bez pracy nad całym sklepem.",
    ],
    caseStudy: {
      tytul: "9 843 kliknięcia z nowych wpisów w rok: system treści dla sklepu LED",
      opis: "Szczegółowe wyniki z całego 2026 roku, w tym uczciwa uwaga o spadku ruchu ze starszych wpisów.",
      href: "/wdrozenia/tresci-seo-sklep-led-google",
      etykieta: "Case study",
    },
    faq: [
      {
        q: "Czy te teksty nie brzmią jak typowy szablon AI?",
        a: "Nie pracujemy na jednym ogólnym prompcie. System korzysta z twardych parametrów Twoich produktów, konkretnych kryteriów porównania i wbudowanej bramki jakości przed oddaniem tekstu.",
      },
      {
        q: "Czy system potrafi aktualizować też starsze poradniki zamiast pisać tylko nowe?",
        a: "Tak. Może odświeżać istniejące wpisy pod dotychczasowymi adresami URL, podmieniając wycofane produkty na aktualnie dostępne w magazynie.",
      },
      {
        q: "Jak mierzycie, czy treści faktycznie działają?",
        a: "Regularnie odczytujemy dane z Google Search Console dla nowych i odświeżonych adresów: wyświetlenia, kliknięcia, pozycje oraz obecność w AI Overviews.",
      },
    ],
    ctaTekst: "Porozmawiaj o treściach dla sklepu",
    ctaHref: "/?system=tresci-sklepu-pod-google#formularz",
    ctaUwaga: DOMYSLNA_UWAGA_CTA,
  },
];

const SUROWA_STRONA_KOSZTOWA: StronaKosztowaFala2 = {
  path: "/ile-kosztuje-system-ai",
  url: `${SITE_URL}/ile-kosztuje-system-ai`,
  metaTitle: "Ile kosztuje system AI na miarę dla firmy? | LessManual",
  metaDescription:
    "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto. Zobacz, od czego zależy wycena, jak dzielimy płatność 35/35/30 i jak działa opieka.",
  h1: "Ile kosztuje system AI na miarę i od czego zależy wycena?",
  pierwsze50Slow:
    "Pierwszy system AI w LessManual zwykle kosztuje od kilkunastu tysięcy złotych netto. Dokładna kwota zależy od liczby programów do połączenia, jakości danych oraz kosztu ewentualnej pomyłki. Zamiast płacić za duży projekt z góry, możesz zacząć od dwutygodniowego pilota na własnych danych lub Mapy AI, odliczanych od wdrożenia.",
  etykietaPrawdy: "Działa u klientów",
  etykietaDopisek: "Zasady wyceny i rozliczeń z obowiązujących wdrożeń LessManual",
  zdanieKosztowe: "Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto.",
  wyjasnienieKwoty:
    "Nie publikujemy sztywnego cennika w tabelkach, bo każda firma ma inne programy, inne dokumenty i inny próg akceptowalnego błędu. Zamiast zgadywać w ciemno, po 45-minutowej rozmowie spisujemy dokładny zakres, mierzalny efekt i stałą cenę etapu przed startem prac.",
  czynnikiCeny: [
    {
      tytul: "Liczba programów i sposób połączenia",
      opis: "Inaczej wycenia się system, który wpisuje dane do arkusza lub pliku importu, a inaczej bezpośrednią dwukierunkową integrację z ERP, CRM i pocztą jednocześnie.",
    },
    {
      tytul: "Jakość i powtarzalność danych",
      opis: "Czyste PDF-y z jednego źródła wymagają mniej pracy niż niejednolite skany, zdjęcia dokumentów z magazynu albo zamówienia pisane potocznym językiem w treści maila.",
    },
    {
      tytul: "Koszt pomyłki i bramki kontroli",
      opis: "Tam, gdzie błąd kosztuje pieniądze lub reklamację, budujemy twarde walidacje, wykrywanie duplikatów i ścieżkę akceptacji przez wyznaczoną osobę.",
    },
    {
      tytul: "Gdzie stoją dane i ilu jest użytkowników",
      opis: "Standardowo system działa na infrastrukturze w Unii Europejskiej. Wdrożenie we własnej chmurze firmy i rozbudowane role dostępu dla kilku działów wpływają na zakres prac.",
    },
  ],
  rozliczenie: {
    tytul: "Rozliczenie etapami: 35 / 35 / 30",
    wstep:
      "Nie płacisz całej kwoty z góry i nie rozliczamy się ze stawki godzinowej. Każdy etap ma stałą cenę spisaną przed startem i dzielimy ją na trzy progi:",
    transze: [
      {
        procent: "35%",
        moment: "Przy zamówieniu",
        opis: "Po akceptacji spisanego zakresu, efektu mierzonego liczbą i terminu realizacji.",
      },
      {
        procent: "35%",
        moment: "Po działającej demonstracji",
        opis: "Gdy widzisz system pracujący na Twoich prawdziwych przykładach i dokumentach.",
      },
      {
        procent: "30%",
        moment: "Po odbiorze systemu",
        opis: "Gdy zespół potwierdza działanie w codziennej pracy, a system spełnia spisany efekt.",
      },
    ],
    uwaga:
      "Zmiana zakresu zgłoszona po akceptacji to osobny etap z własną wyceną. Cena uzgodnionego etapu nie rośnie w trakcie pracy bez Twojej zgody.",
  },
  bezpiecznyStart: {
    tytul: "Jak zacząć bez dużego ryzyka na starcie",
    wstep:
      "Jeśli nie chcesz od razu decydować o pełnym wdrożeniu, masz dwie bezpieczne drogi wejścia. Koszt obu odliczamy w całości od pierwszego wdrożenia:",
    opcje: [
      {
        tytul: "Mapa AI firmy",
        czas: "5 dni roboczych od rozmów",
        opis: "Dłuższa rozmowa z Tobą i 2-3 krótkie rozmowy z osobami, które znają procesy na co dzień. Pracujemy na Twoich dokumentach i liczbach.",
        korzysc: "Dostajesz plan systemów na kwartał i rok w kolejności wdrażania, z efektem i wyceną każdego etapu. Kwotę Mapy odliczamy od pierwszego wdrożenia.",
      },
      {
        tytul: "Szybki pilot na Twoich danych",
        czas: "2 tygodnie",
        opis: "Budujemy jeden konkretny proces na ograniczonej próbce Twoich spraw i uruchamiamy go obok obecnej pracy, po podpisaniu umowy powierzenia (RODO).",
        korzysc: "Oglądasz działający wynik na własnych dokumentach, zanim podpiszesz umowę na pełny system. Koszt pilota odliczamy od wdrożenia tego systemu.",
      },
    ],
  },
  opieka: {
    tytul: "Stała opieka po odbiorze (do 3 systemów w jednym pakiecie)",
    wstep:
      "System AI pracuje codziennie na żywych programach, skrzynkach i zewnętrznych stronach, które z czasem się zmieniają. Po odbiorze nie zostawiamy Cię samego z kodem:",
    zasady: [
      "Jedna miesięczna opieka obejmuje do 3 działających systemów w firmie, z codziennym porannym monitoringiem ich stanu.",
      "Pilnujemy zmian po stronie źródeł, aktualizujemy modele po wcześniejszym teście jakości i na bieżąco poprawiamy wykryte usterki.",
      "Raz na kwartał robimy krótki przegląd liczb: co działa, co wymaga korekty i jaki kolejny etap ma największy sens.",
      "Przy zakończeniu opieki przekazujemy Ci pełny kod, dokumentację techniczną, dostępy i eksport danych. Nie zamykamy firmy w naszym rozwiązaniu.",
    ],
    uwagaModele:
      "Opłaty za zewnętrzne modele AI, infrastrukturę lub telefonię pokrywasz bezpośrednio według realnego zużycia. Ich szacunkowy miesięczny poziom podajemy w ofercie przed startem.",
  },
  narzedzia: [
    {
      tytul: "Kalkulator zwrotu z automatyzacji AI",
      opis: "Wpisz miesięczny czas ręcznej pracy i koszt godziny zespołu, żeby policzyć orientacyjny czas zwrotu na liczbach Twojej firmy.",
      href: "/narzedzia/kalkulator-zwrotu",
      etykieta: "Narzędzie",
    },
    {
      tytul: "Ocena procesu bez podawania maila",
      opis: "Opisz powtarzalną pracę w czterech polach i sprawdź od razu na ekranie, czy lepsze będzie AI, klasyczne reguły, czy zostawienie tego ludziom.",
      href: "/narzedzia/ocena",
      etykieta: "Narzędzie",
    },
  ],
  faq: [
    {
      q: "Dlaczego na stronie nie ma gotowego cennika w pakietach?",
      a: "Bo ten sam proces w dwóch firmach potrafi różnić się skalą pracy kilka razy: inna jest integracja z arkuszem, a inna z dwoma bazami ERP i obsługą wyjątków. Dlatego podajemy uczciwy punkt odniesienia (od kilkunastu tysięcy złotych netto za pierwszy system), a konkretną wycenę spisujemy po rozmowie.",
    },
    {
      q: "Czy rozliczacie się za godziny pracy programistów?",
      a: "Nie. Pracujemy za stałą cenę za uzgodniony etap i mierzalny efekt zapisany przed startem. Jeśli odebrany system nie daje spisanego efektu, poprawiamy go na nasz koszt.",
    },
    {
      q: "Ile kosztują same modele AI i chmura co miesiąc?",
      a: "Zależy od liczby dokumentów, maili albo minut rozmów głosowych. Dla typowych systemów dokumentowych i operacyjnych w firmie 10-100 osób to ułamek kosztu etatu; dokładny szacunek wpisujemy do oferty przed startem.",
    },
    {
      q: "Co się dzieje z systemem, jeśli po roku zrezygnuję z opieki?",
      a: "System i dane należą do Twojej firmy. Po zakończeniu opieki przekazujemy pełny kod, dostępy, eksport danych i dokumentację techniczną, więc możesz utrzymać go sam albo przekazać dowolnej firmie IT.",
    },
  ],
  ctaTekst: "Umów rozmowę i poznaj wycenę",
  ctaHref: "/?system=ile-kosztuje-system-ai#formularz",
  ctaUwaga: DOMYSLNA_UWAGA_CTA,
};

function utwardzDzial(dzial: DzialFala2): DzialFala2 {
  const utwardzony = utwardz(dzial);
  return {
    ...utwardzony,
    slug: dzial.slug,
    path: dzial.path,
    url: dzial.url,
    metaTitle: dzial.metaTitle,
    metaDescription: dzial.metaDescription,
    etykietaPrawdy: dzial.etykietaPrawdy,
    ctaHref: dzial.ctaHref,
  };
}

function utwardzModul(modul: ModulFala2): ModulFala2 {
  const utwardzony = utwardz(modul);
  return {
    ...utwardzony,
    slug: modul.slug,
    dzialSlug: modul.dzialSlug,
    path: modul.path,
    url: modul.url,
    metaTitle: modul.metaTitle,
    metaDescription: modul.metaDescription,
    etykietaPrawdy: modul.etykietaPrawdy,
    ctaHref: modul.ctaHref,
  };
}

function utwardzStroneKosztowa(strona: StronaKosztowaFala2): StronaKosztowaFala2 {
  const utwardzona = utwardz(strona);
  return {
    ...utwardzona,
    path: strona.path,
    url: strona.url,
    metaTitle: strona.metaTitle,
    metaDescription: strona.metaDescription,
    etykietaPrawdy: strona.etykietaPrawdy,
    ctaHref: strona.ctaHref,
  };
}

export const DZIALY_FALA2: readonly DzialFala2[] = SUROWE_DZIALY.map(utwardzDzial);

export const MODULY_FALA2: readonly ModulFala2[] = SUROWE_MODULY.map(utwardzModul);

export const STRONA_KOSZTOWA_FALA2: StronaKosztowaFala2 = utwardzStroneKosztowa(SUROWA_STRONA_KOSZTOWA);

export const WSZYSTKIE_URLE_FALA2_CZESC_A: readonly string[] = [
  ...DZIALY_FALA2.map((d) => d.path),
  ...MODULY_FALA2.map((m) => m.path),
  STRONA_KOSZTOWA_FALA2.path,
];

export function getDzialFala2(slug: string): DzialFala2 | undefined {
  return DZIALY_FALA2.find((dzial) => dzial.slug === slug);
}

export function getModulFala2(dzialSlug: string, modulSlug: string): ModulFala2 | undefined {
  return MODULY_FALA2.find((modul) => modul.dzialSlug === dzialSlug && modul.slug === modulSlug);
}

export function getModulyDzialu(dzialSlug: DzialSlug): readonly ModulFala2[] {
  return MODULY_FALA2.filter((modul) => modul.dzialSlug === dzialSlug);
}

export const FALA2_ETYKIETY_UI = utwardz({
  przed: "Przed wdrożeniem",
  po: "Po wdrożeniu",
  modulyDzialu: "Moduły i integracje w tym dziale",
  dowody: "Sprawdzone liczby z produkcji",
  uczciwaGranica: "Uczciwa granica",
  powiazane: "Powiązane wdrożenia i materiały",
  faq: "Najczęstsze pytania",
  startTytul: "Chcesz sprawdzić, jak to zadziała u Ciebie?",
  problem: "Co dziś zabiera czas",
  jakDziala: "Jak działa krok po kroku",
  integracje: "Integracje i formaty danych",
  ograniczenia: "Warunki i ograniczenia",
  czegoNieZrobi: "Czego ten system nie zrobi",
  inneWDziale: "Inne moduły w tym dziale",
  wszystkieDzialy: "Wszystkie działy",
  cenaWskaznik: "Punkt odniesienia",
  czynnikiTytul: "Od czego dokładnie zależy wycena",
  narzedziaTytul: "Policz albo sprawdź proces przed rozmową",
  przejdzDoModulu: "Zobacz szczegóły modułu",
  wrocDoDzialu: "Wróć do działu",
  kosztWskazowka: twardeSpacje("Pierwszy system zwykle kosztuje od kilkunastu tysięcy złotych netto."),
});
