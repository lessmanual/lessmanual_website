// Treści podstron systemów (/systemy/<slug>). Cztery podstrony START z TEKSTY v3, sekcje 12.1-12.4:
// materialy/cso/strona-2026-11-10/TEKSTY_STRONY.md (wersja 3 CSO z 11.11.2026), teksty 1:1.
// Lista i kolejność podstron wynikają z SYSTEMS.cards (karty widoczne z pageHref), więc strona
// główna, indeks /systemy i podstrony nie rozjeżdżają się ze sobą.

import { DZIALY, HOME_V4, PODSTRONA_SYSTEMU, type DzialId, type KartaFilm } from "./home-v4";
import { SITE_URL, SYSTEMS, type SystemCard } from "./site";
import { twardeSpacje, utwardz } from "@/lib/twarde-spacje";

type FaqItem = { q: string; a: string };

type SystemPageCopy = {
  slug: string;
  /** Tytuł w Google, do 60 znaków (bez szablonu „| LessManual” z layoutu). */
  metaTitle: string;
  /** Opis w Google, do 155 znaków. */
  metaDescription: string;
  h1: string;
  /** Nazwa w stopce: początek H1 (tytułu panelu), żeby był ten sam system, a kolumna stopki nie łamała się na 3 linie. */
  nazwaKrotka: string;
  lead: string;
  problem: string;
  howItWorks: readonly string[];
  /** Akapit pod listą „Jak działa”; nie każda podstrona go ma. */
  afterList?: string;
  effect: string;
  faq: readonly FaqItem[];
  /**
   * Plakietka nad H1, gdy podstrona opisuje inne wdrożenie niż panel działu. Bez niej plakietka idzie z panelu
   * (przegląd CSO 30.12: przetargi pokazywały datę startu systemu klienta pod NDA nad treścią o zakładzie recyklingu).
   */
  plakietka?: string;
};

const PRICE_FAQ: FaqItem = {
  q: "Ile kosztuje taki system?",
  a: "Zakres i cenę każdego etapu dostajesz na piśmie po rozmowie, przed startem prac.",
};

const SUROWE_TRESCI: readonly SystemPageCopy[] = [
  {
    slug: "odczyt-dokumentow",
    nazwaKrotka: "Dokumenty i maile",
    metaTitle: "OCR dokumentów z maila do arkusza i ERP | LessManual",
    metaDescription:
      "Bot odczytuje dokumenty z maila i wpisuje dane do arkusza albo programu firmy. Przykład: 325 dokumentów przyjęcia od kwietnia do grudnia 2026.",
    h1: "System, który przepisuje dokumenty z maila do arkusza",
    lead: "System odbiera dokumenty wysłane mailem, odczytuje z nich dane i wpisuje je tam, gdzie pracuje Twój zespół. LessManual zbudował go dla zakładu recyklingu: od kwietnia do grudnia 2026 system wpisał 325 dokumentów przyjęcia.",
    problem:
      "W wielu firmach ktoś codziennie przepisuje te same pola z zamówień, faktur albo dokumentów przyjęcia. To praca, która nie wymaga decyzji, a zajmuje czas i daje literówki. Gdy ta osoba jest na urlopie, dokumenty czekają.",
    howItWorks: [
      "pracownik wysyła dokument mailem na jeden adres, tak jak dziś przekazuje go osobie, która go przepisuje;",
      "system odczytuje dokument i wpisuje dane do właściwego arkusza;",
      "gdy brakuje danych, system niczego nie zgaduje: odsyła mail z informacją, co uzupełnić;",
      "dokument wysłany drugi raz nie trafia do arkusza ponownie.",
    ],
    afterList:
      "W przykładzie dane trafiają do arkuszy handlowców i do wspólnego rejestru zakładu. Jeśli Twój program księgowy albo ERP przyjmuje dane z zewnątrz, system można połączyć bezpośrednio z nim; sprawdzamy to na pierwszej rozmowie.",
    effect:
      "325 dokumentów przyjęcia wpisanych od kwietnia do grudnia 2026 (zakład recyklingu).",
    faq: [
      {
        q: "Jakie dokumenty odczyta system?",
        a: "Te, które dziś ktoś przepisuje ręcznie, na przykład zamówienia, faktury albo dokumenty przyjęcia. Przed startem sprawdzamy kilka Twoich dokumentów i ustalamy, które pola system ma odczytywać.",
      },
      {
        q: "Czy zespół musi zmienić sposób pracy?",
        a: "W niewielkim stopniu. Dokumenty wysyła się mailem na jeden adres, a dane pojawiają się w arkuszu albo programie, z którego już korzystacie.",
      },
      {
        q: "Co, jeśli dokument jest niepełny albo nieczytelny?",
        a: "System go nie wpisuje. Odsyła mail z informacją, czego brakuje, i czeka na poprawiony dokument.",
      },
      PRICE_FAQ,
    ],
  },
  {
    slug: "okazje-sprzedazowe-i-przetargi",
    nazwaKrotka: "Klienci z powodem do rozmowy",
    plakietka: "Działa w zakładzie recyklingu od 19.10.2026",
    metaTitle: "Wyszukiwanie przetargów z AI dla handlowców | LessManual",
    metaDescription:
      "Bot codziennie przegląda przetargi i wiadomości o firmach i wysyła handlowcom trafne sprawy. Przykład: 160 sygnałów od firm w osiem tygodni.",
    h1: "System, który codziennie szuka okazji sprzedażowych dla handlowców",
    lead: "System codziennie przegląda ogłoszenia przetargowe i wiadomości o firmach z Twojego rynku, a trafne sprawy wysyła mailem handlowcom. LessManual zbudował go dla zakładu recyklingu: w osiem tygodni handlowcy dostali 160 sygnałów od firm.",
    problem:
      "Informacja o zakupie, przetargu albo zmianie w firmie klienta jest publiczna, ale rozproszona po wielu stronach. Handlowcy nie mają czasu ich codziennie przeglądać, więc o okazji dowiadują się za późno albo wcale.",
    howItWorks: [
      "razem ustalamy, jakie sprawy są dla Ciebie okazją i w jakich krajach sprzedajesz;",
      "system codziennie przegląda wskazane źródła, także zagraniczne;",
      "trafne sprawy trafiają mailem do handlowca odpowiedzialnego za dany rynek;",
      "handlowiec ocenia każdą sprawę, a odrzucone z powodem pomagają zawęzić wyszukiwanie.",
    ],
    afterList:
      "W przykładzie handlowcy odrzucili przetargi spoza branży firmy, więc ten typ ogłoszeń wyłączyliśmy z wyszukiwania.",
    effect:
      "Od 19 października do 11 grudnia 2026 handlowcy dostali 160 sygnałów od firm z powodem do rozmowy (zakład recyklingu).",
    faq: [
      {
        q: "Skąd system bierze informacje?",
        a: "Z publicznych źródeł, które wybieramy razem: serwisów z ogłoszeniami przetargowymi, rejestrów i wiadomości branżowych z krajów, w których sprzedajesz.",
      },
      {
        q: "Czy działa poza Polską?",
        a: "Tak. W przykładzie system szuka też okazji w Niemczech i w Czechach.",
      },
      {
        q: "Co, jeśli system przysyła nietrafione sprawy?",
        a: "Handlowiec odrzuca sprawę i podaje powód. Na tej podstawie zawężamy wyszukiwanie w ramach opieki.",
      },
      PRICE_FAQ,
    ],
  },
  {
    slug: "panel-firmy",
    nazwaKrotka: "Panel firmy",
    metaTitle: "Panel firmy: wszystkie boty i systemy AI w jednym miejscu",
    metaDescription:
      "Jeden panel dla właściciela: co zrobił każdy bot, które sprawy trafiły do handlowców i co czeka. Przykład: 283 sprawy, 147 doszło do rozmowy albo oferty.",
    h1: "Panel firmy: jedno miejsce z wynikami wszystkich systemów",
    lead: "Panel pokazuje właścicielowi w jednym miejscu, co zrobił każdy system i co stało się dalej ze sprawą. LessManual zbudował go dla zakładu recyklingu: od 24 października do 11 grudnia 2026 panel zebrał 283 sprawy, a 147 z nich doszło do rozmowy albo oferty.",
    problem:
      "Gdy w firmie pracuje kilka systemów, każdy wysyła wyniki w inne miejsce. Właściciel nie wie, co faktycznie działa, ile spraw trafiło do handlowców i co się z nimi stało.",
    howItWorks: [
      "panel zbiera wyniki ze wszystkich systemów połączonych z nim;",
      "przy każdej sprawie widać handlowca i jego ocenę: oferta, kontakt albo odrzucenie z powodem;",
      "sprawy, które czekają na ocenę, są widoczne przy konkretnej osobie;",
      "właściciel widzi stan bez pytania zespołu.",
    ],
    effect:
      "U klienta z branży recyklingu: od 24 października do 11 grudnia 2026 panel zebrał 283 sprawy. 147 z nich doszło do rozmowy albo oferty, a odrzucone mają podany powód.",
    faq: [
      {
        q: "Kiedy warto zbudować panel?",
        a: "Gdy w firmie działa więcej niż jeden system i chcesz widzieć ich wyniki w jednym miejscu. U naszego klienta panel powstał jako kolejny etap po pierwszych systemach.",
      },
      {
        q: "Czy panel pokazuje tylko liczby?",
        a: "Pokazuje konkretne sprawy z oceną handlowca, więc widać, co z nich wynikło.",
      },
      { q: "Ile kosztuje taki system?", a: PRICE_FAQ.a },
    ],
  },
  {
    slug: "tresci-sklepu-pod-google",
    nazwaKrotka: "Treści z pytań klientów",
    metaTitle: "System AI do treści sklepu internetowego pod Google",
    metaDescription:
      "Agent AI przygotowuje poradniki i rankingi produktów na danych sklepu, a właściciel zatwierdza plan. Przykład: 2 906 kliknięć z Google z artykułów z 2026.",
    h1: "System, który pisze poradniki i rankingi produktów sklepu",
    lead: "System przygotowuje poradniki i rankingi produktów na danych Twojego sklepu, a Ty zatwierdzasz plan publikacji. LessManual prowadzi go dla sklepu z oświetleniem LED: artykuły opublikowane w 2026 roku dały 2 906 kliknięć z Google (raport z 21.09.2026).",
    problem:
      "Poradniki i rankingi produktów przyciągają klientów z Google, ale ich pisanie i aktualizacja zajmują dużo czasu. Stare wpisy tracą ruch, bo Google coraz częściej sam odpowiada na pytania.",
    howItWorks: [
      "system sprawdza dane produktów w sklepie, zanim zacznie pisać;",
      "przygotowuje plan wpisów, a właściciel go zatwierdza;",
      "poradniki i rankingi publikujemy według harmonogramu, pod dotychczasowymi adresami, jeśli wpis już istnieje;",
      "co miesiąc pokazujemy, co weszło na stronę.",
    ],
    afterList:
      "W listopadzie 6 przebudowanych poradników i 14 odświeżonych rankingów jest już online; wcześniej sprawdziliśmy dane 140 produktów.",
    effect:
      "Artykuły opublikowane w 2026 roku dały 2 906 kliknięć z Google (raport z 21.09.2026). W listopadzie 6 przebudowanych poradników i 14 odświeżonych rankingów jest już online; wcześniej sprawdziliśmy dane 140 produktów.",
    faq: [
      {
        q: "Czy treści publikują się bez mojej wiedzy?",
        a: "Nie. Plan wpisów zatwierdzasz Ty, a publikacja idzie według uzgodnionego harmonogramu.",
      },
      {
        q: "Skąd system bierze informacje o produktach?",
        a: "Z danych Twojego sklepu i z kryteriów, które nam przekażesz. Przed publikacją sprawdzamy dane produktów.",
      },
      { q: "Ile kosztuje taki system?", a: PRICE_FAQ.a },
    ],
  },
];


// Punkt listy „Jak działa” jest pełnym zdaniem: od wielkiej litery, z kropką zamiast średnika (QA 10.12, wada 3).
function pelneZdanie(punkt: string): string {
  const bezSrednika = punkt.endsWith(";") ? `${punkt.slice(0, -1)}.` : punkt;
  return bezSrednika.charAt(0).toLocaleUpperCase("pl-PL") + bezSrednika.slice(1);
}

// Twarde spacje po jednoliterowych słowach (wada 14 z QA 10.12): wszystko oprócz tytułu i opisu meta, które zostają
// zwykłym tekstem, bo trafiają do wyników Google.
const PAGE_COPY: readonly SystemPageCopy[] = SUROWE_TRESCI.map((copy) => ({
  ...utwardz({ ...copy, howItWorks: copy.howItWorks.map(pelneZdanie) }),
  metaTitle: copy.metaTitle,
  metaDescription: copy.metaDescription,
}));

/** Dział, którego panel na stronie głównej ma tę samą treść co podstrona (odwrócone PODSTRONA_SYSTEMU). */
function dzialPodstrony(href: string): DzialId | null {
  return DZIALY.find((id) => PODSTRONA_SYSTEMU[id] === href) ?? null;
}

function kartaFilmuDzialu(id: DzialId): KartaFilm {
  return HOME_V4.dzialy.lista[id].karty[0];
}

export type SystemPage = SystemPageCopy & {
  card: SystemCard;
  path: string;
  url: string;
  /** Dział z panelu na stronie głównej; null dla Panelu firmy, który nie ma pokoju. */
  dzial: DzialId | null;
  /** Film i obrazki Przed, System, Efekt z panelu działu; null, gdy system nie ma filmu. */
  karta: KartaFilm | null;
  /** Linia pod nagłówkiem: stan systemu z panelu albo wspólna plakietka pokazu. */
  plakietka: string;
};

function pageForCard(card: SystemCard): SystemPage | null {
  if (!card.visible || !card.pageHref) return null;
  const copy = PAGE_COPY.find((item) => `/systemy/${item.slug}` === card.pageHref);
  if (!copy) return null;
  const dzial = dzialPodstrony(card.pageHref);
  const karta = dzial ? kartaFilmuDzialu(dzial) : null;
  // H1 podstrony = tytuł panelu na stronie głównej, żeby ten sam system miał jedną nazwę (wada 4 z QA 10.12).
  // Tytuł i opis w Google (metaTitle, metaDescription) zostają osobno, ustalone pod SEO.
  return {
    ...copy,
    h1: karta ? karta.tytul : copy.h1,
    card,
    path: card.pageHref,
    url: `${SITE_URL}${card.pageHref}`,
    dzial,
    karta,
    plakietka: copy.plakietka ?? (karta ? karta.plakietka : HOME_V4.dzialy.plakietkaPokazu),
  };
}

/** Kolejność jak w SYSTEMS.cards. */
export const SYSTEM_PAGES: readonly SystemPage[] = SYSTEMS.cards.flatMap((card) => {
  const page = pageForCard(card);
  return page ? [page] : [];
});

export function getSystemPage(slug: string): SystemPage | undefined {
  return SYSTEM_PAGES.find((page) => page.slug === slug);
}

/** Jeden system z panelu działu na stronie głównej; indeks /systemy pokazuje je wszystkie, pogrupowane według działów. */
export type SystemDzialu = {
  dzial: DzialId;
  /** Nazwa działu, jedno słowo ze strony głównej. */
  nazwa: string;
  tytul: string;
  /** Stan systemu z nagłówka panelu, np. „Działa w zakładzie recyklingu od kwietnia 2026”. */
  stan: string;
  /** Plakietka przykładów: „Dane przykładowe” dla Recepcji i Operacji, „Działa u klientów, dane przykładowe” dla reszty. */
  plakietka: string;
  problem: string;
  rozwiazanie: string;
  efekt: string;
  /** Podstrona opisu; null dla Recepcji i Operacji, które mają tylko panel na stronie głównej. */
  podstronaHref: string | null;
  panelHref: string;
};

function plakietkaPrzykladu(id: DzialId): string {
  const przyklad = HOME_V4.dzialy.lista[id].karty.find((karta) => karta.rodzaj === "przyklad");
  return przyklad?.rodzaj === "przyklad" ? przyklad.plakietkaWspolna : HOME_V4.dzialy.plakietkaPokazu;
}

export const SYSTEMY_DZIALOW: readonly SystemDzialu[] = DZIALY.map((id) => {
  const karta = kartaFilmuDzialu(id);
  return {
    dzial: id,
    nazwa: HOME_V4.dzialy.lista[id].nazwa,
    tytul: karta.tytul,
    stan: karta.plakietka,
    plakietka: plakietkaPrzykladu(id),
    problem: karta.problem,
    rozwiazanie: karta.rozwiazanie,
    efekt: karta.efekt,
    podstronaHref: PODSTRONA_SYSTEMU[id] ?? null,
    panelHref: `/#system-${id}`,
  };
});

/** Panel firmy nie ma pokoju na stronie głównej, więc na /systemy stoi osobno pod działami. */
export const PANEL_FIRMY = (() => {
  const page = SYSTEM_PAGES.find((item) => item.dzial === null);
  if (!page) throw new Error("Brak podstrony Panelu firmy w SYSTEMS.cards");
  return {
    tytul: page.h1,
    plakietka: HOME_V4.dzialy.plakietkaPokazu,
    problem: page.problem,
    rozwiazanie: `${page.lead.split(". ")[0]}.`,
    efekt: twardeSpacje(page.card.effect),
    podstronaHref: page.path,
  };
})();

export const SYSTEMS_INDEX = {
  h1: "Systemy AI, które zbudowaliśmy dla firm",
  metaTitle: "Wdrożenie AI w firmie: przykłady systemów | LessManual",
  metaDescription:
    "Systemy AI, które pracują w polskich firmach: przetargi, dokumenty, treści sklepu i panel właściciela. Zobacz przykłady z liczbami.",
  intro: twardeSpacje(SYSTEMS.intro),
  /** Nagłówek bloku Panelu firmy, który nie jest działem (QA 10.12 runda 2, N8). */
  dlaCalejFirmy: "Dla całej firmy",
  path: "/systemy",
  url: `${SITE_URL}/systemy`,
} as const;

// Wyjaśnienie „Mapy AI firmy” pod przyciskiem rozmowy (wada 5 z QA 10.12): tekst odpowiedzi z FAQ strony głównej,
// żeby podstrony mówiły o Mapie tym samym zdaniem co główna, a nie tylko ją wymieniały.
const PYTANIE_MAPA = HOME_V4.faq.pytania.find((pytanie) => pytanie.id === "mapa-ai");

export const WYJASNIENIE_MAPY = {
  pytanie: PYTANIE_MAPA ? PYTANIE_MAPA.q : "Czym jest Mapa AI firmy?",
  odpowiedz: PYTANIE_MAPA ? PYTANIE_MAPA.a : "",
  pilot: twardeSpacje("Szybki pilot to dwa tygodnie budowy jednego procesu na próbce Twoich danych."),
} as const;

export const SYSTEM_PAGE_LABELS = utwardz({
  problem: "Problem",
  howItWorks: "Jak działa",
  effect: "Efekt",
  faqTitle: "Pytania o ten system",
  startTitle: "Jak zaczynamy",
  startNote: "Pierwszy krok to rozmowa z Bartkiem: 45 minut, a przy Mapie AI firmy i szybkim pilocie 30 minut. Przed nią 7 pytań, około 2 minut.",
  otherTitle: "Inne systemy",
} as const);
