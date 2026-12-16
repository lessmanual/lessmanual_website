import { expect, test, type Page } from "@playwright/test";

// Bloker z fresh QA 08.12: na 1440 pierwszy klik w „Umów rozmowę” lądował w sekcji Współpraca, a formularz zostawał
// 3000 px niżej. Płynne przewijanie przelatywało przez sekcję przejścia, ta skracała się z ok. 2070 do 900 px
// i kompensacja przewinięcia przerywała ruch w połowie drogi. Te testy sprawdzają cel PO PIERWSZYM kliknięciu.
const ZGODA = JSON.stringify({ wersja: "2026-12-12", czas: "2026-12-08T00:00:00.000Z", analityczne: false, kalendarz: false });

async function zZgoda(page: Page) {
  // Decyzja o cookies z góry: baner zgody nie zasłania celu ani przycisków.
  await page.addInitScript((zgoda) => window.localStorage.setItem("cookie-consent", zgoda), ZGODA);
}

async function wWidoku(page: Page, id: string) {
  // Czekamy, aż przewijanie wygaśnie, i dopiero mierzymy: cel ma być na ekranie, nie 3000 px niżej.
  await expect
    .poll(
      async () =>
        page.evaluate((i) => {
          const r = document.getElementById(i)?.getBoundingClientRect();
          return r ? r.top >= -5 && r.top < window.innerHeight : false;
        }, id),
      { timeout: 6000, intervals: [250, 500, 1000] },
    )
    .toBe(true);
  // Po uspokojeniu nic nie ucieka (kompensacja skracania przejścia działa dopiero po zakończeniu ruchu).
  await page.waitForTimeout(700);
  const top = await page.evaluate((i) => document.getElementById(i)?.getBoundingClientRect().top ?? Number.NaN, id);
  expect(top).toBeGreaterThanOrEqual(-5);
  expect(top).toBeLessThan(await page.evaluate(() => window.innerHeight));
}

for (const vp of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  const telefon = vp.width === 390;
  test.describe(`kotwice pod przejściem ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon, isMobile: telefon });

    test("pierwszy klik w „Umów rozmowę” w hero kończy w formularzu", async ({ page }) => {
      await zZgoda(page);
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await page.locator('[data-qa="hero-umow"]').click();
      await wWidoku(page, "formularz");
    });

    test("pierwszy klik w „Pytania” w nagłówku kończy w sekcji pytań", async ({ page }) => {
      await zZgoda(page);
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      // Na telefonie nawigacja jest schowana w menu, więc tam klikamy ten sam odnośnik po jego otwarciu.
      if (telefon) await page.locator('[data-qa="menu"]').click();
      await page.locator('header nav a[href="/#pytania"]:visible').first().click();
      await wWidoku(page, "pytania");
    });

    test("z /o-nas klik w przycisk „Umów rozmowę” w nagłówku kończy w formularzu", async ({ page }) => {
      await zZgoda(page);
      await page.goto("/o-nas");
      const link = page.locator('header a[href="/#formularz"]:visible').first();
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(/#formularz$/);
      await wWidoku(page, "formularz");
    });

    test("wejście na /#pytania z innej strony kończy w sekcji pytań", async ({ page }) => {
      await zZgoda(page);
      await page.goto("/o-nas");
      await page.goto("/#pytania");
      await wWidoku(page, "pytania");
    });
  });
}
