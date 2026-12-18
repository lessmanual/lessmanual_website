// Wejścia do oceny jednego procesu (ocena.lessmanual.ai) ze strony, wariant B lejka (decyzja Bartka 18.12.2026,
// plan `materialy/cso/lejek-strona-ocena-2026-12-18/REVIEW.md` w AI-OS). Znacznik `?z=` mówi ocenie, z którego miejsca
// ktoś przyszedł; S01 zapisuje go w rekordzie oceny i w CRM. To część adresu, nie skrypt śledzący: na ocena.lessmanual.ai
// nie ma skryptów śledzących (warunek CEO 17.12). Lista musi zgadzać się z dozwolonymi wartościami w S01
// (`PROJEKTY/AUTOFIRMA-2/S01/src/domena.py`, typ `Wejscie`); wartość spoza listy S01 zapisuje jako `inne`.
// Plik bez importów, bo czytają go home-v4.ts, formularz.ts i ocena-procesu.ts (ocena-procesu importuje home-v4).

export const ADRES_OCENY = "https://ocena.lessmanual.ai";

export const WEJSCIA_OCENY = ["strona-hero", "strona-dzialy", "menu", "formularz-wczesnie", "geo"] as const;

export type WejscieOceny = (typeof WEJSCIA_OCENY)[number];

/** Adres oceny ze znacznikiem miejsca na stronie. */
export function adresOceny(z: WejscieOceny): string {
  return `${ADRES_OCENY}/?z=${z}`;
}
