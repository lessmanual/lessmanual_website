import { expect, test } from "@playwright/test";
import { bzykPoWyborze, HOME_V4 } from "../../../content/home-v4";

const KLAWISZ = '[data-qa="hero-klawisz"]';

for (const vp of [
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`hero ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("klawisze: 390 piąty na całą szerokość, 1440 jeden rząd", async ({ page }) => {
      await page.goto("/");
      const boxy = await page.locator(KLAWISZ).evaluateAll((els) =>
        els.map((el) => {
          const b = el.getBoundingClientRect();
          return { x: b.x, y: b.y, width: b.width };
        }),
      );
      expect(boxy).toHaveLength(5);
      if (telefon) {
        const kontener = await page.locator("h1").evaluate((el) => el.getBoundingClientRect().width);
        expect(Math.abs(boxy[4].width - kontener)).toBeLessThanOrEqual(2);
        expect(boxy[0].y).toBe(boxy[1].y);
        expect(boxy[2].y).toBeGreaterThan(boxy[0].y);
      } else {
        expect(new Set(boxy.map((b) => Math.round(b.y))).size).toBe(1);
      }
    });

    // Uwaga Bartka 09.12: na 1024 kafle były za wąskie (nazwy w trzech liniach), a film wisiał nad pustą prawą kolumną.
    // Od 1024 górny rząd to tekst i film obok siebie, a klawisze stoją pod nimi na całą szerokość kontenera.
    test(`${telefon ? "telefon: film po klawiszach, przed przyciskiem" : "komputer: film obok tekstu, klawisze pod nim"}, nazwy tematów w najwyżej 2 liniach`, async ({
      page,
    }) => {
      await page.goto("/");
      const box = async (sel: string) => {
        const b = await page.locator(sel).first().boundingBox();
        if (!b) throw new Error(`brak boundingBox: ${sel}`);
        return b;
      };
      const h1 = await box("h1");
      const film = await box('[data-qa="hero-film-ekran"]');
      const pierwszy = await box(KLAWISZ);
      const cta = await box('[data-qa="hero-umow"]');
      if (telefon) {
        expect(film.y).toBeGreaterThan(pierwszy.y);
        expect(film.y + film.height).toBeLessThanOrEqual(cta.y);
      } else {
        const tekst = await box("h1 >> xpath=..");
        expect(film.x).toBeGreaterThan(h1.x + h1.width - 1);
        // Film jest wyraźnie większy niż dawna kolumna 300-520 px, a jego środek leży na wysokości tekstu.
        expect(film.width).toBeGreaterThan(400);
        expect(film.y + film.height / 2).toBeGreaterThan(tekst.y);
        expect(film.y + film.height / 2).toBeLessThan(tekst.y + tekst.height);
        // Klawisze stoją pod filmem i pod tekstem, przycisk pod klawiszami.
        expect(pierwszy.y).toBeGreaterThanOrEqual(film.y + film.height - 1);
        expect(pierwszy.y).toBeGreaterThanOrEqual(tekst.y + tekst.height - 1);
        expect(cta.y).toBeGreaterThan(pierwszy.y + pierwszy.height - 1);
      }
      const linie = await page.locator(`${KLAWISZ} span:last-child`).evaluateAll((els) =>
        els.map((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))),
      );
      expect(linie).toHaveLength(5);
      for (const n of linie) expect(n).toBeLessThanOrEqual(2);
    });

    test("wybór Marketingu zaznacza tylko jeden klawisz i zmienia dymek", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await page.locator(`${KLAWISZ}[data-dzial="marketing"]`).click();
      await expect(page.locator(`${KLAWISZ}[aria-pressed="true"]`)).toHaveCount(1);
      await expect(page.locator('[data-qa="hero-dymek"]')).toHaveText(bzykPoWyborze("Marketing"));
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.locator(`${KLAWISZ}[data-dzial="marketing"]`).click();
      await expect(page.locator(`${KLAWISZ}[aria-pressed="true"]`)).toHaveCount(1);
    });

    // Uwaga Bartka 30.11: wcześniej klawisz tylko zaznaczał, a do kart prowadził drugi klik „Pokaż”.
    // Uwaga Bartka 01.12: klik w dział w hero otwiera ten sam panel działu co klik w pokój (zamiast karuzeli kart).
    test("jeden klik w klawisz od razu przewija do panelu wybranego działu, bez przycisku Pokaż", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await expect(page.locator('[data-qa="hero-pokaz"]')).toHaveCount(0);
      await page.locator(`${KLAWISZ}[data-dzial="zamowienia"]`).click();
      const panel = page.locator('[data-qa="panel-dzialu"]:visible');
      await expect(panel).toHaveAttribute("data-dzial", "zamowienia");
      await expect(panel.locator('[data-qa="panel-tytul"]')).toHaveText("Zamówienia i obsługa klienta");
      // Płynne przewijanie: czekamy, aż rzut z panelem stanie przy górnej krawędzi (pod nagłówkiem).
      await expect
        .poll(() => page.locator("#dzialy-zakladki").evaluate((el) => Math.round(el.getBoundingClientRect().top)), {
          timeout: 8_000,
        })
        .toBeLessThan(140);
      await expect(panel.locator('[data-qa="panel-tytul"]')).toBeInViewport();
    });

    test("Bzyk w hero ma co najmniej 56 px i dymek z pytaniem", async ({ page }) => {
      await page.goto("/");
      const szerokosc = await page.locator('[data-qa="hero-dymek"]').evaluate((el) => {
        const bzyk = el.closest("div")?.parentElement?.querySelector("svg.bzyk");
        return bzyk ? bzyk.getBoundingClientRect().width : 0;
      });
      expect(szerokosc).toBeGreaterThanOrEqual(telefon ? 56 : 80);
    });

    // Uwaga Bartka 01.12: pytanie Bzyka i cytat były w wąskim szeryfie, reszta w Interze. Teraz jeden krój;
    // szeryf zostaje tylko jako kursywa akcentu w H1, jak w szkicu S4.
    test("jeden krój: pytanie Bzyka i cytat w Interze, bez kursywy; szeryf tylko w akcencie H1", async ({ page }) => {
      await page.goto("/");
      for (const sel of ["#hero-pytanie", '[data-qa="hero-cytat"] p']) {
        const s = await page.locator(sel).evaluate((el) => {
          const c = getComputedStyle(el);
          return { rodzina: c.fontFamily, styl: c.fontStyle };
        });
        expect(s.rodzina).not.toMatch(/instrument/i);
        expect(s.styl).toBe("normal");
      }
      const akcent = page.locator("h1 em");
      await expect(akcent).toHaveText(HOME_V4.hero.h1Akcent);
      expect(await akcent.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/instrument/i);
      // Akcent jest w kolorze miedzi (#96521D), nie w kolorze tekstu.
      expect(await akcent.evaluate((el) => getComputedStyle(el).color)).toBe("rgb(150, 82, 29)");
    });

    test("klawisze mają ikony działów, bez kółka do zaznaczania", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator(`${KLAWISZ} [data-qa="hero-klawisz-ikona"]`)).toHaveCount(5);
      for (const ikona of await page.locator(`${KLAWISZ} [data-qa="hero-klawisz-ikona"]`).all()) {
        await expect(ikona).toBeVisible();
      }
    });

    test("trzy duże liczby z paska, każda co najmniej 32 px", async ({ page }) => {
      await page.goto("/");
      const liczby = page.locator('[data-qa="hero-liczby"] li');
      await expect(liczby).toHaveCount(3);
      const rozmiary = await liczby.evaluateAll((els) =>
        els.map((el) => parseFloat(getComputedStyle(el.firstElementChild ?? el).fontSize)),
      );
      for (const r of rozmiary) expect(r).toBeGreaterThanOrEqual(32);
      for (const l of HOME_V4.hero.liczby) await expect(page.locator('[data-qa="hero-liczby"]')).toContainText(l.wartosc);
    });

    test(`film hero z lektorem ${telefon ? "pod klawiszami, kadr 9:16" : "w prawej kolumnie obok treści, kadr 16:9"}: plakat, play, start po kliknięciu`, async ({
      page,
    }) => {
      await page.goto("/");
      const film = page.locator('[data-qa="hero-film"]');
      await expect(film).toBeVisible();
      await expect(film).toHaveAttribute("data-film", "jest");
      await expect(film).toContainText(HOME_V4.hero.podpisFilmu);
      await expect(film.locator('[data-qa="hero-odtworz"]')).toHaveCount(1);
      const wideo = film.locator("video");
      await expect(wideo).toHaveAttribute("preload", "none");
      // Wypalone napisy: ścieżka WebVTT bez default, żeby przeglądarka nie rysowała drugich.
      const sciezka = wideo.locator("track");
      await expect(sciezka).toHaveAttribute("kind", "captions");
      expect(await sciezka.evaluate((el) => el.hasAttribute("default"))).toBe(false);
      // Telefon do 600 px dostaje plik 9:16, reszta 16:9.
      await expect(wideo).toHaveAttribute("src", telefon ? /hero-v2-916\.mp4$/ : /hero-v2-169\.mp4$/);
      const ekran = await film.locator('[data-qa="hero-film-ekran"]').boundingBox();
      const h1 = await page.locator("h1").boundingBox();
      const klawisze = await page.locator(KLAWISZ).last().boundingBox();
      if (!ekran || !h1 || !klawisze) throw new Error("brak boundingBox");
      if (telefon) {
        expect(ekran.y).toBeGreaterThan(klawisze.y + klawisze.height - 1);
        expect(ekran.height / ekran.width).toBeGreaterThan(1.6);
      } else {
        // Prawa kolumna: ramka zaczyna się na prawo od H1 i ma proporcje 16:9.
        expect(ekran.x).toBeGreaterThan(h1.x + h1.width - 1);
        expect(Math.abs(ekran.width / ekran.height - 16 / 9)).toBeLessThan(0.03);
        await expect(film).toBeInViewport();
      }
      await film.locator('[data-qa="hero-odtworz"]').click();
      await expect(film.locator('[data-qa="hero-odtworz"]')).toHaveCount(0);
      await expect(wideo).toHaveAttribute("controls", "");
    });

    // Uwaga Bartka 01.12: przyciski w treści były turkusowe, a w nagłówku miedziany. Jeden kolor z tokenu --cta.
    test("wszystkie główne przyciski na stronie mają to samo tło co przycisk w nagłówku (miedź)", async ({ page }) => {
      await page.goto("/");
      const tla = await page
        .locator(".lm-btn--primary:not([aria-disabled='true']):not([disabled])")
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
      expect(tla.length).toBeGreaterThanOrEqual(2);
      expect(new Set(tla)).toEqual(new Set(["rgb(184, 115, 51)"]));
      const naglowek = page.locator(telefon ? '[data-qa="naglowek-umow"]' : 'nav[aria-label="Główna nawigacja"] a.lm-btn');
      expect(await naglowek.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(184, 115, 51)");
    });

    test("bez przewijania w bok", async ({ page }) => {
      await page.goto("/");
      const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer).toBeLessThanOrEqual(okno);
    });
  });
}
