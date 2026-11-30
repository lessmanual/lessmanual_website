import { expect, test } from "@playwright/test";
import { bzykPoWyborze } from "../../../content/home-v4";

const KLAWISZ = '[data-qa="hero-klawisz"]';

for (const vp of [
  { width: 390, height: 844 },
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
    test("jeden klik w klawisz od razu przewija do kart wybranego działu, bez przycisku Pokaż", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await expect(page.locator('[data-qa="hero-pokaz"]')).toHaveCount(0);
      await page.locator(`${KLAWISZ}[data-dzial="zamowienia"]`).click();
      // Zawężone do paska działów: karty przykładów mają własne zakładki role="tab".
      await expect(page.locator('#dzialy-zakladki [role="tab"][aria-selected="true"]')).toHaveText("Operacje");
      await expect(page.locator('[data-qa="karuzela"]:visible')).toHaveAttribute("data-dzial", "zamowienia");
      // Płynne przewijanie: czekamy, aż zakładki staną przy górnej krawędzi (pod nagłówkiem), nie tylko wejdą na ekran.
      await expect
        .poll(() => page.locator("#dzialy-zakladki").evaluate((el) => Math.round(el.getBoundingClientRect().top)), {
          timeout: 8_000,
        })
        .toBeLessThan(140);
      await expect(page.locator('[data-qa="karuzela"]:visible [data-qa="karta"]').first()).toBeInViewport();
    });

    test("Bzyk w hero ma co najmniej 56 px i dymek z pytaniem", async ({ page }) => {
      await page.goto("/");
      const szerokosc = await page.locator('[data-qa="hero-dymek"]').evaluate((el) => {
        const bzyk = el.closest("div")?.parentElement?.querySelector("svg.bzyk");
        return bzyk ? bzyk.getBoundingClientRect().width : 0;
      });
      expect(szerokosc).toBeGreaterThanOrEqual(telefon ? 56 : 80);
    });

    test(`cytat: ${telefon ? 22 : 26} px, bez kursywy`, async ({ page }) => {
      await page.goto("/");
      const styl = await page.locator('[data-qa="hero-cytat"] p').evaluate((el) => {
        const s = getComputedStyle(el);
        return { rozmiar: s.fontSize, styl: s.fontStyle };
      });
      expect(styl.rozmiar).toBe(telefon ? "22px" : "26px");
      expect(styl.styl).toBe("normal");
    });

    test("cytat stoi prosto: font-style normal i wczytany prosty krój Instrument Serif", async ({ page }) => {
      // Wcześniej rodzina miała tylko kursywę, więc computed style mówił „normal”, a litery i tak były pochylone.
      await page.goto("/");
      const cytat = page.locator('[data-qa="hero-cytat"] p');
      expect(await cytat.evaluate((el) => getComputedStyle(el).fontStyle)).toBe("normal");
      await expect
        .poll(() =>
          page.evaluate(async () => {
            await document.fonts.ready;
            return [...document.fonts].some(
              (f) => /instrument/i.test(f.family) && !/fallback/i.test(f.family) && f.style === "normal" && f.status === "loaded",
            );
          }),
        )
        .toBe(true);
    });

    test("bez przewijania w bok", async ({ page }) => {
      await page.goto("/");
      const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer).toBeLessThanOrEqual(okno);
    });
  });
}
