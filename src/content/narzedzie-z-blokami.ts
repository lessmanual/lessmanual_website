// Wspólny kształt treści strony narzędzia z blokami do skopiowania (wzór: /narzedzia/prompty).
// Treść każdej strony pochodzi 1:1 z pliku STRONA.md narzędzia w AI-OS (materialy/cmo/marka/system-v5/magnesy/<slug>/),
// generowana skryptem; kolejność elementów w sekcji jest taka jak w STRONA.md.

/** Element sekcji w kolejności z STRONA.md. W tekście `kod` i adresy https:// renderują się jako kod i link. */
export type ElementTresci =
  | { readonly typ: "akapit"; readonly tekst: string }
  | { readonly typ: "numerowana"; readonly punkty: readonly string[] }
  | { readonly typ: "punkty"; readonly punkty: readonly string[] }
  /** Blok z przyciskiem Kopiuj: kopiuje dokładnie `tresc`, bez numeru i tytułu sekcji. */
  | { readonly typ: "blok"; readonly id: string; readonly tresc: string };

export type SekcjaTresci = { readonly tytul: string; readonly elementy: readonly ElementTresci[] };

export type NarzedzieZBlokami = {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly h1: string;
  readonly lead: string;
  /** Elementy między leadem a pierwszą sekcją (bez nagłówka). */
  readonly wstep: readonly ElementTresci[];
  readonly sekcje: readonly SekcjaTresci[];
  /** Ostatnia linia strony (podpis autora). */
  readonly podpis: string;
};

/** Znacznik szkieletu: strona z nim nie może trafić na produkcję (bezpiecznik w narzedzia.test.ts). */
export const ZNACZNIK_SZKIELETU = "[SZKIELET: treść z STRONA.md]";

/** Wszystkie bloki do skopiowania na stronie, w kolejności (do testów sum SHA-256 względem POLECENIE.md). */
export function blokiStrony(tresc: NarzedzieZBlokami): string[] {
  return [...tresc.wstep, ...tresc.sekcje.flatMap((s) => s.elementy)].flatMap((e) =>
    e.typ === "blok" ? [e.tresc] : [],
  );
}
