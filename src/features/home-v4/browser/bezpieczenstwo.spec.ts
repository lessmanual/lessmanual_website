import { expect, test } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Sekcja po uwagach 01.12: zamiast trzech akapitów i wierszy mówiących to samo są kafle z ikoną (tytuł i jedno
// zdanie) i jedna linijka o chmurze. Zdanie o modelach AI w UE przeszło do FAQ, pod tą samą flagą.
const SEKCJA = '[data-qa="bezpieczenstwo"]';

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`bezpieczeństwo ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("sekcja ma H2, kafle z tytułem i zdaniem (trzy, a z flagą alarmów cztery) i linijkę o chmurze", async ({ page }) => {
      await page.goto("/");
      const b = HOME_V4.bezpieczenstwo;
      await expect(page.locator("section#bezpieczenstwo")).toHaveAttribute("data-qa", "bezpieczenstwo");
      await expect(page.locator(`${SEKCJA} h2`)).toHaveText(b.h2);
      const kafle = page.locator(`${SEKCJA} [data-qa="kafel-bezpieczenstwa"]`);
      await expect(kafle).toHaveCount(b.kafle.length);
      for (const [i, k] of b.kafle.entries()) {
        await expect(kafle.nth(i).locator("h3")).toHaveText(k.tytul);
        await expect(kafle.nth(i)).toContainText(k.tekst);
      }
      await expect(page.locator(`${SEKCJA} [data-qa="bezpieczenstwo-chmura"]`)).toHaveText(b.chmura);
      // Bez akapitów obok kafli: jedyny akapit poza kaflami to linijka o chmurze.
      await expect(page.locator(`${SEKCJA} > div > p`)).toHaveCount(1);
    });

    test("treść dawnych akapitów nie zniknęła: modele AI w UE są w FAQ, gdy flaga włączona", async ({ page }) => {
      await page.goto("/");
      const pytanie = HOME_V4.faq.pytania.find((p) => p.id === "modele-ai");
      if (pytanie) {
        await expect(page.locator("details#pytanie-modele-ai")).toContainText(pytanie.q);
        await expect(page.locator("details#pytanie-modele-ai p")).toHaveText(pytanie.a);
      } else {
        await expect(page.locator("details#pytanie-modele-ai")).toHaveCount(0);
      }
      await expect(page.locator(SEKCJA)).toContainText("Frankfurcie");
      await expect(page.locator(SEKCJA)).toContainText("kopie zapasowe");
      await expect(page.locator(SEKCJA)).toContainText("widzi tylko to, czego potrzebuje");
    });

    test("stoi zaraz po Współpracy, bez obrazów i logo, strona nie przewija się w bok", async ({ page }) => {
      await page.goto("/");
      const nastepna = await page.locator("#wspolpraca").evaluate((el) => el.nextElementSibling?.id ?? "");
      expect(nastepna).toBe("bezpieczenstwo");
      await expect(page.locator(`${SEKCJA} img`)).toHaveCount(0);
      await expect(page.locator(`${SEKCJA} svg[aria-label*="logo" i]`)).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test(telefon ? "kafle jeden pod drugim" : "kafle w jednym rzędzie, równej wysokości", async ({ page }) => {
      await page.goto("/");
      const r = await page.locator(`${SEKCJA} [data-qa="kafel-bezpieczenstwa"]`).evaluateAll((els) =>
        els.map((el) => {
          const b = el.getBoundingClientRect();
          return { x: b.x, y: b.y + window.scrollY, h: b.height };
        }),
      );
      for (let i = 1; i < r.length; i++) {
        if (telefon) {
          expect(r[i].x).toBeCloseTo(r[0].x, 0);
          expect(r[i].y).toBeGreaterThan(r[i - 1].y + r[i - 1].h - 1);
        } else {
          expect(Math.abs(r[i].y - r[0].y)).toBeLessThan(2);
          expect(Math.abs(r[i].h - r[0].h)).toBeLessThan(2);
          expect(r[i].x).toBeGreaterThan(r[i - 1].x);
        }
      }
    });

    if (telefon) {
      test("tekst ma co najmniej 16 px", async ({ page }) => {
        await page.goto("/");
        const rozmiary = await page
          .locator(`${SEKCJA} p, ${SEKCJA} h3`)
          .evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
        expect(Math.min(...rozmiary)).toBeGreaterThanOrEqual(16);
      });
    }
  });
}
