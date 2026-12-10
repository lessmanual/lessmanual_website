import { expect, test, type Page } from "@playwright/test";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// Trzecia runda fresh QA z 10.12: drobne uwagi widoczne na telefonie i tablecie. Każda z nich była regresją po
// poprzedniej poprawce (cel dotyku 44 px przesunął okruszki, kadr 4:3 powiększył zdjęcie na tablecie), więc testy
// mierzą położenie i rozmiar, a nie samą obecność elementu.

async function zDecyzjaOCookies(page: Page) {
  await page.addInitScript(
    ({ klucz, wersja }) => {
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ wersja, czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
      );
    },
    { klucz: KLUCZ_ZGODY_COOKIES, wersja: WERSJA_ZGODY_COOKIES },
  );
}

test.describe("okruszki: tekst linku w jednej linii z bieżącą pozycją", () => {
  for (const sciezka of ["/faq", "/o-nas", "/systemy/odczyt-dokumentow"]) {
    test(sciezka, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(sciezka);
      const srodki = await page.evaluate(() => {
        const lista = document.querySelector("ol");
        const link = lista?.querySelector("a");
        const biezaca = lista?.querySelector('[aria-current="page"]');
        const srodek = (el: Element) => {
          const zakres = document.createRange();
          zakres.selectNodeContents(el);
          const r = zakres.getBoundingClientRect();
          return r.top + r.height / 2;
        };
        return link && biezaca ? { link: srodek(link), biezaca: srodek(biezaca) } : null;
      });
      expect(srodki).not.toBeNull();
      expect(Math.abs((srodki?.link ?? 0) - (srodki?.biezaca ?? 100))).toBeLessThanOrEqual(2);
    });
  }

  test("na /faq okruszek nazywa się jak link w nagłówku: Pytania", async ({ page }) => {
    await page.goto("/faq");
    await expect(page.locator('ol [aria-current="page"]')).toHaveText("Pytania");
  });
});

test("/o-nas na tablecie: zdjęcie nie zajmuje całego pierwszego ekranu", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/o-nas");
  const ramka = await page.locator("main figure").first().boundingBox();
  expect(ramka?.width ?? 9999).toBeLessThanOrEqual(420);
});

test("telefon: po „Zacznij od Mapy AI” zdanie o Mapie jest w kadrze bez przewijania", async ({ page }) => {
  await zDecyzjaOCookies(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const link = page.locator('[data-qa="link-mapa-ai"]');
  await link.scrollIntoViewIfNeeded();
  await link.click();
  const opis = page.locator('[data-qa="formularz-opis-mapy"]');
  await expect(opis).toBeInViewport({ ratio: 1 });
});

test.describe("cele dotyku 44 px na telefonie", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("„Wszystkie systemy” na podstronie systemu", async ({ page }) => {
    await page.goto("/systemy/odczyt-dokumentow");
    const link = page.locator("main").getByRole("link", { name: "Wszystkie systemy", exact: true });
    expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test("LinkedIn na /o-nas", async ({ page }) => {
    await page.goto("/o-nas");
    const link = page.locator("main").getByRole("link", { name: /na LinkedIn/ });
    expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test("zachęta do filmu w hero", async ({ page }) => {
    await page.goto("/");
    const zacheta = page.locator('[class*="zacheta"]').first();
    expect((await zacheta.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});
