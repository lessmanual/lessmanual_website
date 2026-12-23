import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";
import { OPIS_MAPY } from "../../../content/formularz";
import { FAQ, LINKS } from "../../../content/site";
import { SYSTEM_PAGES } from "../../../content/systemy";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// Druga runda fresh QA całej strony z 10.12 (wady 4, 5, 14, 17, 20 oraz N1-N17). Testy klikają na stronie, bo to
// kliknięcie, a nie wejście z adresu, zawiodło w wadzie 5.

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

const NBSP = " ";

test.describe("wada 5: klik w „Zacznij od Mapy AI” pokazuje opis Mapy nad pierwszym pytaniem", () => {
  test("po kliknięciu na stronie głównej (bez przeładowania)", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/");
    const opis = page.locator('[data-qa="formularz-opis-mapy"]');
    await expect(opis).toHaveCount(0);
    const link = page.locator('[data-qa="link-mapa-ai"]');
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(opis).toBeVisible();
    await expect(opis).toContainText(OPIS_MAPY.replaceAll(" ", NBSP).slice(0, 20).replaceAll(NBSP, " "));
    expect(await page.evaluate(() => window.location.search)).toBe("");
  });
});

test.describe("stopka: nazwy systemów jak H1 podstron (wada 4, N14)", () => {
  // Pełne H1 w stopce łamały kolumnę na 3 linie (zrzut 768, 10.12), więc stopka ma krótką nazwę, która zaczyna się
  // tak samo jak H1 podstrony: klient rozpoznaje ten sam system.
  test("kolumna Systemy ma krótkie nazwy zgodne z początkiem H1 podstron, a kolumny stoją od góry", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/o-nas");
    const stopka = page.locator("footer");
    for (const strona of SYSTEM_PAGES) {
      await expect(stopka.locator(`a[href="${strona.path}"]`)).toHaveText(strona.nazwaKrotka);
      const [a, b] = strona.nazwaKrotka.split(" ");
      expect(strona.h1.startsWith(`${a} ${b}`)).toBe(true);
    }
    const wyrownanie = await stopka.locator("div.lm-container").first().evaluate((el) => getComputedStyle(el).alignItems);
    expect(wyrownanie).toBe("start");
  });
});

test.describe("/faq (N1, N9, N13)", () => {
  test("zaczyna się od pytań z głównej, ma H1 600, okruszki i JSON-LD zgodny z widocznymi pytaniami", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/faq");
    await expect(page.locator('nav[aria-label="Ścieżka"]')).toBeVisible();
    expect(await page.getByRole("heading", { level: 1 }).evaluate((el) => getComputedStyle(el).fontWeight)).toBe("600");
    const widoczne = await page.locator("details > summary > span").allInnerTexts();
    expect(widoczne.length).toBe(FAQ.items.length);
    expect(widoczne[0]).toBe(HOME_V4.faq.pytania[0]?.q.replaceAll(NBSP, " "));
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faqSchema = jsonLd.map((t) => JSON.parse(t)).find((d) => d["@type"] === "FAQPage");
    expect(faqSchema.mainEntity.length).toBe(widoczne.length);
  });

  test("po jednoliterowych słowach stoi twarda spacja", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/faq");
    const tekst = await page.locator("main").innerText();
    expect(tekst).not.toMatch(/(^|[\s„"(])[iuowzaIUOWZA] [^\s]/);
  });
});

test.describe("/kontakt (N3)", () => {
  test("okruszki i blok z e-mailem, wizytówką Google i LinkedIn nad formularzem", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/kontakt");
    await expect(page.locator('nav[aria-label="Ścieżka"]')).toBeVisible();
    const main = page.locator("main");
    await expect(main.locator(`a[href="mailto:${LINKS.email}"]`)).toBeVisible();
    await expect(main.locator(`a[href="${LINKS.googleProfile}"]`)).toBeVisible();
    await expect(main.locator(`a[href="${LINKS.linkedinBartek}"]`)).toBeVisible();
    const blok = await main.locator(`a[href="mailto:${LINKS.email}"]`).boundingBox();
    const formularz = await main.locator("form").first().boundingBox();
    if (!blok || !formularz) throw new Error("brak boundingBox");
    expect(blok.y).toBeLessThan(formularz.y);
  });
});

test.describe("hero: zachęta „Obejrzyj film” to przycisk (N4)", () => {
  test("klik w zachętę startuje film, a czytnik ekranu ma jeden przycisk", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/");
    const zacheta = page.locator('[data-qa="hero-zacheta"]');
    await expect(zacheta).toBeVisible();
    expect(await zacheta.evaluate((el) => el.tagName)).toBe("BUTTON");
    expect(await zacheta.evaluate((el) => getComputedStyle(el).cursor)).toBe("pointer");
    await expect(zacheta).toHaveAttribute("aria-hidden", "true");
    await expect(zacheta).toHaveAttribute("tabindex", "-1");
    await zacheta.click();
    await expect(page.locator('[data-qa="hero-film-ekran"]')).toHaveAttribute("data-gra", "tak");
    await expect(page.locator('[data-qa="hero-odtworz"]')).toHaveCount(0);
    await expect(zacheta).toBeHidden();
  });
});

test.describe("strony statyczne: H1 600 i odstęp listy na 404 (wada 17, N9)", () => {
  for (const adres of ["/o-nas", "/jak-pracujemy", "/faq", "/legal/polityka-prywatnosci", "/legal/polityka-cookies", "/legal/regulamin", "/nie-ma-takiej-strony"]) {
    test(`${adres}: H1 ma grubość 600`, async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto(adres);
      expect(await page.getByRole("heading", { level: 1 }).evaluate((el) => getComputedStyle(el).fontWeight)).toBe("600");
    });
  }

  test("404: lista linków ma odstęp od akapitu, a okruszki i linki cel dotyku min. 44 px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await zDecyzjaOCookies(page);
    await page.goto("/nie-ma-takiej-strony");
    const margines = await page.locator("main ul").first().evaluate((el) => parseFloat(getComputedStyle(el).marginTop));
    expect(margines).toBeGreaterThanOrEqual(16);
    for (const link of await page.locator("main ul a").all()) {
      const ramka = await link.boundingBox();
      expect(ramka?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    }
  });

  test("okruszki na /systemy mają cel dotyku min. 44 px na 390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await zDecyzjaOCookies(page);
    await page.goto("/systemy");
    const ramka = await page.locator('nav[aria-label="Ścieżka"] a').first().boundingBox();
    expect(ramka?.height ?? 0).toBeGreaterThanOrEqual(43.5);
  });
});

test.describe("twarde spacje w politykach i na /o-nas (wada 14, N13)", () => {
  for (const adres of ["/o-nas", "/jak-pracujemy", "/legal/polityka-prywatnosci", "/legal/regulamin", "/legal/polityka-cookies"]) {
    test(`${adres}: brak jednoliterowego słowa przed zwykłą spacją`, async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto(adres);
      const tekst = await page.locator("main").innerText();
      const sierotki = tekst.match(/(^|[\s„"(])[iuowzaIUOWZA] [^\s]/gm) ?? [];
      expect(sierotki).toEqual([]);
    });
  }
});

test.describe("wada 20 i N17: link do bieżącej strony i wejście na polityki", () => {
  for (const [adres, href] of [
    ["/o-nas", "/o-nas"],
    ["/jak-pracujemy", "/jak-pracujemy"],
    ["/faq", "/faq"],
    ["/kontakt", "/kontakt"],
  ] as const) {
    test(`${adres}: link w stopce ma aria-current i przewija na górę`, async ({ page }) => {
      await zDecyzjaOCookies(page);
      await page.goto(adres);
      const link = page.locator(`footer a[href="${href}"]`);
      await expect(link).toHaveAttribute("aria-current", "page");
      await link.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
      await link.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
      await expect(page).toHaveURL(new RegExp(`${href}$`));
    });
  }

  test("przejście z linku stopki na politykę ląduje na górze strony", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/o-nas");
    const link = page.locator('footer a[href="/legal/regulamin"]');
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(/\/legal\/regulamin$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });
});

test.describe("N10: „Systemy” w nagłówku prowadzi do jednego celu na danej stronie", () => {
  test("na głównej do kotwicy, na podstronie do /systemy", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/");
    await expect(page.locator('header nav[aria-label="Główna nawigacja"] a', { hasText: "Systemy" })).toHaveAttribute("href", "/#systemy");
    await page.goto("/o-nas");
    await expect(page.locator('header nav[aria-label="Główna nawigacja"] a', { hasText: "Systemy" })).toHaveAttribute("href", "/systemy");
  });
});

test.describe("/o-nas na telefonie (N16)", () => {
  test("zdjęcie w kadrze około 4:3 na pełną szerokość kolumny", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await zDecyzjaOCookies(page);
    await page.goto("/o-nas");
    const zdjecie = await page.locator("main figure").first().boundingBox();
    const kolumna = await page.locator("main .lm-container").first().boundingBox();
    if (!zdjecie || !kolumna) throw new Error("brak boundingBox");
    expect(zdjecie.width / zdjecie.height).toBeGreaterThan(1.25);
    expect(zdjecie.width / zdjecie.height).toBeLessThan(1.45);
    expect(zdjecie.width).toBeGreaterThan(kolumna.width * 0.85);
  });
});

test.describe("/systemy (N8, N11)", () => {
  test("jedna plakietka grupy, Recepcja z własną, Panel firmy jako blok „Dla całej firmy”", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/systemy");
    await expect(page.locator('[data-qa="plakietka-grupy"]')).toHaveText(HOME_V4.dzialy.plakietkaPokazu);
    const tekst = await page.locator("main").innerText();
    expect(tekst.split(HOME_V4.dzialy.plakietkaPokazu).length - 1).toBe(2);
    await expect(page.locator('[data-qa="systemy-dzial"][data-dzial="telefony"] header')).toContainText("Dane przykładowe");
    await expect(page.getByRole("heading", { level: 2, name: "Dla całej firmy" })).toBeVisible();
  });

  test("„Obejrzyj film” dla Recepcji otwiera film na miejscu i nie opuszcza strony", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/systemy");
    const przycisk = page.locator('[data-qa="systemy-dzial"][data-dzial="telefony"] [data-qa="panel-systemu"]');
    await przycisk.scrollIntoViewIfNeeded();
    await przycisk.click();
    await expect(page.locator('[data-qa="systemy-dzial"][data-dzial="telefony"] [data-qa="film-na-miejscu"] video')).toBeVisible();
    await expect(page).toHaveURL(/\/systemy$/);
  });

  test("„Obejrzyj film” ma cel dotyku min. 44 px na 390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await zDecyzjaOCookies(page);
    await page.goto("/systemy");
    for (const link of await page.locator('[data-qa="panel-systemu"]').all()) {
      const ramka = await link.boundingBox();
      expect(ramka?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    }
  });
});

test.describe("podstrony systemów (N6, N7)", () => {
  test("Efekt Panelu firmy bez nawiasu „(zakład recyklingu)”", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/systemy/panel-firmy");
    const tekst = await page.locator("main").innerText();
    expect(tekst).not.toContain("(zakład recyklingu)");
    expect(tekst.replaceAll(NBSP, " ")).toContain("U klienta z branży recyklingu:");
  });

  test("odczyt dokumentów: bez wiszącej plakietki pod transkrypcją i bez powtórzenia zdania o wysyłce", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/systemy/odczyt-dokumentow");
    const tekst = (await page.locator("main").innerText()).replaceAll(NBSP, " ");
    expect(tekst.split("Działa u klientów, dane przykładowe").length - 1).toBe(0);
    expect(tekst.split("wysyła tylko").length - 1).toBeLessThanOrEqual(1);
  });
});
