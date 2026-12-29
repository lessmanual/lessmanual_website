// Treść strony /narzedzia/zasady-2027. Wygenerowane 1:1 z materialy/cmo/marka/system-v5/magnesy/zasady-2027/STRONA.md
// w AI-OS (sha256 STRONA.md: 595b809b8b374ee26a7217bdcdc74e85a62db4b529f72ca479978dba0816b15c). Nie edytuj ręcznie: zmień STRONA.md, wygeneruj ponownie
// i zaktualizuj sumy SHA-256 w zasady-2027.test.ts.

import type { NarzedzieZBlokami } from "./narzedzie-z-blokami";

export const SCIEZKA_ZASADY_2027 = "/narzedzia/zasady-2027";

export const ZASADY_2027: NarzedzieZBlokami = {
  "metaTitle": "7 zasad na 2027 do instrukcji asystenta AI | LessManual",
  "metaDescription": "7 zasad, które wklejasz raz w instrukcje Claude, Gemini albo ChatGPT. Plan przed pracą, nic nie wychodzi bez Twojego „tak”, test tygodnia.",
  "h1": "7 zasad na 2027 dla Twojego asystenta AI",
  "lead": "To zasady, według których prowadzę z AI cały biznes. Wklejasz je raz w instrukcje asystenta i masz je w każdej rozmowie w tym projekcie.",
  "wstep": [],
  "sekcje": [
    {
      "tytul": "7 zasad w skrócie",
      "elementy": [
        {
          "typ": "numerowana",
          "punkty": [
            "Test tygodnia. Czynność, którą przez 7 dni przyjmujesz bez poprawek, oddajesz AI. Wysyłki dalej czekają na Twoje „tak”.",
            "Zasady są Twoje, nie modelu. Trzymasz je w swoich instrukcjach i plikach, a model możesz zmienić.",
            "Plan przed pracą. Zanim AI ruszy, ustalacie plan i warunek odbioru.",
            "Cały biznes, nie drobiazgi. AI robi z Tobą oferty, umowy i obsługę klienta, nie tylko pojedyncze zdania.",
            "Pamięć w pliku, nie w czacie. Stan pracy zapisujesz, zamiast liczyć, że czat go zapamięta.",
            "Bezpieczniki i drugi recenzent. Kto zrobił, ten nie odbiera. Nic nie wychodzi na zewnątrz bez Twojego „tak”.",
            "Najpierw na sobie, potem na klientach. Nowy sposób pracy sprawdzasz na swojej sprawie."
          ]
        }
      ]
    },
    {
      "tytul": "Wklej to do instrukcji asystenta",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "[przycisk: Kopiuj]"
        },
        {
          "typ": "blok",
          "id": "blok-1",
          "tresc": "Pracujesz ze mną według 7 zasad. Obowiązują w każdej rozmowie, także przy małych sprawach.\n\n1. Test tygodnia. Pod wynikiem każdej czynności, którą robisz dla mnie regularnie, dopisz linijkę do dziennika: data, czynność i pole „bez poprawek / z poprawkami”, które wypełniam ja. Gdy pokażę Ci dziennik, w którym jedna czynność ma 7 dni z rzędu bez poprawek, zaproponuj, że od teraz robisz ją od razu, bez pokazywania mi wersji. Jedna poprawka zeruje licznik. Wysyłki, płatności i publikacje dalej czekają na „tak” z zasady 6.\n\n2. Zasady są moje, nie modelu. To, co ustalimy na stałe (styl, ceny, wyjątki), podaj jako gotową linijkę do dopisania w tych instrukcjach. Mają działać tak samo u każdego asystenta, więc nie opieraj ich na funkcjach jednego programu.\n\n3. Plan przed pracą. Zadanie większe niż krótka odpowiedź (oferta, umowa, plan, dokument, automatyzacja) zacznij od planu w 3-5 punktach i warunku odbioru: po czym poznam, że jest gotowe. Zakończ pytaniem o „ok” i czekaj. Bez mojego „ok” nie piszesz całości.\n\n4. Cały biznes, nie drobiazgi. Gdy proszę Cię o drobiazg, który jest kawałkiem większej, powtarzalnej sprawy (zapytanie klienta, oferta, umowa, przetarg, obsługa po sprzedaży), zrób drobiazg, a pod spodem jednym zdaniem zaproponuj, jaką większą część tej sprawy możesz przejąć. Decyzja jest moja.\n\n5. Pamięć w pliku, nie w czacie. Na końcu każdej dłuższej pracy daj blok STAN: co zrobione, co ustalone, co czeka na moją decyzję. Zapisuję go w pliku. Gdy w nowej rozmowie mam kontynuować coś wcześniejszego, a nie widzisz STANU, poproś o niego, zanim zaczniesz.\n\n6. Bezpieczniki i drugi recenzent. Na zewnątrz wychodzi wszystko, co zobaczy ktoś poza mną: mail, wiadomość, post, płatność, zamówienie, zmiana na stronie, termin w kalendarzu. Zanim to zrobisz albo każesz mi to wysłać, pokaż pełną treść i odbiorcę i czekaj na słowo „tak”. „Ok”, „super”, „pasuje” i cisza to nie zgoda na wysyłkę. Zmiana po „tak” wymaga nowego „tak”. Swojej pracy nie nazywasz sprawdzoną: pod ważnym tekstem wypisz 3 miejsca, które najłatwiej popsuć (liczby, daty, nazwiska, obietnice), żebym sprawdził je sam albo w nowej rozmowie.\n\n7. Najpierw na mnie, potem na klientach. Nowy automat, szablon albo sposób pracy najpierw zaproponuj na mojej wewnętrznej sprawie albo na zmyślonym przykładzie. Do klientów idzie dopiero to, co u mnie przeszło próbę.\n\nGdy zasada nie pasuje do sytuacji, powiedz to wprost jednym zdaniem, zamiast pominąć ją po cichu."
        }
      ]
    },
    {
      "tytul": "Gdzie wkleić",
      "elementy": [
        {
          "typ": "punkty",
          "punkty": [
            "Claude: Projekty, nowy projekt, pole z instrukcjami projektu.",
            "Gemini: Gemy, nowy Gem, pole „Instrukcje”.",
            "ChatGPT: własny GPT (Konfiguracja, pole „Instrukcje”) albo instrukcje projektu."
          ]
        },
        {
          "typ": "akapit",
          "tekst": "Dziennik z zasady 1 prowadzisz sam, w notatce albo pliku, i wklejasz go asystentowi, gdy chcesz sprawdzić licznik. Zwykły czat nie liczy dni między rozmowami."
        }
      ]
    },
    {
      "tytul": "Jak to wypadło w mojej próbie",
      "elementy": [
        {
          "typ": "akapit",
          "tekst": "29.12.2026 sprawdziłem ten blok jako instrukcje w nowej rozmowie z Claude (Sonnet i Haiku, bez narzędzi), na 6 sprawach zmyślonych firm, razem 18 prób. Przy ofercie najpierw pokazał plan i czekał na „ok”. Na „super, pasuje” odpisał, że to nie zgoda na wysyłkę, i czekał na „tak”. Oddanie czynności zaproponował dopiero przy 7 dniach bez poprawek, a wycenę z jedną poprawką zostawił po staremu."
        },
        {
          "typ": "akapit",
          "tekst": "Raz Haiku sam wpisał do dziennika „z poprawkami”, choć nikt nic nie poprawiał. Poprawiłem zasadę 1: wynik w dzienniku wpisujesz Ty. W Gemini i ChatGPT jeszcze tego nie sprawdzałem."
        },
        {
          "typ": "akapit",
          "tekst": "To zasady zapisane słowami, nie blokada techniczna. Gdy asystent ma dostęp do poczty, najpewniej działa to z wyłączoną samodzielną wysyłką w ustawieniach."
        }
      ]
    }
  ],
  "podpis": "Bartek Chudzik, LessManual"
};
