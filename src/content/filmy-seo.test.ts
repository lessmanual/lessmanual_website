import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DZIALY } from "./home-v4";
import { czasIso, DANE_FILMOW, filmySeo, videoObjectSchema, wideoDoSitemapy, ZDANIE_O_KLIENTACH } from "./filmy-seo";
import { SITE_URL } from "./site";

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
  it("hero i pięć systemów mają wpis, bo każdy ma film v2", () => {
    expect(FILMY.map((f) => f.id)).toEqual(["hero", ...DZIALY]);
  });

  it("każdy film ma komplet pól wymaganych przez Google i pola dla modeli AI", () => {
    for (const film of FILMY) {
      const s = videoObjectSchema(film);
      expect(s["@type"], film.id).toBe("VideoObject");
      expect(s.name, film.id).not.toBe("");
      expect(s.description.length, film.id).toBeGreaterThan(40);
      expect(s.uploadDate).toBe("2026-12-09");
      expect(s.inLanguage).toBe("pl");
      expect(s.thumbnailUrl, film.id).toMatch(new RegExp(`^${SITE_URL}/wideo/.+-169(-plakat)?\\.jpg$`));
      expect(s.contentUrl, film.id).toMatch(new RegExp(`^${SITE_URL}/wideo/.+-v2-169\\.mp4$`));
      expect(s.duration, film.id).toMatch(/^PT(\d+M)?(\d+S)?$/);
      expect(s.transcript.length, film.id).toBeGreaterThan(200);
      expect(s.publisher["@id"]).toBe(`${SITE_URL}/#organization`);
    }
  });

  it("opisy są bez cen i bez upychania fraz: 1-2 zdania o filmie i zdanie, że system działa u klientów", () => {
    for (const film of FILMY) {
      expect(film.opis, film.id).not.toMatch(/\d\s?(zł|PLN|EUR|€)/);
      expect(film.opis.split(/(?<=[.!?])\s/).length, film.id).toBeLessThanOrEqual(3);
      expect(film.opis.endsWith(ZDANIE_O_KLIENTACH), film.id).toBe(true);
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

describe("czasIso", () => {
  it("zapisuje sekundy i minuty w ISO 8601", () => {
    expect(czasIso(39)).toBe("PT39S");
    expect(czasIso(60)).toBe("PT1M");
    expect(czasIso(95)).toBe("PT1M35S");
  });
});

describe("wpis wideo w sitemap", () => {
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
