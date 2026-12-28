// Opisy filmów dla wyszukiwarek i modeli AI (09.12.2026): VideoObject (JSON-LD), wpis wideo w sitemap i transkrypcja
// pod filmem. Zasada firmy „GEO to SEO”: ta sama treść dla ludzi i botów. Transkrypcja jest widoczna dla człowieka
// na żądanie (<details> „Co mówi lektor”), a JSON-LD niesie ten sam tekst; nic nie jest ukryte przed użytkownikiem.
// Ścieżki plików biorą się z home-v4.ts, żeby nie rozjechały się z tym, co gra na stronie.
import { FILM_HERO, HOME_V4, type DzialId } from "./home-v4";
import { SITE_URL } from "./site";
import { ORGANIZATION_ID } from "@/lib/schema";
import { DATA_STARTU_STRONY } from "@/lib/strony-indeksowane";
import { SYSTEM_PAGES } from "./systemy";

export type FilmSeoId = "hero" | "wspolpraca" | DzialId;

// Dane, których nie da się wyprowadzić z home-v4.ts. Transkrypcja = tekst z plików WebVTT bez znaczników czasu
// (film-seo.test.ts porównuje je z plikami), czas trwania z ffprobe zaokrąglony do sekundy (test sprawdza z plikiem mp4).
type DaneFilmu = { opis: string; czasTrwaniaS: number; transkrypcja: string };

// Wszystkie filmy dostają dzień startu strony (jedna stała, DATA_STARTU_STRONY) z godziną i strefą, bo Google zaleca w
// uploadDate strefę czasową. Film o współpracy nie ma własnej daty: przed startem nie ma „prawdziwej” publikacji.
export const DATA_PUBLIKACJI_FILMOW = `${DATA_STARTU_STRONY}T09:00:00+01:00`;

// Zdanie kończące każdy opis (decyzja Bartka 09.12): film nie jest demem, tylko pokazem działającego systemu.
export const ZDANIE_O_KLIENTACH = "System działa u klientów LessManual; film pokazuje go na przykładowych danych.";
// Recepcja (agent głosowy) nie działa jeszcze na produkcji (decyzja Bartka 09.12 21:49), więc nie twierdzimy,
// że działa u klientów. Spójne z plakietką „Zbudowany dla poradni medycznej” przy filmie.
export const ZDANIE_O_RECEPCJI = "System zbudowaliśmy dla poradni medycznej; film pokazuje go na przykładowych danych.";
// System zamówień jest oddany 04.11.2026, ale nie mamy zapisu, że pracuje na zamówieniach klienta (zgoda Bartka 28.12).
export const ZDANIE_O_ZAMOWIENIACH = "System zbudowaliśmy dla dystrybutora napojów; film pokazuje go na przykładowych danych.";

// Jedno źródło prawdy: zdanie zależy od działu, żeby opis i JSON-LD nie obiecały więcej niż jest prawdą.
export function zdanieOKlientach(id: FilmSeoId): string {
  if (id === "telefony") return ZDANIE_O_RECEPCJI;
  if (id === "zamowienia") return ZDANIE_O_ZAMOWIENIACH;
  if (id === "wspolpraca") return ZDANIE_O_WSPOLPRACY;
  return ZDANIE_O_KLIENTACH;
}

// Film o współpracy nie pokazuje systemu, tylko wzory dokumentów (zakres, protokół odbioru, raport), więc nie twierdzimy,
// że „działa u klientów”; to samo mówi plakietka w kadrze „Wzory dokumentów, dane przykładowe” (decyzja Bartka 10.12).
export const ZDANIE_O_WSPOLPRACY = "Film pokazuje wzory dokumentów współpracy na danych przykładowych.";

export const NAZWA_FILMU_HERO = "Kim jesteśmy i jak zaczynamy";
export const NAZWA_FILMU_WSPOLPRACY = "Jak wygląda współpraca";

export const DANE_FILMOW: Record<FilmSeoId, DaneFilmu> = {
  hero: {
    opis:
      "Film o tym, jak LessManual buduje systemy AI dla firm od 10 do 100 osób: przejmują telefony, maile, zamówienia i szukanie klientów, na danych firmy i według jej zasad. Pokazuje też start współpracy: rozmowa, zakres na piśmie, testy na nowych sprawach i opieka po wdrożeniu.",
    czasTrwaniaS: 40,
    transkrypcja:
      "Prowadzisz firmę, a telefony, maile, zamówienia i faktury dalej lądują na Twojej głowie? LessManual buduje systemy AI, które przejmują tę pracę. Każdy pod Twoje programy i według Twoich zasad. Robimy to dla firm od 10 do 100 osób. System odbiera telefony, odpisuje na maile, przyjmuje zamówienia i szuka klientów. Na danych Twojej firmy. Ty ustalasz, czego mu nie wolno, na przykład obiecywać rabatów. A każdy jego ruch widzisz w panelu. Zaczynamy od rozmowy z Bartkiem, bez opłat. Potem dostajesz na piśmie zakres i efekt. Pierwszy system testujemy na nowych sprawach, a po starcie dalej się nim opiekujemy. Napisz, co dziś zabiera Ci najwięcej czasu.",
  },
  wspolpraca: {
    opis:
      "Film pokazuje, jak wygląda współpraca z LessManual krok po kroku: zakres z efektem zapisanym liczbą i podziałem zadań na piśmie przed startem, płatność etapami, cotygodniowe spotkania w trakcie budowy, odbiór na danych firmy, a po nim miesięczny raport i kwartalny przegląd.",
    czasTrwaniaS: 57,
    transkrypcja:
      "Oddajesz komuś proces w firmie i chcesz wiedzieć, kto za co odpowiada? U nas masz to na piśmie, zanim zaczniemy. Po rozmowie Bartek sam spisuje zakres. Jest w nim efekt zapisany liczbą i to, jak go zmierzymy. Do tego etapy z ceną każdego i podział: co robimy my, a co Ty. Płacisz etapami. Część przy zamówieniu, część, gdy zobaczysz działający system, resztę po odbiorze. W trakcie budowy widzimy się raz w tygodniu, a Twoje zadania są na jednej liście. Dotychczasowy sposób pracy działa do odbioru. Odbierasz system po sprawdzeniu na swoich danych. Jeśli nie daje zapisanego efektu, poprawiamy go na nasz koszt. Po odbiorze system zostaje pod naszą opieką. Co miesiąc dostajesz raport. Co kwartał siadamy z Tobą i mówimy, co dalej i ile to kosztuje. A jeśli kiedyś zakończysz współpracę, dostajesz aktualną dokumentację, wszystkie dostępy i eksport danych. Wypełnij krótki formularz. Bartek odpisuje w ciągu jednego dnia roboczego.",
  },
  telefony: {
    opis:
      "Film pokazuje agenta głosowego, który odbiera telefon, od razu mówi, że jest asystentem AI, i umawia albo przekłada wizytę w kalendarzu firmy. Sprawę spoza swojej listy przekazuje zespołowi, już opisaną.",
    czasTrwaniaS: 44,
    transkrypcja:
      "Dzwoni klient, a wszyscy są zajęci. Po czwartym sygnale dzwoni już gdzie indziej. Dzień dobry, tu asystentka AI. W czym mogę pomóc? Chciałam przełożyć wizytę z czwartku. W piątek mam wolne o 10:30 albo o 14:00. Która godzina Pani pasuje? 10:30. Przełożone na piątek, 10:30. Agent umawia i przekłada wizyty w Twoim kalendarzu. Na pytania o usługi odpowiada z wiedzy Twojej firmy. Od razu mówi, że jest asystentem AI. Nie udziela porad i nie obiecuje rabatów. Sprawę spoza swojej listy przekazuje zespołowi, już opisaną. Odbiera w godzinach, które ustalisz, także wieczorem. A rano masz listę rozmów i spraw do załatwienia. Zacznij od listy spraw, które dziś załatwiacie przez telefon.",
  },
  marketing: {
    opis:
      "Film pokazuje system, który zbiera pytania klientów z maili i z Google, a z nich przygotowuje wpisy na blog, posty i scenariusze filmów. Nic nie wychodzi bez akceptacji właściciela firmy, który raz w tygodniu zatwierdza plan.",
    czasTrwaniaS: 34,
    transkrypcja:
      "Klienci w kółko pytają o to samo, a na Twojej stronie nie ma o tym ani słowa? System zbiera pytania z maili od Twoich klientów i to, co ludzie wpisują w Google. Z nich powstają wpisy na bloga i posty z grafiką. Do tego scenariusze filmów do nagrania albo od razu gotowe krótkie filmy. Pisze na Twoich produktach i cenach, z przykładami z firmy. Nie wymyśla liczb ani opinii. I nic nie wychodzi bez Twojej akceptacji. Raz w tygodniu zatwierdzasz plan, a co miesiąc widzisz w raporcie, które treści przyniosły ruch. Napisz w formularzu pytanie, które klienci zadają Ci najczęściej.",
  },
  sprzedaz: {
    opis:
      "Film pokazuje system, który codziennie przegląda rejestry, przetargi, ogłoszenia i strony firm pod sygnały zakupu. Zespół sprzedaży dostaje w panelu powód kontaktu ze źródłem i datą, brief przed rozmową oraz kontakt do osoby decyzyjnej.",
    czasTrwaniaS: 41,
    transkrypcja:
      "Twoi handlowcy dzwonią do firm z listy z internetu? Na ślepo i często za późno. Najpierw opisujemy z Tobą profil Twojego klienta i to, gdzie go szukać. Codziennie system przegląda rejestry, przetargi, ogłoszenia o pracę, media społecznościowe i strony firm, także konkurencji. Szuka sygnałów, że firma może teraz kupić. Twój zespół sprzedaży ma w panelu powód kontaktu i ściągawkę przed rozmową. Do tego kontakt do osoby, która decyduje, i to, co rejestry mówią o finansach firmy. Firma bez sygnału nie trafia na listę. Przy każdym sygnale jest źródło i data, więc zespół wie, skąd go mamy. Opisz nam swojego najlepszego klienta, a system codziennie poszuka podobnych.",
  },
  zamowienia: {
    opis:
      "Film pokazuje, jak system składa zamówienie z SMS-a albo maila z produktów z kartoteki, dopytuje klienta o braki i przekazuje zamówienie do programu dopiero po potwierdzeniu. Nie obiecuje rabatów ani terminów, a reklamacje przekazuje człowiekowi.",
    czasTrwaniaS: 40,
    transkrypcja:
      "Klient pisze wieczorem, że potrzebuje towaru na jutro. U Ciebie odpisze ktoś rano. Jeśli pamięta. System czyta SMS-a albo maila i składa zamówienie z produktów z Twojej kartoteki. Czegoś brakuje? Dopytuje klienta. Zamówienie powstaje dopiero, gdy klient je potwierdzi, i trafia do Twojego programu. Pytania o ceny i dostępność też bierze na siebie. Ma twarde zasady. Nie da rabatu i nie obieca terminu. Produktu też nie podmieni bez pytania. Reklamację albo nietypową prośbę od razu przekazuje człowiekowi, z całą rozmową. Widzisz każde zamówienie i każdą rozmowę. Nikt niczego nie przepisuje. Daj znać, jaką drogą dziś przychodzą do Ciebie zamówienia.",
  },
  logistyka: {
    opis:
      "Film pokazuje, jak system czyta dokumenty z maili i ze skanów, wpisuje dane do programu firmy i przygotowuje szkice odpowiedzi na powtarzalne pytania. Nieczytelne pola zostawia człowiekowi, a maile o pieniądzach i reklamacje czekają na akceptację.",
    czasTrwaniaS: 39,
    transkrypcja:
      "Ktoś u Ciebie codziennie przepisuje dokumenty z maili i odpisuje na te same pytania? System czyta dokument z maila, na przykład fakturę albo zlecenie, i wpisuje dane do Twojego programu. Gdy czegoś brakuje, prosi nadawcę o uzupełnienie. Na typowe pytania klientów przygotowuje odpowiedź z Twoich danych. Papierowe pismo ze skanera też przeczyta, a potem odłoży z opisem do właściwego folderu. Nie zgaduje. Nieczytelne pole zostawia człowiekowi do sprawdzenia. A maile o pieniądzach i reklamacjach czekają na Twoje kliknięcie. Ty widzisz na jednym ekranie, co już jest w programie, a co czeka na odpowiedź. Wypisz w formularzu dokumenty, które ktoś u Ciebie przepisuje ręcznie.",
  },
};

export type FilmSeo = {
  id: FilmSeoId;
  nazwa: string;
  opis: string;
  czasTrwaniaS: number;
  // Ścieżki względem domeny (z home-v4.ts), potem absolutne URL-e w obiekcie JSON-LD.
  sciezkaFilmu: string;
  sciezkaPlakatu: string;
  sciezkaNapisow: string | null;
  transkrypcja: string;
};

const DZIALY_Z_FILMEM: readonly DzialId[] = ["telefony", "marketing", "sprzedaz", "zamowienia", "logistyka"];

function filmHero(): FilmSeo | null {
  if (FILM_HERO === null) return null;
  return {
    id: "hero",
    nazwa: NAZWA_FILMU_HERO,
    ...DANE_FILMOW.hero,
    opis: `${DANE_FILMOW.hero.opis} ${zdanieOKlientach("hero")}`,
    sciezkaFilmu: FILM_HERO.szeroki.src,
    sciezkaPlakatu: FILM_HERO.szeroki.plakat,
    sciezkaNapisow: FILM_HERO.napisy,
  };
}

function filmWspolpracy(): FilmSeo | null {
  const film = HOME_V4.wspolpraca.film.plik;
  if (film === null) return null;
  return {
    id: "wspolpraca",
    nazwa: NAZWA_FILMU_WSPOLPRACY,
    ...DANE_FILMOW.wspolpraca,
    opis: `${DANE_FILMOW.wspolpraca.opis} ${zdanieOKlientach("wspolpraca")}`,
    sciezkaFilmu: film.src,
    sciezkaPlakatu: film.poster,
    sciezkaNapisow: film.napisy,
  };
}

function filmDzialu(id: DzialId): FilmSeo | null {
  const karta = HOME_V4.dzialy.lista[id].karty[0];
  return {
    id,
    nazwa: karta.tytul,
    ...DANE_FILMOW[id],
    opis: `${DANE_FILMOW[id].opis} ${zdanieOKlientach(id)}`,
    sciezkaFilmu: karta.film.src,
    sciezkaPlakatu: karta.film.poster,
    sciezkaNapisow: karta.film.napisy,
  };
}

// Filmy, które naprawdę są na stronie głównej (system bez filmu w home-v4.ts po prostu nie ma wpisu).
export function filmySeo(): readonly FilmSeo[] {
  const wszystkie = [filmHero(), ...DZIALY_Z_FILMEM.map(filmDzialu), filmWspolpracy()];
  return wszystkie.filter((film): film is FilmSeo => film !== null);
}

export function filmSeo(id: FilmSeoId): FilmSeo | null {
  return filmySeo().find((film) => film.id === id) ?? null;
}

// Filmy, które stoją na stronie o danym adresie (sitemap): strona główna ma wszystkie, podstrona systemu film swojego działu.
// Inne adresy nie mają filmu, więc nie dostają wpisu `videos` (Google wymaga, żeby film był na wskazanej stronie).
export function filmyNaStronie(sciezka: string): readonly FilmSeo[] {
  if (sciezka === "") return filmySeo();
  const strona = SYSTEM_PAGES.find((page) => page.path === sciezka);
  const film = strona?.dzial ? filmSeo(strona.dzial) : null;
  return film ? [film] : [];
}

// Czas trwania w ISO 8601 (np. 39 s = PT39S, 95 s = PT1M35S).
export function czasIso(sekundy: number): string {
  const minuty = Math.floor(sekundy / 60);
  const reszta = sekundy % 60;
  return `PT${minuty > 0 ? `${minuty}M` : ""}${reszta > 0 || minuty === 0 ? `${reszta}S` : ""}`;
}

const absolutny = (sciezka: string): string => `${SITE_URL}${sciezka}`;

// Twarde spacje (U+00A0, U+202F) z funkcji typograficznej łamią linie na stronie, ale w danych strukturalnych i w mapie
// witryny są szumem: wyszukiwarki i modele porównują napisy znak po znaku. Tu wracają do zwykłej spacji.
export function zwykleSpacje(tekst: string): string {
  return tekst.replace(/[\u00A0\u202F]/g, " ");
}

// VideoObject wg wymagań Google (name, thumbnailUrl, uploadDate) plus contentUrl, duration, inLanguage, transcript.
export function videoObjectSchema(film: FilmSeo) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: zwykleSpacje(film.nazwa),
    description: zwykleSpacje(film.opis),
    thumbnailUrl: absolutny(film.sciezkaPlakatu),
    uploadDate: DATA_PUBLIKACJI_FILMOW,
    duration: czasIso(film.czasTrwaniaS),
    contentUrl: absolutny(film.sciezkaFilmu),
    inLanguage: "pl",
    transcript: zwykleSpacje(film.transkrypcja),
    publisher: { "@id": ORGANIZATION_ID },
  };
}

// Wpis wideo w sitemap.xml (format Next: pole `videos` przy adresie strony, na której film stoi).
export function wideoDoSitemapy(film: FilmSeo) {
  return {
    title: zwykleSpacje(film.nazwa),
    description: zwykleSpacje(film.opis),
    thumbnail_loc: absolutny(film.sciezkaPlakatu),
    content_loc: absolutny(film.sciezkaFilmu),
    duration: film.czasTrwaniaS,
    publication_date: DATA_PUBLIKACJI_FILMOW,
  };
}
