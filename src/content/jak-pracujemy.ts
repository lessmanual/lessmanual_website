// Strona /jak-pracujemy: odpowiedzi na cztery pytania sprzed rozmowy (czas, model AI, dane, programy).
// Tekst 1:1 od CMO z 21.12.2026: `materialy/cmo/redai-2026-12/JAK-PRACUJEMY.md` w AI-OS. Zmiana tekstu: najpierw
// tamten plik, potem kod. Adres i tekst linku ze strony głównej stoją w home-v4.ts (ten plik zależy od site.ts,
// a site.ts od home-v4.ts), zgodność pilnuje jak-pracujemy.test.ts.

import { SITE_URL } from "./site";
import { utwardz } from "@/lib/twarde-spacje";

export const SCIEZKA_JAK_PRACUJEMY = "/jak-pracujemy";

/**
 * Data publikacji (Article.datePublished i mapa witryny, także dla / i /faq, które dostały link do tej strony).
 * Jeśli merge wypadnie innego dnia, zmień tę datę na dzień publikacji.
 */
export const DATA_JAK_PRACUJEMY = "2026-12-21";

type Sekcja = {
  id: "czas" | "model-ai" | "dane" | "programy";
  h2: string;
  akapity: readonly string[];
  lista?: readonly string[];
  poLiscie?: string;
};

const SUROWE = {
  // Tytuł i opis w Google bez twardych spacji (zostają zwykłym tekstem w wynikach).
  metaTitle: "Jak wdrażamy system AI: czas, dane, programy | LessManual",
  metaDescription:
    "Po jakim czasie system AI pracuje w firmie, czy można zmienić model, gdzie są dane i z jakimi polskimi programami łączymy system.",
  okruszek: "Jak pracujemy",
  h1: "Jak pracujemy: czas wdrożenia, model AI, dane i programy",
  lead: "LessManual buduje systemy AI dla firm od 10 do 100 osób i opiekuje się nimi po wdrożeniu. Tu sprawdzisz, po jakim czasie system zaczyna pracować, jaki ma model AI, gdzie są Twoje dane i z jakimi programami się łączy.",
  sekcje: [
    {
      id: "czas",
      h2: "Po jakim czasie system pracuje",
      akapity: [
        "U klienta z branży recyklingu pierwszy etap systemu uruchomiliśmy 20 dni po podpisaniu zamówienia, w listopadzie 2026. Dwa dni później dostęp mieli pracownicy firmy. To jeden przypadek. Twój termin zależy od zakresu.",
        "Zapisujemy go przed startem, osobno dla tego, co zależy od nas, i tego, co zależy od Ciebie. Do odbioru dotychczasowy sposób pracy działa dalej. Jeśli wolisz najpierw zobaczyć wynik, zacznij od szybkiego pilota: jeden proces na próbce Twoich danych, dwa tygodnie.",
      ],
    },
    {
      id: "model-ai",
      h2: "Jaki model AI wybieramy i czy można go zmienić",
      akapity: [
        "Model AI dobieramy do zadania i sprawdzamy na Twoich nowych sprawach, zanim odbierzesz system. Później da się go zmienić. Robimy to w ramach opieki: najpierw test jakości, potem zmiana w działającym systemie.",
        "Aktualizację modelu obejmuje każdy pakiet opieki oprócz podstawowego. Koszt modelu pokrywasz osobno, a jego poziom znasz z oferty.",
      ],
    },
    {
      id: "dane",
      h2: "Gdzie są Twoje dane",
      akapity: [
        "Standardowo system działa na naszej infrastrukturze w Unii Europejskiej, zwykle we Frankfurcie, w chmurze AWS albo Microsoft Azure. Na życzenie wdrażamy go w chmurze Twojej firmy. Ustalamy to przed startem, bo zmienia zakres i cenę.",
        "Gdy system przetwarza dane osobowe, najpierw podpisujemy umowę powierzenia. Jeśli korzysta z usługi spoza Unii, na przykład modelu AI albo telefonii, wskazujemy ją w umowie. Po zakończeniu opieki przekazujemy Ci kod, dane, dostępy i dokumentację techniczną.",
      ],
    },
    {
      id: "programy",
      h2: "Z jakimi programami się łączymy",
      akapity: ["System łączymy z programami, na których już pracujesz. Polskie programy z naszych realizacji:"],
      lista: [
        "Trans.eu, giełda transportowa: system wystawia ładunki firmy spedycyjnej.",
        "Medfile, program dla gabinetów i poradni: agent głosowy umawia wizyty w kalendarzu. Jest zbudowany i czeka na start u klienta.",
        "e-Zamówienia, platforma zamówień publicznych: system czyta ogłoszenia i dokumenty przetargów.",
      ],
      poLiscie:
        "Łączymy się też z Microsoft 365, przez Outlooka i SharePointa. Twój program sprawdzamy na pierwszej rozmowie. Gdy nie ma połączenia, dane trafiają do pliku importu albo arkusza.",
    },
  ] as readonly Sekcja[],
};

// Twarde spacje po jednoliterowych słowach jak na reszcie strony; tytuł i opis meta zostają zwykłym tekstem.
export const JAK_PRACUJEMY = {
  ...utwardz(SUROWE),
  metaTitle: SUROWE.metaTitle,
  metaDescription: SUROWE.metaDescription,
  url: `${SITE_URL}${SCIEZKA_JAK_PRACUJEMY}`,
};
