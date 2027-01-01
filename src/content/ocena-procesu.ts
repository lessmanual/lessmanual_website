// Strona pod intencję „Czy mój proces nadaje się do AI i ile czasu odzyskam?” (plan GEO CMO z 18.12.2026,
// `materialy/cmo/geo-plan-2026-12-18/PLAN-LESSMANUAL.md` sekcja 4.4 w AI-OS). Subdomena z formularzem oceny
// (ocena.lessmanual.ai) nie ma treści, więc AI jej nie zacytuje; ta strona zbiera intencję, a przycisk prowadzi do oceny.
//
// Źródła treści: cztery pola formularza oceny i wzór odzyskanego czasu z kodu S01 (`domena.py`,
// `policz_odzyskany_czas`), przykłady 1:1 z SYSTEM_PAGES (systemy.ts), odpowiedzi FAQ ze zdań, które już stoją
// na stronie głównej. Bez nowych obietnic, liczb i cen; koszt tylko zdaniem CENA_PIERWSZEGO_SYSTEMU.

import { CENA_PIERWSZEGO_SYSTEMU } from "./home-v4";
import { SITE_URL } from "./site";
import { utwardz } from "@/lib/twarde-spacje";
import { ADRES_OCENY } from "./wejscia-oceny";

export { ADRES_OCENY };
export const SCIEZKA_OCENY_PROCESU = "/czy-proces-nadaje-sie-do-ai";

/**
 * Data publikacji treści (Article.datePublished i mapa witryny). Strona wychodzi razem ze startem oceny S01;
 * jeśli merge wypadnie innego dnia, zmień tę datę na dzień publikacji.
 */
export const DATA_STRONY_OCENY = "2026-12-18";

type Pytanie = { id: "osoby" | "godziny" | "programy" | "czlowiek"; h3: string; akapity: readonly string[] };
type Przyklad = { nazwa: string; href: string; programy: string; czlowiek: string; efekt: string };
type Faq = { q: string; a: string };

const SUROWE = {
  // Tytuł i opis w Google bez twardych spacji (zostają zwykłym tekstem w wynikach).
  metaTitle: "Jak sprawdzić, czy proces da się oddać AI | LessManual",
  metaDescription:
    "Cztery pytania decydują, czy AI przejmie proces w firmie: ile osób, ile godzin, w jakich programach i gdzie musi zostać człowiek. Ocena bez opłat.",
  h1: "Jak sprawdzić, czy proces w firmie da się oddać AI",
  lead: "O tym, czy proces da się oddać AI, decydują cztery pytania. Ile osób się nim zajmuje? Ile godzin tygodniowo to trwa? W jakich programach to się dzieje? Gdzie musi zostać człowiek, który sprawdza albo zatwierdza wynik? W ocenie LessManual odpowiadasz na trzy pierwsze, a werdykt od razu wskazuje miejsce człowieka.",
  werdyktyWstep: "Werdykt jest jeden z trzech:",
  werdykty: [
    "AI przejmie tę pracę: system robi ją od początku do końca, a człowiek sprawdza i zatwierdza wynik.",
    "AI przejmie część tej pracy: część kroków robi system, a resztę człowiek nadal robi sam.",
    "Tego nie warto oddawać AI: praca zdarza się rzadko, jest głównie fizyczna albo liczy się w niej relacja lub osobista decyzja.",
  ],
  pytaniaH2: "Cztery pytania, które decydują",
  pytania: [
    {
      id: "osoby",
      h3: "1. Ile osób się tym zajmuje?",
      akapity: [
        "Policz każdego, kto przy tym siedzi, nawet przez chwilę w tygodniu. Im więcej osób robi te same kroki, tym więcej czasu wraca do firmy.",
        "Jedna osoba też może być powodem. Jeśli sprawy czekają, gdy ta osoba ma urlop, proces jest wąskim gardłem firmy.",
      ],
    },
    {
      id: "godziny",
      h3: "2. Ile godzin tygodniowo to zajmuje?",
      akapity: [
        "Zsumuj godziny wszystkich osób razem. Szacunek wystarczy. Z tej liczby wynika, ile czasu możesz odzyskać.",
        "W ocenie odzyskany czas liczy stały wzór, a nie AI: godziny tygodniowo razy 4,33 tygodnia w miesiącu razy część pracy, którą przejmie system.",
      ],
    },
    {
      id: "programy",
      h3: "3. W jakich programach to się dzieje?",
      akapity: [
        "System musi czytać dane tam, gdzie przychodzą, i wpisywać je tam, gdzie pracuje zespół. Mail, PDF, Excel i program, który przyjmuje dane z zewnątrz, to dobry początek.",
        "Gdy dane są tylko w głowach ludzi, najpierw trzeba je spisać. Gdy nie wiesz, czy Twój program da się połączyć z systemem, to sprawdzamy na rozmowie.",
      ],
    },
    {
      id: "czlowiek",
      h3: "4. Gdzie musi zostać człowiek?",
      akapity: [
        "Tam, gdzie błąd kosztuje pieniądze, system przygotowuje decyzję, a zatwierdza ją człowiek. Dotyczy to wszystkiego, co wychodzi do klienta albo uruchamia płatność.",
        "Takie miejsca ustalamy przed startem. Im więcej kroków wymaga ludzkiej oceny za każdym razem, tym mniejszą część pracy przejmie system.",
      ],
    },
  ] satisfies readonly Pytanie[],
  // Liczby przykładu sprawdza test tym samym wzorem co kod oceny (S01 `policz_odzyskany_czas`, udział „70-90” przy werdykcie „przejmie”).
  przykladWyliczenia: {
    godzinyTygodniowo: 10,
    udzialOd: 70,
    udzialDo: 90,
    wynikOd: 30,
    wynikDo: 39,
    tekst: "Przykład wyliczenia: 10 godzin tygodniowo i werdykt „AI przejmie tę pracę” (70-90% czasu) to 30-39 godzin miesięcznie.",
  },
  nieWartoH2: "Kiedy odpowiedź brzmi „nie warto”",
  nieWarto: [
    "Praca zdarza się rzadko, więc zysk z systemu byłby mały.",
    "Liczy się w niej relacja albo Twoja osobista decyzja.",
    "Praca jest głównie fizyczna, a dokumentów jest przy niej mało.",
  ],
  nieWartoPo: "Taką odpowiedź dajemy wprost. Lepiej wiedzieć to przed budową niż po niej.",
  przykladyH2: "Przykłady: trzy systemy, które już pracują",
  przykladyWstep: "Wszystkie trzy działają u klientów. Na stronach systemów pokazujemy je na danych przykładowych, bo dane klientów są poufne.",
  etykiety: { programy: "Programy", czlowiek: "Gdzie zostaje człowiek", efekt: "Efekt" },
  przyklady: [
    {
      nazwa: "Dokumenty z maila do arkusza",
      href: "/systemy/logistyka/odczyt-dokumentow",
      programy: "Mail i arkusze, do których zespół wpisywał dane ręcznie.",
      czlowiek: "Gdy brakuje danych, system niczego nie zgaduje. Odsyła mail z informacją, co uzupełnić.",
      efekt: "330 dokumentów przyjęcia (1 019 pozycji) wpisanych od 23 kwietnia do 11 grudnia 2026 (zakład recyklingu).",
    },
    {
      nazwa: "Okazje sprzedażowe i przetargi dla handlowców",
      href: "/systemy/sprzedaz/okazje-sprzedazowe-i-przetargi",
      programy: "Publiczne serwisy z przetargami, rejestry i wiadomości branżowe, a wynik trafia mailem do handlowca.",
      czlowiek: "Handlowiec ocenia każdą sprawę, a odrzucone z powodem zawężają wyszukiwanie.",
      efekt: "182 sygnały z firm od 19 października do 29 grudnia 2026 oraz 96 przetargów od 4 września (zakład recyklingu).",
    },
    {
      nazwa: "Poradniki i rankingi produktów sklepu",
      href: "/systemy/marketing/tresci-sklepu-pod-google",
      programy: "Dane produktów ze sklepu internetowego.",
      czlowiek: "Właściciel zatwierdza plan wpisów, zanim cokolwiek wejdzie na stronę.",
      efekt: "9 843 kliknięcia z Google z wpisów opublikowanych w 2026 roku (sklep z oświetleniem LED, odczyt GSC 29.12.2026).",
    },
  ] satisfies readonly Przyklad[],
  ocenaH2: "Sprawdź swój proces",
  ocenaTekst:
    "Opisz jedną rzecz, która zjada Wam najwięcej czasu, i odpowiedz na cztery pytania. Ocenę dostajesz od razu, bez opłat: werdykt, co robi system krok po kroku, gdzie zostaje człowiek, na co uważać i ile czasu możecie odzyskać.",
  ocenaPrzycisk: "Sprawdź, czy AI to przejmie",
  ocenaDopisek: "To ocena z opisu, nie projekt. Przed budową zawsze sprawdzamy dane i programy na miejscu.",
  koszt: CENA_PIERWSZEGO_SYSTEMU,
  rozmowaTekst: "Wolisz od razu porozmawiać? Umów rozmowę z Bartkiem, 45 minut, bez opłat.",
  faqH2: "Pytania",
  faq: [
    {
      q: "Jak wdrożyć AI do firmy?",
      a: "Zacznij od jednego procesu, który zjada najwięcej czasu, a nie od narzędzia. Odpowiedz na cztery pytania z tej strony. Potem zbuduj system dla tego procesu i testuj go na nowych sprawach, a dotychczasowy sposób pracy zostaw do odbioru.",
    },
    {
      q: "Ile kosztuje pierwszy system?",
      a: `${CENA_PIERWSZEGO_SYSTEMU} Zakres i cenę każdego etapu dostajesz na piśmie po rozmowie, przed startem prac.`,
    },
    {
      q: "Ile trwa uruchomienie pierwszego systemu?",
      a: "Zależy od procesu i programów, dlatego nie podajemy jednej liczby przed rozmową. Jeśli chcesz najpierw zobaczyć wynik, zacznij od szybkiego pilota: przez dwa tygodnie budujemy jeden proces na próbce Twoich danych.",
    },
    {
      q: "Czy ocena procesu jest płatna?",
      a: "Nie. Ocenę dostajesz od razu i bez opłat. Jeśli firma ma co najmniej 10 osób i chcesz wstępną wycenę, zostawiasz mail firmowy, a w ciągu 1 dnia roboczego dostajesz widełki i pierwszy krok.",
    },
    {
      q: "Co się dzieje z opisem procesu?",
      a: "Opis i liczby czyta model AI, który pisze ocenę. Adresy e-mail i numery telefonów usuwamy, zanim opis do niego trafi, więc nie wpisuj danych osobowych ani danych klientów. Szczegóły są w polityce prywatności.",
    },
  ] satisfies readonly Faq[],
};

// Twarde spacje po jednoliterowych słowach jak na reszcie strony; tytuł i opis meta zostają zwykłym tekstem.
export const OCENA_PROCESU = {
  ...utwardz(SUROWE),
  metaTitle: SUROWE.metaTitle,
  metaDescription: SUROWE.metaDescription,
  koszt: SUROWE.koszt,
  url: `${SITE_URL}${SCIEZKA_OCENY_PROCESU}`,
};
