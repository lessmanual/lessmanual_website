// Wspólny kształt treści strony narzędzia z blokami do skopiowania (wzór: /narzedzia/prompty).
// Treść każdej strony pochodzi 1:1 z pliku STRONA.md narzędzia w AI-OS (materialy/cmo/marka/system-v5/magnesy/<slug>/).

export type BlokDoSkopiowania = {
  readonly numer: number;
  readonly id: string;
  /** Nagłówek nad blokiem (h2). Przycisk Kopiuj kopiuje tylko `tresc`, bez numeru i tytułu. */
  readonly tytul: string;
  readonly tresc: string;
};

/** Sekcja tekstu przed albo po blokach: nagłówek h2 i w tej kolejności lista numerowana, punkty, akapity. */
export type SekcjaTekstu = {
  readonly tytul: string;
  readonly numerowana?: readonly string[];
  readonly punkty?: readonly string[];
  readonly akapity?: readonly string[];
};

export type NarzedzieZBlokami = {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  readonly lead: string;
  readonly przed: readonly SekcjaTekstu[];
  readonly lista: readonly BlokDoSkopiowania[];
  readonly po: readonly SekcjaTekstu[];
  /** Ostatnia linia strony (podpis autora albo dopisek). */
  readonly podpis: string;
};

/** Znacznik szkieletu: strona z nim nie może trafić na produkcję (bezpiecznik w narzedzia.test.ts). */
export const ZNACZNIK_SZKIELETU = "[SZKIELET: treść z STRONA.md]";
