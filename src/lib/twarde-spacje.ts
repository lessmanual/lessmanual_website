// Polska typografia: jednoliterowe spójniki i przyimki (i, u, o, w, z, a) nie mogą zostać na końcu linii
// („Umów rozmowę o / systemie”). Zamieniamy spację po nich na twardą (U+00A0), więc przeglądarka łamie linię
// przed takim słowem, a nie po nim. Uwaga Bartka 09.12 po audycie zrzutów.
const NBSP = "\u00A0";

// Jednoliterowe słowo to samo słowo: poprzedza je początek tekstu, spacja (także twarda) albo otwarcie cudzysłowu
// lub nawiasu, a nie litera, cyfra czy myślnik („A1-A4”, „5 a 6” zostają bez zmian, bo wymagają spacji po literze).
const JEDNOLITEROWE = /(?<=^|[\s„"(])([iuowzaIUOWZA]) +(?=\S)/g;

// „od grudnia 2025” nie może zostawić samego roku w osobnej linii (karta liczby 9 we Współpracy, uwaga Bartka 09.12).
// Miesiąc w dopełniaczu lub mianowniku, po nim rok czterocyfrowy.
const MIESIAC_ROK =
  /(?<=^|[\s„"(])(stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia|styczeń|luty|marzec|kwiecień|maj|czerwiec|lipiec|sierpień|wrzesień|październik|listopad|grudzień) +(?=\d{4}(?!\d))/gi;

// Liczba z jednostką („3 godziny dziennie”, „5 tys. zł”) zostaje w jednej linii: sama liczba na końcu wiersza traci sens.
const LICZBA_JEDNOSTKA =
  /(?<=^|[\s„"(])(\d+(?:[,.]\d+)?) +(?=(?:zł|tys\.|mln|EUR|min|godz\.|godzin|godziny|godzinę|dni|dzień|proc\.)(?![\p{L}\d]))/gu;

// „dla których”, „w których”, „po których”: krótki przyimek przed „który” w dowolnej formie nie zostaje sam na końcu
// linii (nagłówek opinii „Co mówią firmy, dla / których…”, QA 10.12).
const PRZYIMEK_PRZED_KTORYM = /(?<=^|[\s„"(])(\p{L}{1,4}) +(?=któr\p{L}*)/gu;

export function twardeSpacje(tekst: string): string {
  return tekst
    .replace(JEDNOLITEROWE, `$1${NBSP}`)
    .replace(MIESIAC_ROK, `$1${NBSP}`)
    .replace(LICZBA_JEDNOSTKA, `$1${NBSP}`)
    .replace(PRZYIMEK_PRZED_KTORYM, `$1${NBSP}`);
}

// Pola, które nigdy nie są prozą: adresy, ścieżki plików i identyfikatory. Nie mają spacji, więc i tak by się nie
// zmieniły; lista zabezpiecza przed przyszłym polem z adresem zawierającym spację.
const POLA_BEZ_ZMIAN: ReadonlySet<string> = new Set(["href", "src", "id", "poster", "plakat", "napisy"]);

// Całe drzewo treści (obiekty, tablice, napisy) przechodzi przez twardeSpacje w jednym miejscu, przy eksporcie,
// więc komponenty i teksty w pliku treści zostają zwykłe. Przeciążenie zachowuje typ wejścia (literały `as const`),
// bo zmienia się tylko znak spacji, nie kształt danych.
export function utwardz<T>(wartosc: T): T;
export function utwardz(wartosc: unknown): unknown {
  if (typeof wartosc === "string") return twardeSpacje(wartosc);
  if (Array.isArray(wartosc)) return wartosc.map((element: unknown) => utwardz(element));
  if (wartosc !== null && typeof wartosc === "object") {
    return Object.fromEntries(
      Object.entries(wartosc).map(([klucz, element]) => [klucz, POLA_BEZ_ZMIAN.has(klucz) ? element : utwardz(element)]),
    );
  }
  return wartosc;
}

// Odwrotność utwardz: testy porównują treść z literałami wpisanymi ze zwykłymi spacjami, a to, że przeglądarka dostaje
// twardą spację, sprawdza twarde-spacje.test.ts. Dzięki temu test treści nie zależy od tego, gdzie stoi jednoliterowe słowo.
export function bezTwardychSpacji<T>(wartosc: T): T;
export function bezTwardychSpacji(wartosc: unknown): unknown {
  if (typeof wartosc === "string") return wartosc.replaceAll(NBSP, " ");
  if (Array.isArray(wartosc)) return wartosc.map((element: unknown) => bezTwardychSpacji(element));
  if (wartosc !== null && typeof wartosc === "object") {
    return Object.fromEntries(Object.entries(wartosc).map(([klucz, element]) => [klucz, bezTwardychSpacji(element)]));
  }
  return wartosc;
}
