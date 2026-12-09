import { expect, test } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

const SEKCJA = '[data-qa="przejscie"]';

// Decyzja Bartka 09.12: animacja 3D maszyny usunięta, zostaje samo zdanie przejścia jako zwykły tekst.
for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test.describe(`przejście ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("zdanie z tekstów jako zwykły tekst, bez animacji, wideo i przyklejenia, bez pustego ekranu", async ({ page }) => {
      await page.goto("/");
      const sekcja = page.locator(SEKCJA);
      await expect(sekcja).toContainText(HOME_V4.przejscie.zdanie);
      await expect(sekcja.locator("canvas, video, img")).toHaveCount(0);
      const pozycje = await sekcja.evaluate((el) =>
        [el, ...el.querySelectorAll("*")].map((n) => getComputedStyle(n).position),
      );
      expect(pozycje).not.toContain("sticky");
      const wysokosc = await sekcja.evaluate((el) => el.getBoundingClientRect().height);
      expect(wysokosc).toBeLessThan(vp.height / 2);
      const szer = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer[0]).toBeLessThanOrEqual(szer[1]);
    });

    test("żadne żądanie nie pobiera klatek ani filmu renderu", async ({ page }) => {
      const pobrane: string[] = [];
      page.on("request", (r) => {
        if (r.url().includes("render-v4")) pobrane.push(r.url());
      });
      await page.goto("/");
      await page.mouse.wheel(0, 1500);
      expect(pobrane).toEqual([]);
    });
  });
}
