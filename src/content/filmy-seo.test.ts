import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DZIALY, HOME_V4 } from "./home-v4";
import { czasIso, DANE_FILMOW, zwykleSpacje, filmyNaStronie, filmySeo, videoObjectSchema, wideoDoSitemapy, zdanieOKlientach } from "./filmy-seo";
import { SITE_URL } from "./site";
import { SYSTEM_PAGES } from "./systemy";
import { DATA_STARTU_STRONY } from "@/lib/strony-indeksowane";

const PUBLIC = join(process.cwd(), "public");

// Tekst z pliku WebVTT bez nagłówka, numerów i znaczników czasu: to samo, co ma w danych `transkrypcja`.
function tekstZVtt(sciezka: string): string {
  return readFileSync(join(PUBLIC, sciezka), "utf8")
    .split("\n")
    .map((linia) => linia.trim())
    .filter((linia) => linia !== "" && linia !== "WEBVTT" && !/^\d+$/.test(linia) && !linia.includes("-->"))
    .join(" ");
}

function ffprobeDostepny(): boolean {
  try {
    execFileSync("ffprobe", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function czasPliku(sciezka: string): number {
  const wynik = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(PUBLIC, sciezka)]);
  return Number.parseFloat(wynik.toString());
}

const FILMY = filmySeo();

describe("filmy do VideoObject", () => {
  it("hero, pięć systemów i współpraca mają wpis, bo każdy ma film v2", () => {
    expect(FILMY.map((f) => f.id)).toEqual(["hero", ...DZIALY, "wspolpraca"]);
  });

  it("każdy film ma komplet pól wymaganych przez Google i pola dla modeli AI", () => {
    for (const film of FILMY) {
      const s = videoObjectSchema(film);
      expect(s["@type"], film.id).toBe("VideoObject");
      expect(s.name, film.id).not.toBe("");
      expect(s.description.length, film.id).toBeGreaterThan(40);
      expect(s.uploadDate, film.id).toBe(`${DATA_STARTU_STRONY}T09:00:00+01:00`);
      expect(s.inLanguage).toBe("pl");
      expect(s.thumbnailUrl, film.id).toMatch(new RegExp(`^${SITE_URL}/wideo/.+-169(-plakat)?\\.(jpg|webp)$`));
      expect(s.contentUrl, film.id).toMatch(new RegExp(`^${SITE_URL}/wideo/.+-v2(-\\d+)?-169\\.mp4$`));
      expect(s.duration, film.id).toMatch(/^PT(\d+M)?(\d+S)?$/);
      expect(s.transcript.length, film.id).toBeGreaterThan(200);
      expect(s.publisher["@id"]).toBe(`${SITE_URL}/#organization`);
    }
  });

  it("opisy są bez cen i bez upychania fraz: 1-2 zdania o filmie i zdanie, że system działa u klientów", () => {
    for (const film of FILMY) {
      expect(film.opis, film.id).not.toMatch(/\d\s?(zł|PLN|EUR|€)/);
      expect(film.opis.split(/(?<=[.!?])\s/).length, film.id).toBeLessThanOrEqual(3);
      expect(film.opis.endsWith(zdanieOKlientach(film.id)), film.id).toBe(true);
      // Recepcja i zamówienia są zbudowane, ale nie twierdzimy, że działają u klientów; pozostałe opisy to mówią.
      expect(film.opis.includes("działa u klientów"), film.id).toBe(!["telefony", "zamowienia", "wspolpraca"].includes(film.id));
    }
  });

  // To samo, co widzi człowiek po rozwinięciu „Co mówi lektor”: JSON-LD nie może mówić czegoś innego niż napisy.
  it("transkrypcja jest niepusta i równa tekstowi z pliku WebVTT filmu", () => {
    for (const film of FILMY) {
      expect(film.sciezkaNapisow, film.id).not.toBeNull();
      if (film.sciezkaNapisow === null) continue;
      expect(film.transkrypcja, film.id).not.toBe("");
      expect(film.transkrypcja, film.id).toBe(tekstZVtt(film.sciezkaNapisow));
    }
  });

  it("każdy wpis danych ma film w home-v4.ts, bo dane bez filmu byłyby martwe", () => {
    expect(Object.keys(DANE_FILMOW).sort()).toEqual(FILMY.map((f) => f.id).sort());
  });

  it.skipIf(!ffprobeDostepny())("czas trwania zgadza się z plikiem mp4 co do sekundy", () => {
    for (const film of FILMY) {
      expect(Math.abs(czasPliku(film.sciezkaFilmu) - film.czasTrwaniaS), film.id).toBeLessThanOrEqual(0.5);
    }
  });
});

describe("film o współpracy", () => {
  const film = FILMY.find((f) => f.id === "wspolpraca");

  // Film pokazuje wzory dokumentów, nie działający system: opis nie może twierdzić „działa u klientów” (decyzja Bartka 10.12).
  it("ma nazwę widoczną na stronie, opis o wzorach dokumentów i transkrypcję lektora", () => {
    expect(film).toBeDefined();
    if (film === undefined) return;
    const s = videoObjectSchema(film);
    expect(s.name).toBe("Jak wygląda współpraca");
    expect(s.description).toContain("wzory dokumentów");
    expect(s.description).not.toMatch(/działa u klientów/);
    expect(s.transcript).toMatch(/^Oddajesz komuś proces w firmie/);
    expect(s.duration).toBe("PT57S");
    expect(s.thumbnailUrl).toBe(`${SITE_URL}/wideo/wspolpraca/wspolpraca-v2-169-plakat.webp`);
    expect(HOME_V4.wspolpraca.film.podpis).toContain("57 s");
  });
});

describe("czasIso", () => {
  it("zapisuje sekundy i minuty w ISO 8601", () => {
    expect(czasIso(39)).toBe("PT39S");
    expect(czasIso(60)).toBe("PT1M");
    expect(czasIso(95)).toBe("PT1M35S");
  });
});

describe("wpis wideo w sitemap", () => {
  // QA 09.12: nad filmem hero stoi „Obejrzyj: kim jesteśmy i jak zaczynamy, 40 s”, a schema mówiła co innego; nazwa ma być tą, którą widzi człowiek.
  it("film hero ma w VideoObject i w sitemapie nazwę widoczną pod filmem (bez czasu trwania)", () => {
    const hero = FILMY.find((f) => f.id === "hero");
    expect(hero).toBeDefined();
    if (hero === undefined) return;
    expect(videoObjectSchema(hero).name).toBe("Kim jesteśmy i jak zaczynamy");
    expect(wideoDoSitemapy(hero).title).toBe("Kim jesteśmy i jak zaczynamy");
  });

  it("data publikacji w sitemapie ma godzinę i strefę czasową, jak uploadDate w VideoObject", () => {
    for (const film of FILMY) {
      expect(wideoDoSitemapy(film).publication_date, film.id).toBe(videoObjectSchema(film).uploadDate);
    }
  });

  // Dane strukturalne i mapa witryny nie mogą nieść twardych spacji z funkcji typograficznej strony.
  it("zwykleSpacje zamienia twarde spacje (U+00A0, U+202F) na zwykłe i nic poza nimi", () => {
    expect(zwykleSpacje("Umów rozmowę o\u00A0systemie, 3\u202Fgodziny")).toBe("Umów rozmowę o systemie, 3 godziny");
  });

  it("VideoObject i wpis wideo w sitemapie nie mają twardych spacji w nazwie ani opisie, także gdy film je dostał z tekstów", () => {
    for (const film of filmySeo()) {
      const zTwardymi = { ...film, nazwa: `${film.nazwa} o\u00A0twardej`, opis: `${film.opis} i\u00A0jeszcze` };
      const schema = videoObjectSchema(zTwardymi);
      const wpis = wideoDoSitemapy(zTwardymi);
      for (const tekst of [schema.name, schema.description, schema.transcript, wpis.title, wpis.description]) {
        expect(tekst, film.id).not.toMatch(/[\u00A0\u202F]/);
      }
      expect(schema.name, film.id).toBe(`${zwykleSpacje(film.nazwa)} o twardej`);
    }
  });

  // Przesunięcie startu strony ma zmieniać jedną stałą, więc żaden film (także o współpracy) nie może mieć własnej daty.
  it("wszystkie filmy mają datę publikacji z dnia startu strony (DATA_STARTU_STRONY)", () => {
    for (const film of FILMY) {
      expect(wideoDoSitemapy(film).publication_date, film.id).toBe(`${DATA_STARTU_STRONY}T09:00:00+01:00`);
    }
  });

  // Google łączy film ze stroną tylko wtedy, gdy ma na niej VideoObject i wpis w sitemapie; podstrona systemu miała film bez obu.
  it("każda podstrona systemu z filmem ma wpis wideo swojego filmu w sitemapie", () => {
    const zFilmem = SYSTEM_PAGES.filter((strona) => strona.dzial !== null);
    expect(zFilmem.length).toBeGreaterThan(0);
    for (const strona of zFilmem) {
      const filmy = filmyNaStronie(strona.path);
      expect(filmy.map((f) => f.id), strona.path).toEqual([strona.dzial]);
      const [film] = filmy;
      expect(videoObjectSchema(film).contentUrl, strona.path).toBe(`${SITE_URL}${strona.karta?.film.src}`);
      expect(wideoDoSitemapy(film).content_loc, strona.path).toBe(videoObjectSchema(film).contentUrl);
    }
  });

  it("strona główna ma w sitemapie wszystkie filmy, a strona bez filmu żadnego", () => {
    expect(filmyNaStronie("")).toHaveLength(FILMY.length);
    expect(filmyNaStronie("/faq")).toEqual([]);
    expect(filmyNaStronie("/systemy")).toEqual([]);
  });

  it("ma wymagane przez Google title, description, thumbnail_loc i content_loc oraz czas w sekundach", () => {
    for (const film of FILMY) {
      const w = wideoDoSitemapy(film);
      expect(w.title).not.toBe("");
      expect(w.description).not.toBe("");
      expect(w.thumbnail_loc).toMatch(/^https:\/\//);
      expect(w.content_loc).toMatch(/\.mp4$/);
      expect(w.duration).toBe(film.czasTrwaniaS);
    }
  });
});
