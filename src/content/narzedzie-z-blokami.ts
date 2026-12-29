// Wspólny kształt treści strony narzędzia z kilkoma blokami do skopiowania (wzór: /narzedzia/prompty).
// Treść każdej strony pochodzi 1:1 z pliku STRONA.md narzędzia w AI-OS (materialy/cmo/marka/system-v5/magnesy/<slug>/).

export type BlokDoSkopiowania = {
  readonly numer: number;
  readonly id: string;
  readonly tytul: string;
  readonly tresc: string;
};

export type NarzedzieZBlokami = {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  readonly lead: string;
  /** Kroki nad blokami (np. gdzie wkleić). Pusta lista = brak sekcji kroków. */
  readonly kroki: readonly string[];
  readonly lista: readonly BlokDoSkopiowania[];
  readonly dopisek: string;
};

/** Znacznik szkieletu: strona z nim nie może trafić na produkcję (pilnuje test w narzedzia.test.ts). */
export const ZNACZNIK_SZKIELETU = "[SZKIELET: treść z STRONA.md]";
