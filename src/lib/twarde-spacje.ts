// Polska typografia: jednoliterowe spójniki i przyimki (i, u, o, w, z, a) nie mogą zostać na końcu linii
// („Umów rozmowę o / systemie”). Zamieniamy spację po nich na twardą (U+00A0), więc przeglądarka łamie linię
// przed takim słowem, a nie po nim. Uwaga Bartka 09.12 po audycie zrzutów.
const NBSP = "\u00A0";

// Jednoliterowe słowo to samo słowo: poprzedza je początek tekstu, spacja (także twarda) albo otwarcie cudzysłowu
// lub nawiasu, a nie litera, cyfra czy myślnik („A1-A4”, „5 a 6” zostają bez zmian, bo wymagają spacji po literze).
const JEDNOLITEROWE = /(?<=^|[\s„"(])([iuowzaIUOWZA]) +(?=\S)/g;

export function twardeSpacje(tekst: string): string {
  return tekst.replace(JEDNOLITEROWE, `$1${NBSP}`);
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
