import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";
import { LINKS } from "../../../content/site";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

const STOPKA = "footer";
const logistyka = HOME_V4.stopka.dzialy.find((d) => d.dzial === "logistyka");
// Link działu otwiera panel tego działu (uwaga Bartka 01.12: jedno miejsce na dział, bez pigułek działów).
const PANEL = '[data-qa="panel-dzialu"]:visible';

// Ważna decyzja o cookies: baner nie zasłania stopki podczas klikania.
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

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`stopka ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("na / klik w Logistyka przełącza dział bez przeładowania", async ({ page }) => {
      await zDecyzjaOCookies(page);
      let zaladowania = 0;
      page.on("load", () => {
        zaladowania += 1;
      });
      await page.goto("/");
      await expect(page.locator('#plan-firmy[data-gotowe="true"]')).toBeAttached();
      expect(logistyka).toBeDefined();
      const link = page.locator(STOPKA).getByRole("link", { name: logistyka?.label ?? "brak" });
      await expect(link).toHaveAttribute("href", "/#system-logistyka");
      await link.click();
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
      expect(zaladowania).toBe(1);
    });

    test("ten sam link działu działa drugi raz po zmianie działu w rzucie", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/");
      await expect(page.locator('#plan-firmy[data-gotowe="true"]')).toBeAttached();
      const link = page.locator(STOPKA).getByRole("link", { name: logistyka?.label ?? "brak" });
      await link.click();
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
      // Hash zostaje #system-logistyka, więc kolejny klik nie wywoła hashchange: obsługuje go klik.
      await page.locator('[data-qa="pokoj"][data-dzial="marketing"]').first().evaluate((el) => {
        if (el instanceof HTMLElement) el.click();
      });
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "marketing");
      await link.click();
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
      await expect(page).toHaveURL(/\/#system-logistyka$/);
    });

    test("z /blog link działu otwiera / z tym działem", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/blog");
      await page.locator(STOPKA).getByRole("link", { name: logistyka?.label ?? "brak" }).click();
      await expect(page).toHaveURL(/\/#system-logistyka$/);
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
    });

    // uwaga Bartka 08.12: Systemy zamiast Działów. Stare linki (`#dzialy`, `#dzial-<id>`) mogły się rozejść, więc dalej działają.
    test("stary link /#dzial-logistyka otwiera panel Logistyki, a /#dzialy trafia na sekcję Systemy", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/#dzial-logistyka");
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
      await page.goto("/o-nas");
      await page.goto("/#dzialy");
      await expect(page.locator('#plan-firmy[data-gotowe="true"]')).toBeAttached();
      await expect(page).toHaveURL(/\/#systemy$/);
      await expect
        .poll(() => page.locator("#systemy").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 6000 })
        .toBeLessThan(200);
    });

    test("fokus klawiatury jest widoczny także na podstronie", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/o-nas");
      const link = page.locator(STOPKA).getByRole("link", { name: "Regulamin" });
      await page.keyboard.press("Tab");
      await link.focus();
      expect(await link.evaluate((el) => getComputedStyle(el).outlineColor)).toBe("rgb(255, 255, 255)");
    });

    test("kolumny, teksty 1:1, hrefy i zewnętrzne linki z noopener", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/");
      const s = HOME_V4.stopka;
      const stopka = page.locator(STOPKA);
      await expect(stopka).toContainText(s.zdanie);
      await expect(stopka).toContainText(s.znakiTowarowe);
      await expect(stopka).toContainText(s.dane);
      await expect(stopka).not.toContainText("Partner technologiczny");
      for (const d of s.dzialy) {
        await expect(stopka.getByRole("link", { name: d.label })).toHaveAttribute("href", `/#system-${d.dzial}`);
      }
      const wsp = ["/jak-pracujemy", "/#pytanie-mapa-ai", "/czy-proces-nadaje-sie-do-ai", "/faq", "/o-nas", "/blog", "/narzedzia", "/kontakt"];
      for (const [i, href] of wsp.entries()) {
        await expect(stopka.getByRole("link", { name: s.wspolpraca[i].label, exact: true })).toHaveAttribute("href", href);
      }
      const kontakt = ["/#formularz", `mailto:${LINKS.email}`, LINKS.linkedinBartek, LINKS.googleProfile];
      for (const [i, href] of kontakt.entries()) {
        const link = stopka.getByRole("link", { name: s.kontakt[i].label, exact: true });
        await expect(link).toHaveAttribute("href", href);
        if (href.startsWith("https://")) {
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", /noopener/);
        }
      }
      await expect(stopka.getByRole("link", { name: "Polityka prywatności" })).toHaveAttribute("href", LINKS.privacy);
      await expect(stopka.getByRole("link", { name: "Polityka cookies" })).toHaveAttribute(
        "href",
        "/legal/polityka-cookies",
      );
      await expect(stopka.getByRole("link", { name: "Regulamin" })).toHaveAttribute("href", "/legal/regulamin");
      await expect(stopka.getByRole("button", { name: "Ustawienia cookies" })).toBeVisible();
    });

    test(telefon ? "390: kolumny jedna pod drugą, cele dotyku 44 px, bez przewijania w bok" : "1440: kolumny obok siebie", async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto("/");
      const naglowki = await page.locator(`${STOPKA} h2`).evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y + window.scrollY };
        }),
      );
      expect(naglowki.length).toBeGreaterThanOrEqual(3);
      if (telefon) {
        // Przegląd 09.12: Działy i Systemy (po 5 linków) obok siebie, Współpraca i Kontakt obok siebie pod nimi.
        expect(naglowki).toHaveLength(4);
        expect(Math.abs(naglowki[1].y - naglowki[0].y)).toBeLessThan(4);
        expect(naglowki[1].x).toBeGreaterThan(naglowki[0].x + 100);
        expect(Math.abs(naglowki[3].y - naglowki[2].y)).toBeLessThan(4);
        expect(naglowki[2].y).toBeGreaterThan(naglowki[0].y);
        // „Wszystkie systemy” zamyka listę Systemy, a Działy mają pięć linków.
        await expect(page.locator(`${STOPKA} ul`).nth(0).locator("a")).toHaveCount(5);
        await expect(page.locator(`${STOPKA} ul`).nth(1).locator("a").last()).toHaveText("Wszystkie systemy");
        const wysokosci = await page
          .locator(`${STOPKA} a, ${STOPKA} button`)
          .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
        expect(Math.min(...wysokosci)).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      } else {
        for (let i = 1; i < naglowki.length; i++) {
          expect(naglowki[i].x).toBeGreaterThan(naglowki[i - 1].x + 100);
          expect(Math.abs(naglowki[i].y - naglowki[0].y)).toBeLessThan(4);
        }
      }
    });
  });
}
