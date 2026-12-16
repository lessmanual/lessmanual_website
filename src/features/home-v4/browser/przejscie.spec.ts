import { expect, test } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

const SEKCJA = '[data-qa="gdzie-ucieka"]';
const KAFEL = '[data-qa="hero-klawisz"]';

// Uwaga Bartka 09.12: trzecia sekcja po hero. Wyśrodkowane pytanie jako H2, dawne zdanie przejścia jako lead, pięć kafli
// działów (niskich, ikona obok nazwy, bez Bzyka i dymka). Wcześniej kafle stały w hero, a zdanie przejścia było osobną sekcją.
for (const vp of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`sekcja „Gdzie ucieka czas” ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("H2 i lead na środku, kafle pod nimi, bez Bzyka, dymka i obrazów", async ({ page }) => {
      await page.goto("/");
      const sekcja = page.locator(SEKCJA);
      await expect(sekcja.locator("h2")).toHaveText(HOME_V4.hero.pytanie);
      await expect(sekcja).toContainText(HOME_V4.przejscie.zdanie);
      await expect(sekcja.locator("canvas, video, img, svg.bzyk, [data-qa='hero-dymek']")).toHaveCount(0);
      const h2 = await sekcja.locator("h2").boundingBox();
      const lead = await sekcja.locator("p").first().boundingBox();
      if (!h2 || !lead) throw new Error("brak boundingBox");
      expect(Math.abs(h2.x + h2.width / 2 - vp.width / 2)).toBeLessThanOrEqual(2);
      expect(Math.abs(lead.x + lead.width / 2 - vp.width / 2)).toBeLessThanOrEqual(2);
      const pozycje = await sekcja.evaluate((el) => [el, ...el.querySelectorAll("*")].map((n) => getComputedStyle(n).position));
      expect(pozycje).not.toContain("sticky");
    });

    test(`${telefon ? "dwie kolumny i Logistyka na całą szerokość" : "pięć kafli w jednym rzędzie"}, niskie, nazwy bez rozbitych słów`, async ({
      page,
    }) => {
      await page.goto("/");
      const boxy = await page.locator(KAFEL).evaluateAll((els) =>
        els.map((el) => {
          const b = el.getBoundingClientRect();
          return { x: b.x, y: Math.round(b.y), width: b.width, height: b.height };
        }),
      );
      expect(boxy).toHaveLength(5);
      for (const b of boxy) expect(b.height).toBeLessThanOrEqual(telefon ? 90 : 110);
      if (telefon) {
        const kontener = await page.locator(`${SEKCJA} .lm-container`).evaluate((el) => {
          const c = getComputedStyle(el);
          return el.getBoundingClientRect().width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
        });
        expect(Math.abs(boxy[4].width - kontener)).toBeLessThanOrEqual(2);
        expect(boxy[0].y).toBe(boxy[1].y);
        expect(boxy[2].y).toBeGreaterThan(boxy[0].y);
      } else {
        expect(new Set(boxy.map((b) => b.y)).size).toBe(1);
      }
      const linie = await page.locator(`${KAFEL} span:last-child`).evaluateAll((els) =>
        els.map((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))),
      );
      for (const n of linie) expect(n).toBe(1);
    });

    test("wybór Marketingu zaznacza tylko jeden kafel i przewija do panelu systemu", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await expect(page.locator('[data-qa="hero-pokaz"]')).toHaveCount(0);
      await page.locator(`${KAFEL}[data-dzial="marketing"]`).click();
      await expect(page.locator(`${KAFEL}[aria-pressed="true"]`)).toHaveCount(1);
      const panel = page.locator('[data-qa="panel-dzialu"]:visible');
      await expect(panel).toHaveAttribute("data-dzial", "marketing");
      // Płynne przewijanie: czekamy, aż rzut z panelem stanie przy górnej krawędzi (pod nagłówkiem).
      await expect
        .poll(() => page.locator("#dzialy-zakladki").evaluate((el) => Math.round(el.getBoundingClientRect().top)), {
          timeout: 8_000,
        })
        .toBeLessThan(140);
      await expect(panel.locator('[data-qa="panel-tytul"]')).toBeInViewport();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.locator(`${KAFEL}[data-dzial="marketing"]`).click();
      await expect(page.locator(`${KAFEL}[aria-pressed="true"]`)).toHaveCount(1);
    });

    test("kafle mają ikony działów, bez kółka do zaznaczania", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator(`${KAFEL} [data-qa="hero-klawisz-ikona"]`)).toHaveCount(5);
      for (const ikona of await page.locator(`${KAFEL} [data-qa="hero-klawisz-ikona"]`).all()) {
        await expect(ikona).toBeVisible();
      }
    });

    test("bez przewijania w bok", async ({ page }) => {
      await page.goto("/");
      const szer = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer[0]).toBeLessThanOrEqual(szer[1]);
    });
  });
}
