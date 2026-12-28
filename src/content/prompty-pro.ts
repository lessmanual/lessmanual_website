// Treść strony /narzedzia/prompty. Wygenerowane 1:1 z materialy/cmo/marka/system-v5/magnesy/prompty/PROMPTY-PRO.md
// w AI-OS. Nie edytuj treści promptów ręcznie: zmień źródłowy PROMPTY-PRO.md i zaktualizuj test SHA-256.

export const SCIEZKA_PROMPTY = "/narzedzia/prompty";

export type PromptPro = {
  readonly numer: number;
  readonly id: string;
  readonly tytul: string;
  readonly tresc: string;
};

export const PROMPTY_PRO = {
  metaTitle: "8 rozbudowanych promptów PRO do ChatGPT i Claude | LessManual",
  metaDescription:
    "Gotowe prompty do ChatGPT i Claude: krytyk pomysłu, wywiad przed planem, plan wstecz, ekstraktor decyzji, tabela decyzji, audyt oferty, dziury w procesie i redaktor anty-AI.",
  h1: "8 rozbudowanych promptów PRO do ChatGPT i Claude",
  lead: "Każdy prompt wklejasz w całości w zwykłym oknie ChatGPT albo Claude. Uzupełniasz tylko fragmenty w [nawiasach kwadratowych] i dostajesz konkret zamiast ogólników.",
  dopisek:
    "Prompty są darmowe. Działają w ChatGPT, Claude i każdym innym czacie AI bez specjalnej konfiguracji.",
  lista: [
    {
      numer: 1,
      id: "prompt-1",
      tytul: "Bezlitosny krytyk (Pre-mortem i test sceptycznego klienta)",
      tresc:
        "Przeczytaj mój pomysł poniżej jak sceptyczny właściciel firmy, który codziennie odrzuca oferty i nie ma czasu na nowinki. Zakaz przytakiwania i grzecznych pochwał.\n\nPomysł: [opisz w 3-5 zdaniach: dla kogo, co robi, za ile]\n\nOdpowiedz w dokładnie 4 krokach:\n1. Pre-mortem: załóż, że za 90 dni ten pomysł całkowicie padł. Podaj 5 najbardziej prawdopodobnych powodów porażki (rozbij na: brak pilnego bólu, za duże tarcie we wdrożeniu, problem z ceną albo kanałem dotarcia).\n2. 3 najtrudniejsze obiekcje, które usłyszę od klienta na rozmowie - napisane dosłownie jego językiem, nie marketingowym.\n3. Największe ukryte założenie, na którym opiera się ten pomysł i którego jeszcze nie sprawdziłem.\n4. Najtańszy test (maksymalnie 48 godzin i do 500 zł), który sprawdzi to założenie przed budowaniem czegokolwiek. Podaj też twardy warunek przerwania: po jakim wyniku zamykam temat bez żalu.",
    },
    {
      numer: 2,
      id: "prompt-2",
      tytul: "Partner przed odpowiedzią (Wywiad przed planem)",
      tresc:
        "Chcę ułożyć plan dla: [opisz krótko cel i sytuację].\n\nZASADA TWARDA: nie pisz jeszcze żadnego planu ani listy kroków. Pierwsza odpowiedź bez kontekstu zawsze wychodzi jak ogólnik z internetu.\n\nZamiast tego w pierwszej odpowiedzi zrób tylko trzy rzeczy:\n1. Wskaż 3 konkretne luki w moim opisie, bez których każda rada będzie strzelaniem w ciemno.\n2. Zadaj mi 3 najtrudniejsze pytania zamknięte z wariantami A, B, C (tak, żebym mógł odpowiedzieć w 20 sekund: „1B, 2A, 3C”).\n3. Wskaż 1 niewygodne ograniczenie (czas, budżet albo zależność od ludzi), które prawdopodobnie pomijam.\n\nDopiero gdy odpowiem, ułóż plan z: jednym mierzalnym celem, maksymalnie 3 etapami po kolei oraz krótką listą rzeczy, których świadomie NIE robimy na tym etapie.",
    },
    {
      numer: 3,
      id: "prompt-3",
      tytul: "Odwrotna inżynieria (Plan wstecz z wąskimi gardłami)",
      tresc:
        "Chcę osiągnąć konkretny cel: [cel] do dnia [data]. Mam na to realnie [liczba] godzin tygodniowo i budżet [kwota].\n\nNie układaj ogólnej roadmapy od dziś. Cofnij się od daty końcowej i rozpisz:\n1. Twardy dowód „zrobione”: po jakiej liczbie albo działającym efekcie poznam w dniu [data], że cel jest dowieziony (bez miękkich słów typu „zwiększenie świadomości”).\n2. Trzy bramki wstecz (30 dni przed, 14 dni przed, 7 dni przed): co musi być gotowe na ten dzień i jaki wynik oznacza, że zmieniamy podejście.\n3. Dwa wąskie gardła, na których ten projekt najczęściej stanie przez ludzi, zgody albo technikalia - i jak je obejść z wyprzedzeniem.\n4. Jedno zadanie na jutro rano (maksymalnie 45 minut), które rusza najtrudniejszą i najbardziej ryzykowną część projektu, a nie najłatwiejszą.",
    },
    {
      numer: 4,
      id: "prompt-4",
      tytul: "Fakty zamiast streszczenia (Ekstraktor decyzji)",
      tresc:
        "Poniżej wklejam [raport / umowę / długi mail / notatkę ze spotkania]. Zakaz streszczania akapit po akapicie.\n\nWyciągnij z tego tekstu wyłącznie rzeczy, które wpływają na decyzję, w 4 blokach:\n1. 5 twardych faktów, liczb albo zobowiązań z tekstu (przy każdym krótki cytat albo odniesienie, skąd to wynika).\n2. 3 pułapki, niejasne zapisy albo braki danych, o których autor nie mówi wprost, a które mogą mnie później kosztować czas albo pieniądze.\n3. Tabela dwukolumnowa: „Co jest pewne z tekstu” vs „Czego brakuje i o co muszę dopytać przed decyzją”.\n4. 3 konkretne ruchy do zrobienia dziś w kolejności od najważniejszego.\n\nTekst:\n[wklej treść]",
    },
    {
      numer: 5,
      id: "prompt-5",
      tytul: "Tabela decyzji (Macierz 5 kryteriów + warunek zmiany decyzji)",
      tresc:
        "Waham się między dwiema opcjami:\nOpcja A: [opis]\nOpcja B: [opis]\nMój główny cel na najbliższe 90 dni: [cel].\n\nZakaz odpowiedzi „to zależy”. Porównaj obie opcje w tabeli według 5 kryteriów (ocena 1-5 + jedno konkretne zdanie uzasadnienia przy każdej komórce):\n1. Całkowity koszt (pieniądze + moje godziny w pierwszym kwartale).\n2. Czas do pierwszego twardego sygnału z rynku (sprzedaż, odpowiedź, wynik).\n3. Ryzyko nieodwracalnej straty, jeśli założenie okaże się błędne.\n4. Czy to będzie działać za 6 miesięcy bez zwiększania moich godzin.\n5. Koszt wycofania się po 30 dniach.\n\nPod tabelą:\n- Wybierz jedną opcję i uzasadnij wybór w maksymalnie 3 zdaniach.\n- Napisz w jednym zdaniu, jaki konkretny fakt musiałby zajść, żebyś zmienił werdykt na drugą opcję.",
    },
    {
      numer: 6,
      id: "prompt-6",
      tytul: "Test zabieganego klienta (Audyt oferty w 10 sekund)",
      tresc:
        "Przeczytaj poniższą ofertę jako zabiegany właściciel firmy (15-80 osób), który otwiera ją na telefonie o 21:00. Nie jesteś miły - szukasz powodu, żeby zamknąć plik i wrócić do swoich spraw.\n\nOferta:\n[wklej tekst oferty albo strony]\n\nZrób trzy rzeczy:\n1. Wypisz dokładnie 3 zdania z tej oferty, przy których tracisz zaufanie albo przestajesz czytać. Przy każdym nazwij powód w 3-5 słowach (np. ogólnik, lanie wody, brak dowodu, żargon).\n2. Oceń w skali TAK/NIE cztery pytania po pierwszych 5 sekundach lektury: czy wiadomo co kupuję, co dokładnie dostanę, od czego zależy cena i jak ograniczone jest moje ryzyko.\n3. Przepisz pierwsze 60 słów tej oferty prostym, konkretnym językiem, tak żeby w 10 sekund było widać wynik dla mojej firmy - bez przymiotników typu „innowacyjny”, „kompleksowy”, „najwyższej jakości”.",
    },
    {
      numer: 7,
      id: "prompt-7",
      tytul: "Dziury w procesie (Audyt przepisywania i opłacalności automatyzacji)",
      tresc:
        "Przeanalizuj ten proces z mojej firmy i wskaż, gdzie uciekają pieniądze na ręczną pracę, zanim kupię jakiekolwiek drogie narzędzie.\n\nProces: [opisz krok po kroku, co się dzieje od początku do końca]\nCzęstotliwość: [ile razy dziennie/tygodniowo]\nKto to robi i ile trwa jedno przejście: [rola, minuty]\n\nOdpowiedz w 4 krokach:\n1. Wskaż dokładnie 3 miejsca, gdzie człowiek ręcznie przepisuje dane z jednego miejsca do drugiego (np. mail -> arkusz -> CRM -> faktura) albo szuka informacji w kilku oknach.\n2. Policz przybliżoną liczbę godzin rocznie na bazie moich liczb (pokaż prosty rachunek).\n3. Podziel możliwe poprawki na 3 koszyki: (a) co po prostu usunąć z procesu za 0 zł, (b) co spiąć prostym automatem w 1-2 dni, (c) czego NIE automatyzować, bo proces jest za mało powtarzalny.\n4. Podaj 3 pytania kontrolne, na które muszę odpowiedzieć, zanim wydam złotówkę na wdrożenie.",
    },
    {
      numer: 8,
      id: "prompt-8",
      tytul: "Cięcie lania wody (Redaktor anty-AI)",
      tresc:
        "Przeredaguj poniższy tekst tak, żeby zniknął z niego styl generatora AI.\n\nTwarde zakazy:\n- zero konstrukcji „nie tylko X, ale także Y”,\n- zero pustych otwarć („w dzisiejszych czasach”, „warto zauważyć”, „co ciekawe”),\n- zero słów-wypełniaczy („kluczowy”, „istotny”, „kompleksowy”, „wszechstronny”, „wyjątkowy”),\n- zero doklejonych podsumowań i długich myślników.\n\nZrób trzy rzeczy:\n1. Wypunktuj w 3 krótkich liniach, które fragmenty oryginału są watą bez żadnej informacji.\n2. Oddaj wersję krótszą o 40-50%, napisaną prostym, rzeczowym językiem (jak wiadomość do kumpla z branży), z zachowaniem 100% liczb, faktów i obietnic.\n3. Na samym końcu wskaż 1 konkretny szczegół albo dowód, którego brakuje w tym tekście, żeby odbiorca naprawdę zareagował.\n\nTekst do skrócenia:\n[wklej tekst]",
    },
  ] satisfies readonly PromptPro[],
} as const;
