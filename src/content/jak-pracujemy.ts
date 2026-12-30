// Strona /jak-pracujemy: odpowiedzi na cztery pytania sprzed rozmowy (czas, model AI, dane, programy).
// Tekst 1:1 od CMO z 22.12.2026: `materialy/cmo/redai-2026-12/JAK-PRACUJEMY.md` w AI-OS. Zmiana tekstu: najpierw
// tamten plik, potem kod. Adres i tekst linku ze strony głównej stoją w home-v4.ts (ten plik zależy od site.ts,
// a site.ts od home-v4.ts), zgodność pilnuje jak-pracujemy.test.ts.

import { SITE_URL } from "./site";
import { utwardz } from "@/lib/twarde-spacje";

export const SCIEZKA_JAK_PRACUJEMY = "/jak-pracujemy";

/**
 * Data publikacji (Article.datePublished i mapa witryny, także dla / i /faq, które dostały link do tej strony).
 * Jeśli merge wypadnie innego dnia, zmień tę datę na dzień publikacji.
 */
export const DATA_JAK_PRACUJEMY = "2026-12-23";

const SUROWE = {
  // Tytuł i opis w Google bez twardych spacji (zostają zwykłym tekstem w wynikach).
  metaTitle: "Jak wdrażamy system AI: czas, dane, programy | LessManual",
  metaDescription:
    "Po jakim czasie system AI pracuje w firmie, czy można zmienić model, gdzie są dane i z jakimi polskimi programami łączymy system.",
  okruszek: "Jak pracujemy",
  h1: "Jak pracujemy: czas wdrożenia, model AI, dane i programy",
  lead: "LessManual buduje systemy AI dla firm od 10 do 100 osób i opiekuje się nimi po wdrożeniu. Tu są odpowiedzi na cztery pytania, które warto zadać przed rozmową.",
  // Karta obok nagłówka: odpowiedź w jednym zdaniu i skok do sekcji. Klucz `id` równy kluczowi sekcji niżej.
  skrot: {
    naglowek: "W skrócie",
    punkty: [
      { id: "czas", haslo: "Czas", tekst: "U klienta z branży recyklingu pierwszy etap ruszył po 20 dniach, a po 22 mieli dostęp pracownicy." },
      { id: "model-ai", haslo: "Model AI", tekst: "Dobieramy go do zadania, a później można go zmienić." },
      { id: "dane", haslo: "Dane", tekst: "System działa w Unii Europejskiej, a na życzenie w chmurze Twojej firmy." },
      { id: "programy", haslo: "Programy", tekst: "Trans.eu, e-Zamówienia i Microsoft 365 działają u klientów. Połączenie z Medfile jest zbudowane i czeka na start." },
    ],
  },
  czas: {
    h2: "Po jakim czasie system pracuje",
    wstep: "Klient z branży recyklingu, pierwszy etap systemu, listopad 2026:",
    os: [
      { dzien: "Dzień 0", tekst: "Podpisane zamówienie" },
      { dzien: "Dzień 20", tekst: "Pierwszy etap uruchomiony" },
      { dzien: "Dzień 22", tekst: "Pracownicy mają dostęp" },
    ],
    akapity: [
      "To jeden przypadek, a Twój termin zależy od zakresu. Zapisujemy go przed startem, osobno dla tego, co zależy od nas, i tego, co zależy od Ciebie. Do odbioru dotychczasowy sposób pracy działa dalej.",
      "Jeśli wolisz najpierw zobaczyć wynik, zacznij od szybkiego pilota: jeden proces na próbce Twoich danych, dwa tygodnie.",
    ],
  },
  modelAi: {
    h2: "Jaki model AI wybieramy i czy można go zmienić",
    kroki: [
      { tytul: "Dobór", tekst: "Wybieramy model do zadania, które ma wykonywać system." },
      { tytul: "Test", tekst: "Sprawdzamy go na Twoich nowych sprawach, zanim odbierzesz system." },
      { tytul: "Zmiana", tekst: "W ramach opieki najpierw testujemy jakość nowego modelu, a potem zmieniamy go w działającym systemie." },
    ],
    akapit:
      "Aktualizację modelu obejmuje każdy pakiet opieki oprócz podstawowego. Koszt modelu pokrywasz osobno, a jego poziom znasz z oferty.",
  },
  dane: {
    h2: "Gdzie są Twoje dane",
    miejsca: [
      {
        etykieta: "Standardowo",
        tytul: "Nasza infrastruktura w Unii Europejskiej",
        tekst: "Zwykle we Frankfurcie, w chmurze AWS albo Microsoft Azure.",
      },
      {
        etykieta: "Na życzenie",
        tytul: "Chmura Twojej firmy",
        tekst: "Ustalamy to przed startem, bo zmienia zakres i cenę.",
      },
    ],
    zasadyNaglowek: "W obu wariantach",
    zasady: [
      { tytul: "Dane osobowe", tekst: "Zanim system zacznie je przetwarzać, podpisujemy umowę powierzenia." },
      {
        tytul: "Usługi spoza Unii",
        tekst: "Jeśli system korzysta na przykład z modelu AI albo telefonii spoza Unii, wskazujemy to w umowie.",
      },
      { tytul: "Koniec opieki", tekst: "Przekazujemy Ci kod, dane, dostępy i dokumentację techniczną." },
    ],
  },
  programy: {
    h2: "Z jakimi programami się łączymy",
    wstep: "System łączymy z programami, na których już pracujesz. Przykłady z naszych realizacji i testów:",
    // `dziala` steruje kolorem kropki, stan stoi też słowami. `rodzaj: null`: tekst CMO z 28.12 nie podaje rodzaju programu.
    karty: [
      { nazwa: "Trans.eu", rodzaj: "Giełda transportowa", tekst: "System wystawia ładunki firmy spedycyjnej.", stan: "Uruchomione u klienta", dziala: true },
      { nazwa: "e-Zamówienia", rodzaj: "Platforma zamówień publicznych", tekst: "System czyta ogłoszenia i dokumenty przetargów.", stan: "Uruchomione u klienta", dziala: true },
      { nazwa: "Medfile", rodzaj: "Program dla gabinetów i poradni", tekst: "Agent głosowy umawia wizyty w kalendarzu.", stan: "Zbudowane, czeka na start", dziala: false },
      { nazwa: "Microsoft 365", rodzaj: "Dokumenty w SharePoincie", tekst: "System zapisuje pisma w bibliotece firmy.", stan: "Uruchomione u klienta", dziala: true },
      { nazwa: "inFakt", rodzaj: "Faktury i księgowość", tekst: "System codziennie porównuje faktury z panelem firmy.", stan: "Działa w naszej firmie", dziala: true },
      { nazwa: "Subiekt GT", rodzaj: "Sprzedaż i magazyn", tekst: "Zamówienie z maila albo PDF wchodzi do programu przez plik importu jako zamówienie od klienta.", stan: "Sprawdzone na wersji testowej", dziala: false },
      { nazwa: "Comarch ERP Optima", rodzaj: null, tekst: "To samo zamówienie wchodzi przez plik importu jako rezerwacja odbiorcy.", stan: "Sprawdzone na wersji testowej", dziala: false },
    ],
    akapit:
      "Twój program sprawdzamy na pierwszej rozmowie. Gdy nie ma połączenia, dane trafiają do pliku importu albo arkusza.",
  },
} as const;

// Twarde spacje po jednoliterowych słowach jak na reszcie strony; tytuł i opis meta zostają zwykłym tekstem.
export const JAK_PRACUJEMY = {
  ...utwardz(SUROWE),
  metaTitle: SUROWE.metaTitle,
  metaDescription: SUROWE.metaDescription,
  url: `${SITE_URL}${SCIEZKA_JAK_PRACUJEMY}`,
};
