import { expect, test, type Page } from "@playwright/test";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// Usterki z przeglądu całej strony 30.12.2026: znikające menu na głównej, formularz przewinięty w połowę pytania i martwe
// przyciski w starych wpisach bloga.
async function otworz(page: Page, adres: string) {
  await page.addInitScript(
    ({ klucz, wersja }) => {
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ wersja, czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
      );
    },
    { klucz: KLUCZ_ZGODY_COOKIES, wersja: WERSJA_ZGODY_COOKIES },
  );
  await page.goto(adres);
}

test("na komputerze menu wraca przy przewijaniu w górę i chowa się przy czytaniu w dół", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await otworz(page, "/");
  await expect(page.locator('#plan-firmy[data-gotowe="true"]')).toBeAttached();
  const przycisk = page.locator('[data-qa="naglowek-umow"]');
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 3000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2500);
  await expect(przycisk).not.toBeInViewport();
  await page.mouse.wheel(0, -200);
  await expect(przycisk).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-qa="naglowek"]')).toHaveCSS("background-color", "rgb(14, 15, 19)");
  await page.mouse.wheel(0, 300);
  await expect(przycisk).not.toBeInViewport();
});

for (const adres of ["/#formularz", "/kontakt"]) {
  test(`na telefonie każde pytanie formularza zaczyna się od licznika: ${adres}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await otworz(page, adres);
    const karta = page.locator("#formularz-karta");
    const krok = page.locator('[data-qa="krok-formularza"]');
    await expect(krok).toBeVisible();
    for (let numer = 1; numer <= 4; numer += 1) {
      await expect(karta).toContainText(`Pytanie ${numer} z 7`);
      // Ostatnia pasująca odpowiedź bez pola tekstowego leży najniżej, więc strona jest wtedy najmocniej przewinięta.
      const odpowiedzi = krok.locator('label[data-qa="odpowiedz"]');
      await odpowiedzi.nth(Math.max(0, (await odpowiedzi.count()) - 2)).click();
      const dalej = krok.getByRole("button", { name: /Dalej/ });
      if (await dalej.isVisible()) await dalej.click();
      const licznik = page.getByText(`Pytanie ${numer + 1} z 7`);
      if (!(await licznik.waitFor({ timeout: 4000 }).then(() => true, () => false))) break;
      await expect(licznik).toBeInViewport({ ratio: 1 });
      await expect(krok.locator("h2, legend, h3").first()).toBeInViewport();
    }
  });
}

test("adresy z przycisków w starych wpisach bloga prowadzą do formularza", async ({ request }) => {
  for (const adres of ["/chatbot-ai", "/offer-generator", "/seo-content", "/ai-sdr", "/voice-agent"]) {
    const odpowiedz = await request.get(adres, { maxRedirects: 0 });
    expect(odpowiedz.status(), adres).toBe(301);
    expect(odpowiedz.headers().location, adres).toMatch(/\/kontakt$/);
  }
});
