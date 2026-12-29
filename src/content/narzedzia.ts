// Strona zbiorcza /narzedzia: jedna karta na każde publiczne narzędzie (magnesy/README.md w AI-OS, decyzja Bartka 19.12.2026).
// Nazwa sekcji: „Narzędzia”, nigdy „za darmo”. Tytuł i opis karty biorą się z treści samej strony narzędzia
// (h1 i metaDescription), więc karta nie rozjedzie się ze stroną. Nowe narzędzie: dopisz je do NARZEDZIA_LISTA.

import { BLENDER_ANIMACJA, SCIEZKA_BLENDER } from "./blender-animacja";
import { DYREKTOR_OPERACYJNY, SCIEZKA_ZARZAD } from "./dyrektor-operacyjny";
import { PROMPTY_PRO, SCIEZKA_PROMPTY } from "./prompty-pro";
import { ROLKI_BEZ_KAMERY, SCIEZKA_ROLKI_BEZ_KAMERY } from "./rolki-bez-kamery";
import { SCIEZKA_ZASADY_2027, ZASADY_2027 } from "./zasady-2027";

export const SCIEZKA_NARZEDZIA = "/narzedzia";

export type KartaNarzedzia = { readonly href: string; readonly tytul: string; readonly opis: string };

function karta(href: string, tresc: { h1: string; metaDescription: string }): KartaNarzedzia {
  return { href, tytul: tresc.h1, opis: tresc.metaDescription };
}

export const NARZEDZIA = {
  metaTitle: "Narzędzia: polecenia i prompty do ChatGPT i Claude | LessManual",
  metaDescription:
    "Polecenia, prompty i instrukcje do ChatGPT, Claude i Claude Code, które obiecałem pod rolkami i karuzelami. Każde kopiujesz jednym przyciskiem.",
  h1: "Narzędzia",
  lead: "Polecenia, prompty i instrukcje, które obiecałem pod rolkami i karuzelami. Każde otwierasz, kopiujesz jednym przyciskiem i wklejasz do swojego czatu.",
  otworz: "Otwórz",
  // Od najnowszego. /zarzad nie ma jeszcze przekierowania na /narzedzia/zarzad, więc karta wskazuje działający adres.
  lista: [
    karta(SCIEZKA_ZASADY_2027, ZASADY_2027),
    karta(SCIEZKA_ROLKI_BEZ_KAMERY, ROLKI_BEZ_KAMERY),
    karta(SCIEZKA_BLENDER, BLENDER_ANIMACJA),
    karta(SCIEZKA_PROMPTY, PROMPTY_PRO),
    karta(SCIEZKA_ZARZAD, DYREKTOR_OPERACYJNY),
  ] satisfies readonly KartaNarzedzia[],
} as const;
