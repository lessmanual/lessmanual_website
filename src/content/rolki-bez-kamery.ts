// Treść strony /narzedzia/rolki-bez-kamery. Wygenerowane 1:1 z materialy/cmo/marka/system-v5/magnesy/rolki-bez-kamery/STRONA.md
// w AI-OS (sha256 STRONA.md: f01acc95539228760b009470e6d028f62efd40cbc240633d358d243dc502ead3). Nie edytuj ręcznie: zmień STRONA.md, wygeneruj ponownie
// i zaktualizuj sumy SHA-256 w rolki-bez-kamery.test.ts.

import type { NarzedzieZBlokami } from "./narzedzie-z-blokami";

export const SCIEZKA_ROLKI_BEZ_KAMERY = "/narzedzia/rolki-bez-kamery";

export const ROLKI_BEZ_KAMERY: NarzedzieZBlokami = {
  "metaTitle": "Rolki bez kamery i bez awatara: polecenia do AI | Bartek Chudzik",
  "metaDescription": "Mówisz AI, co ma zrobić, a ono robi resztę: od tekstu przez głos po film 9:16. Gotowe polecenia do skopiowania, a pod nimi wady i koszty.",
  "h1": "Rolki bez kamery i bez awatara",
  "lead": "Nie musisz pokazywać twarzy, żeby robić rolki. I nie musisz brać sztucznego awatara. Mówisz AI, co ma zrobić, a ono robi resztę: od tekstu przez głos po pionowy film z żywymi ekranami i napisami pod słowa. Kodu nie piszesz. Poniżej masz każde polecenie do skopiowania.",
  "wstep": [
    {
      "typ": "akapit",
      "tekst": "Potrzebujesz: konto Claude, konto ElevenLabs i Claude Code (instalacja: https://code.claude.com/docs/en/overview). Wtyczka do filmu jest darmowa."
    }
  ],
  "sekcje": [
    {
      "tytul": "Krok 1. Tekst i lista scen",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "Wklejasz w zwykły czat Claude. Uzupełniasz tylko nawiasy. Sprawdzałem to polecenie na modelach Claude w świeżej sesji bez moich ustawień, na innych czatach nie robiłem próby."
        },
        {
          "typ": "blok",
          "id": "blok-1",
          "tresc": "Napisz mi tekst na rolkę bez twarzy. Przeczyta go głos AI, a na ekranie będą tylko żywe ekrany i napisy.\n\nTemat: [o czym, np. jak przestać gonić klientów o dokumenty]\nDla kogo: [kto ma to obejrzeć, np. właściciele biur rachunkowych]\nCo widz ma zrobić po filmie: [jedna rzecz na dziś]\nMój prawdziwy przykład albo liczba: [z Twojej pracy; jeśli nie masz, wpisz „brak”]\n\nZasady:\n- 110-120 słów, to około 50 sekund czytania głosem AI\n- pierwsze zdanie ma najwyżej 8 słów, mówi o problemie widza i da się je zrozumieć w 3 sekundy\n- krótkie zdania na jeden oddech, liczby i godziny zapisane słowami, bez myślników\n- nie wymyślaj liczb, nazw ani historii; gdy czegoś brakuje, wstaw [UZUPEŁNIJ]\n- ostatnie zdanie to jedna prośba albo mocna puenta, bez pytania\n\nOddaj trzy rzeczy:\n1. Tekst do przeczytania, jednym blokiem, bez nagłówków.\n2. Tabelę scen: zdanie, co widać na ekranie (okno czatu, lista, liczba, wykres, napis), zmiana obrazu co 1-3 sekundy. Bez twarzy i bez awatara.\n3. Liczbę słów."
        },
        {
          "typ": "akapit",
          "tekst": "Całą odpowiedź zapisz w pliku `scenariusz.md` w nowym folderze. Sam tekst idzie do kroku 2. Każde [UZUPEŁNIJ], w tekście i w tabeli scen, zmień na prawdziwą informację albo wytnij, zanim wkleisz tekst do głosu, bo inaczej pojawi się na ekranie filmu."
        }
      ]
    },
    {
      "tytul": "Krok 2. Głos w ElevenLabs",
      "elementy": [
        {
          "typ": "numerowana",
          "punkty": [
            "Wklejasz tekst w ElevenLabs, w zamianę tekstu na mowę.",
            "Wybierasz głos: gotowy z biblioteki (są polskie) albo klon swojego głosu. Na klon wystarczy raz nagrać 1-2 minuty czystego nagrania.",
            "Pobierasz MP3 i zapisujesz jako `glos.mp3` w tym samym folderze co `scenariusz.md`."
          ]
        }
      ]
    },
    {
      "tytul": "Krok 3. Raz na start: darmowa wtyczka HyperFrames",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "HyperFrames to otwarta wtyczka od HeyGen (licencja Apache 2.0), która uczy Claude Code robić filmy. W Terminalu wklejasz dwie linie:"
        },
        {
          "typ": "blok",
          "id": "blok-2",
          "tresc": "claude plugin marketplace add heygen-com/hyperframes\nclaude plugin install hyperframes@hyperframes"
        },
        {
          "typ": "akapit",
          "tekst": "Potem otwierasz Claude Code w folderze z `scenariusz.md` i `glos.mp3` i mówisz:"
        },
        {
          "typ": "blok",
          "id": "blok-3",
          "tresc": "Sprawdź, czy mam Node.js 22.19 lub nowszy i FFmpeg, bo potrzebuje ich HyperFrames. Jeśli czegoś brakuje, napisz, co zainstalujesz, i zainstaluj dopiero po moim „tak”."
        }
      ]
    },
    {
      "tytul": "Krok 4. Film 9:16",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "W tym samym Claude Code wklejasz:"
        },
        {
          "typ": "blok",
          "id": "blok-4",
          "tresc": "Użyj /hyperframes. Zrób z mojego nagrania pionową rolkę 9:16 (1080x1920, 30 klatek na sekundę).\n\nW tym folderze są:\n- glos.mp3: nagranie lektora\n- scenariusz.md: tekst i tabela scen\n\nZanim zaczniesz: sprawdź długość nagrania. Przerwy między zdaniami dłuższe niż 0,4 sekundy skróć do 0,4 sekundy, zapisz jako glos-krotki.mp3 i dalej pracuj na nim. Długość filmu = długość tego pliku.\n\nZasady:\n- bez twarzy i bez awatara; na ekranie żywe ekrany z tabeli scen: okna czatu, listy, liczby i wykresy, które budują się na oczach widza\n- obraz wyraźnie zmienia się co 1-3 sekundy, nic nie stoi dłużej niż 2 sekundy\n- napisy pod słowa: rozpisz nagranie na słowa z czasami i pokazuj po 2-4 słowa naraz, dokładnie wtedy, gdy padają\n- ważny tekst i napisy trzymaj między 14% a 65% wysokości kadru, bo górę i dół zasłaniają przyciski Instagrama i TikToka\n- pierwsza sekunda już się rusza, a hak z pierwszego zdania widać dużym napisem\n- wszystko czytelne na telefonie: duże litery, mocny kontrast\n\nZanim oddasz: uruchom kontrolę projektu, obejrzyj klatki co 2 sekundy i popraw każdy ucięty, zasłonięty albo za krótko widoczny napis. Potem wyrenderuj rolka.mp4, wyrównaj w nim głośność do standardu rolek na Instagramie i TikToku (obrazu nie ruszaj) i pokaż mi 3 klatki: z 1. sekundy, ze środka i z końca."
        }
      ]
    },
    {
      "tytul": "Krok 5. Poprawki",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "Obejrzyj cały film z dźwiękiem na telefonie. Każdą uwagę mówisz zwykłymi słowami, np.:"
        },
        {
          "typ": "blok",
          "id": "blok-5",
          "tresc": "W 12. sekundzie napis zasłania wykres. Przesuń napisy wyżej, w 20. sekundzie obraz stoi za długo, dodaj tam ruch. Potem wyrenderuj rolka.mp4 od nowa i pokaż mi te dwie klatki."
        }
      ]
    },
    {
      "tytul": "Wady i koszty, uczciwie",
      "elementy": [
        {
          "typ": "punkty",
          "punkty": [
            "Klon głosu jest płatny. W ElevenLabs od planu Starter: 6 USD miesięcznie, pierwszy miesiąc 1 USD (cennik ElevenLabs, 29.12.2026). Darmowy plan nie ma klonu ani licencji komercyjnej.",
            "Claude Code wymaga płatnej subskrypcji Claude albo konta API (dokumentacja Claude Code, 29.12.2026).",
            "Głos AI trzeba oznaczyć: przy publikacji włączasz etykietę AI na Instagramie, Facebooku i TikToku i piszesz w opisie, że czyta AI.",
            "AI robi rzeczy do poprawki. W mojej rolce za pierwszym razem ucięło kartę z tekstem, dlatego oglądam każdą klatkę przed publikacją.",
            "AI dopisuje od siebie. W próbie dodało na ekran napisy spoza scenariusza, więc sprawdzasz, czy w filmie nie ma nic zmyślonego.",
            "AI nie słyszy filmu. Dźwięk i wymowę trudnych słów sprawdzasz sam, na telefonie.",
            "Film z samego polecenia wygląda prościej niż moje rolki: płaskie plansze z listami i napisami. Moja rolka z 30.12 ma do tego moją postać i efekty dźwiękowe, dopracowane osobno.",
            "Bez wtyczki wychodzi szablon. Mój pierwszy taki film, zrobiony bez niej, wyglądał jak tani AI slop.",
            "Gotowy głos z biblioteki robi długie przerwy między krótkimi zdaniami. Dlatego krok 4 każe je najpierw skrócić."
          ]
        }
      ]
    },
    {
      "tytul": "Moja próba",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "29.12.2026 sprawdziłem kroki 1 i 4 na świeżych czatach, bez pomocy w trakcie. Oba przeszły."
        },
        {
          "typ": "punkty",
          "punkty": [
            "Krok 1, na Claude, na dwóch tematach (gabinet fizjoterapii i biuro rachunkowe): teksty po 110-117 słów, z pierwszym zdaniem na 5-6 słów i bez pytania na końcu.",
            "Głos: pierwsza wersja polecenia prosiła o 120-140 słów. Gotowy polski głos z ElevenLabs przeczytał taki tekst (128 słów) w 66,7 s, z czego 19 s to przerwy. Po skróceniu przerw zostało 56,8 s, nadal za długo, dlatego krok 1 prosi teraz o 110-120 słów.",
            "Krok 4: Claude Code z wtyczką zrobił z tych 128 słów rolkę 1080x1920 w około 12 minut: żywe listy, kalendarz, liczby i napisy pod słowa.",
            "Głośność: film z próby był za cichy. Zdanie o głośności sprawdziłem osobno, jako drugie polecenie po filmie, i po nim film przeszedł moją kontrolę jakości. Potem dopisałem je do kroku 4. W jednym przebiegu z resztą polecenia jeszcze go nie puszczałem.",
            "Niesprawdzone: instalacja wtyczki na czystym komputerze (u mnie już była, komendy są z jej instrukcji), klon głosu w tej próbie, krok 5 i odsłuch filmu."
          ]
        },
        {
          "typ": "akapit",
          "tekst": "Wynik zasięgu mojej pierwszej takiej rolki (30.12.2026) dopiszę tutaj, gdy będą liczby."
        }
      ]
    }
  ],
  "podpis": "Bartek Chudzik"
};
