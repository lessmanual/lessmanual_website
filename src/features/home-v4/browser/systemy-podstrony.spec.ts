import { expect, test, type Page } from "@playwright/test";
import { DZIALY, HOME_V4 } from "../../../content/home-v4";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// QA 10.12 (wady 2, 3, 13, 14, 20): indeks /systemy pokazuje wszystkie systemy ze strony głównej według działów,
// a podstrony wyglądają jak część głównej (film i obrazki z panelu, nagłówki 600, lista numerowana).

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

const BEZ_PODSTRONY = ["telefony", "zamowienia"];

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test.describe(`/systemy ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("zawiera każdy dział ze strony głównej, a Panel firmy osobno", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy");
      const sekcje = page.locator('[data-qa="systemy-dzial"]');
      await expect(sekcje).toHaveCount(DZIALY.length + 1);
      for (const id of DZIALY) {
        const sekcja = page.locator(`[data-qa="systemy-dzial"][data-dzial="${id}"]`);
        await expect(sekcja.getByRole("heading", { level: 2, name: HOME_V4.dzialy.lista[id].nazwa })).toBeVisible();
        await expect(sekcja.getByRole("heading", { level: 3, name: HOME_V4.dzialy.lista[id].karty[0].tytul })).toBeVisible();
      }
      await expect(page.locator('[data-qa="systemy-dzial"][data-dzial="panel-firmy"]')).toBeVisible();
    });

    test("Recepcja i Operacje nie mają opisu, tylko film otwierany na miejscu; reszta ma opis i link do panelu", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy");
      for (const id of DZIALY) {
        const sekcja = page.locator(`[data-qa="systemy-dzial"][data-dzial="${id}"]`);
        const film = sekcja.locator('[data-qa="panel-systemu"]');
        await expect(sekcja.locator('[data-qa="opis-systemu"]')).toHaveCount(BEZ_PODSTRONY.includes(id) ? 0 : 1);
        if (BEZ_PODSTRONY.includes(id)) {
          await expect(film).toHaveAttribute("aria-expanded", "false");
        } else {
          await expect(film).toHaveAttribute("href", `/#system-${id}`);
        }
      }
    });

    test("jedna plakietka nad działami z klientów, Recepcja ma własną „Dane przykładowe”", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy");
      const recepcja = page.locator('[data-qa="systemy-dzial"][data-dzial="telefony"] header');
      await expect(recepcja).toContainText("Dane przykładowe");
      await expect(recepcja).not.toContainText("Działa u klientów");
      const marketing = page.locator('[data-qa="systemy-dzial"][data-dzial="marketing"] header');
      await expect(marketing).not.toContainText(HOME_V4.dzialy.plakietkaPokazu);
      await expect(page.locator('[data-qa="plakietka-grupy"]')).toHaveText(HOME_V4.dzialy.plakietkaPokazu);
    });

    test("czas wypełnienia formularza jest podany raz", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy");
      const tekst = await page.locator("main").innerText();
      expect(tekst.match(/około 2 minut/g)?.length ?? 0).toBe(1);
    });
  });

  test.describe(`podstrona systemu ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("film i cztery obrazki z panelu działu, H1 jak tytuł panelu, nagłówki 700", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy/odczyt-dokumentow");
      const tytul = HOME_V4.dzialy.lista.logistyka.karty[0].tytul;
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(tytul);
      await expect(page.locator('[data-qa="film-ramka"]')).toBeVisible();
      await expect(page.locator('[data-qa="trzy-obrazki"] dt')).toHaveCount(4);
      for (const naglowek of [page.getByRole("heading", { level: 1 }), page.getByRole("heading", { level: 2 }).first()]) {
        expect(await naglowek.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("700");
      }
    });

    test("na 1440 prawa połowa nie jest pusta: film stoi obok tekstu", async ({ page }) => {
      test.skip(vp.width < 1024, "układ dwóch kolumn od 1024");
      await zDecyzjaOCookies(page);
      await page.goto("/systemy/odczyt-dokumentow");
      const film = await page.locator('[data-qa="film-ramka"]').first().boundingBox();
      const h1 = await page.getByRole("heading", { level: 1 }).boundingBox();
      if (!film || !h1) throw new Error("brak boundingBox");
      expect(film.x).toBeGreaterThan(h1.x + h1.width * 0.9);
      expect(film.x + film.width).toBeGreaterThan(vp.width * 0.8);
    });

    test("Jak działa to lista numerowana w rozmiarze akapitu, zdania od wielkiej litery, bez średników", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy/odczyt-dokumentow");
      const kroki = page.locator("ol li", { hasText: "Pracownik wysyła dokument" }).locator("xpath=..").locator("li");
      expect(await kroki.count()).toBeGreaterThanOrEqual(3);
      const teksty = await kroki.allInnerTexts();
      for (const tekst of teksty) {
        expect(tekst.trim().endsWith(";")).toBe(false);
        expect(tekst.charAt(0)).toBe(tekst.charAt(0).toLocaleUpperCase("pl-PL"));
      }
      const rozmiar = await kroki.first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const akapit = await page.locator("main p").filter({ hasText: "Gdy ta osoba jest na urlopie" }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(rozmiar).toBe(akapit);
    });

    test("bieżąca pozycja ścieżki ma kontrast co najmniej 4,5:1", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy/odczyt-dokumentow");
      const kontrast = await page.locator('nav[aria-label="Ścieżka"] [aria-current="page"]').evaluate((el) => {
        const kanaly = (css: string): number[] => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const luminancja = ([r, g, b]: number[]): number => {
          const [lr, lg, lb] = [r, g, b].map((v) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
        };
        let przodek: Element = el;
        while (getComputedStyle(przodek).backgroundColor === "rgba(0, 0, 0, 0)" && przodek.parentElement) przodek = przodek.parentElement;
        const tlo = kanaly(getComputedStyle(przodek).backgroundColor);
        const a = luminancja(kanaly(getComputedStyle(el).color));
        const b = luminancja(tlo);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
      expect(kontrast).toBeGreaterThanOrEqual(4.5);
    });

    test("link do bieżącej strony w stopce ma aria-current i przewija na górę zamiast nic nie robić", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy/odczyt-dokumentow");
      const link = page.locator('footer a[href="/systemy/odczyt-dokumentow"]');
      await expect(link).toHaveAttribute("aria-current", "page");
      await link.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
      await link.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
      await expect(page).toHaveURL(/\/systemy\/odczyt-dokumentow$/);
    });

    test("w treści nie ma jednoliterowego słowa na końcu linii (twarda spacja)", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/systemy/okazje-sprzedazowe-i-przetargi");
      const zwykle = await page.locator("main").evaluate((el) => (el.textContent ?? "").match(/(^|[\s„"(])[iuowzaIUOWZA] \S/g)?.length ?? 0);
      expect(zwykle).toBe(0);
    });
  });
}
