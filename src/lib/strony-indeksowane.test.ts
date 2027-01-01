import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { STRONY_INDEKSOWANE } from "./strony-indeksowane";

const APP_DIR = path.join(process.cwd(), "src/app");
// Trasy z page.tsx, których nie ma w mapie: 404 i adresy dynamiczne (blog i systemy dodaje sitemap osobno).
// Plus strony z noindex: informacja art. 14 RODO dla adresatów maili B2B (decyzja Bartka 08.12) i darmowe narzędzia
// /zarzad, /narzedzia/blender, /narzedzia/prompty, /narzedzia/zasady-2027 i /narzedzia/rolki-bez-kamery dla osób z komentarza
// pod karuzelą (link idzie w wiadomości, nie z wyszukiwarki) oraz ich strona zbiorcza /narzedzia (noindex, dopóki narzędzia są ukryte).
const POZA_MAPA = new Set([
  "/blog/[slug]",
  "/systemy/[slug]",
  "/systemy/[slug]/[modul]",
  "/wdrozenia/[slug]",
  "/porownanie/[slug]",
  "/informacja-kontakt-b2b",
  "/zarzad",
  "/narzedzia/blender",
  "/narzedzia/prompty",
  "/narzedzia/zasady-2027",
  "/narzedzia/rolki-bez-kamery",
  "/narzedzia",
]);

function trasyZPlikow(dir: string, prefix = ""): string[] {
  return readdirSync(dir).flatMap((nazwa) => {
    const pelna = path.join(dir, nazwa);
    if (!statSync(pelna).isDirectory()) {
      return nazwa === "page.tsx" ? [prefix || "/"] : [];
    }
    if (nazwa === "api" || nazwa === "md") return [];
    return trasyZPlikow(pelna, `${prefix}/${nazwa}`);
  });
}

describe("mapa witryny", () => {
  it("zawiera każdą stronę z src/app (poza dynamicznymi), więc nowa strona nie wypadnie z mapy po cichu", () => {
    const wMapie = new Set(STRONY_INDEKSOWANE.map((s) => (s.path === "" ? "/" : s.path)));
    const brakujace = trasyZPlikow(APP_DIR).filter((t) => !wMapie.has(t) && !POZA_MAPA.has(t));
    expect(brakujace).toEqual([]);
  });

  // Mapa z przekierowaniem albo noindex marnuje budżet skanowania i wysyła botom sprzeczny sygnał.
  it("nie zawiera adresów, które przekierowują", async () => {
    const przekierowania = (await nextConfig.redirects?.()) ?? [];
    const zrodla = new Set(przekierowania.map((r) => r.source));
    for (const strona of STRONY_INDEKSOWANE) {
      expect(zrodla.has(strona.path || "/")).toBe(false);
    }
  });

  it("ma daty tylko w formacie RRRR-MM-DD i bez duplikatów adresów", () => {
    const adresy = STRONY_INDEKSOWANE.map((s) => s.path);
    expect(new Set(adresy).size).toBe(adresy.length);
    for (const s of STRONY_INDEKSOWANE) {
      if (s.lastModified !== null) expect(s.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("zawiera 35 nowych kanonicznych tras Fali 2 i nie zawiera 4 starych przekierowanych /systemy/*", () => {
    const wMapie = new Set(STRONY_INDEKSOWANE.map((s) => s.path));
    for (const stara of [
      "/systemy/odczyt-dokumentow",
      "/systemy/panel-firmy",
      "/systemy/okazje-sprzedazowe-i-przetargi",
      "/systemy/tresci-sklepu-pod-google",
    ]) {
      expect(wMapie.has(stara), stara).toBe(false);
    }
    expect(wMapie.size).toBe(46);
  });
});
