import { expect, test } from "@playwright/test";

// Poprawki po fresh QA całej strony z 10.12 (wady 1, 5, 8, 11, 16). Strona bez zapisanej decyzji o cookies: baner jest
// na dole ekranu, tak jak widzi go nowy odwiedzający.

test.describe("baner cookies nie zasłania stopki (wada 1)", () => {
  for (const vp of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    test(`${vp.width}: przed decyzją linki prawne w stopce da się kliknąć, a baner ma link do polityki prywatności`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto("/");
      const baner = page.locator('[role="region"].lm-cookie-banner');
      await expect(baner).toBeVisible();
      await expect(baner.getByRole("link", { name: "Polityka cookies" }).or(baner.getByRole("link", { name: "Szczegóły" })).first()).toBeVisible();
      if (vp.width >= 768) {
        await expect(baner.getByRole("link", { name: "Polityka prywatności" })).toHaveAttribute("href", "/legal/polityka-prywatnosci");
      }
      // Przewijamy w pętli: wysokość banera trafia do odstępu dopiero po hydratacji, więc dół strony przesuwa się o niego.
      await expect
        .poll(() =>
          page.evaluate(() => {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
            return Math.round(document.documentElement.scrollHeight - window.scrollY - window.innerHeight);
          }),
        )
        .toBeLessThanOrEqual(1);
      for (const nazwa of ["Polityka prywatności", "Polityka cookies", "Regulamin"]) {
        const link = page.locator("footer").getByRole("link", { name: nazwa });
        await link.scrollIntoViewIfNeeded();
        const srodek = await link.evaluate((el) => {
          const r = el.getBoundingClientRect();
          const trafiony = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return trafiony !== null && (trafiony === el || el.contains(trafiony));
        });
        expect(srodek, `${nazwa} zasłonięty przez baner`).toBe(true);
      }
      const ustawienia = page.locator("footer").getByRole("button", { name: "Ustawienia cookies" });
      const zasloniete = await ustawienia.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const trafiony = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return trafiony === null || !(trafiony === el || el.contains(trafiony));
      });
      expect(zasloniete, "Ustawienia cookies zasłonięte przez baner").toBe(false);
    });
  }

  test("po decyzji odstęp znika", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator('[role="region"].lm-cookie-banner').getByRole("button", { name: "Odrzuć opcjonalne" }).click();
    await expect(page.locator('[role="region"].lm-cookie-banner')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe("0px");
  });
});

test.describe("telefon: cele dotyku i „Odrzuć” w jednej linii (wada 11)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("„Szczegóły” i „Zobacz wszystkie systemy” mają co najmniej 44 px, „Odrzuć” stoi w jednej linii", async ({ page }) => {
    await page.goto("/");
    const baner = page.locator('[role="region"].lm-cookie-banner');
    await expect(baner).toBeVisible();
    const szczegoly = await baner.getByRole("link", { name: "Szczegóły" }).boundingBox();
    expect(szczegoly?.height ?? 0).toBeGreaterThanOrEqual(44);
    const odrzuc = baner.getByRole("button", { name: "Odrzuć", exact: true });
    await expect(odrzuc).toBeVisible();
    const linie = await odrzuc.evaluate((el) => {
      const lh = Number.parseFloat(getComputedStyle(el).lineHeight);
      return Math.round(el.getBoundingClientRect().height / lh);
    });
    expect(linie).toBeLessThanOrEqual(3);
    const tekstLinie = await odrzuc.locator("span").first().evaluate((el) => el.getClientRects().length);
    expect(tekstLinie).toBe(1);
    const wszystkie = await page.locator('[data-qa="wszystkie-systemy"]').boundingBox();
    expect(wszystkie?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});

test.describe("formularz z „Zacznij od Mapy AI” (wada 5)", () => {
  test("?droga=B: nad pierwszym pytaniem zdanie o Mapie; bez parametru go nie ma", async ({ page }) => {
    await page.goto("/?droga=B");
    await expect(page.locator('[data-qa="formularz-opis-mapy"]')).toContainText("Mapa AI firmy to pełny obraz Twojej firmy");
    await page.goto("/");
    await expect(page.locator("#formularz")).toBeAttached();
    await expect(page.locator('[data-qa="formularz-opis-mapy"]')).toHaveCount(0);
  });
});

test.describe("hero: otwarcie „Co mówi lektor” nie przesuwa tekstu (wada 16)", () => {
  for (const szerokosc of [1024, 1280, 1440]) {
    test(`${szerokosc}: kolumna tekstu stoi w miejscu, góra filmu na linii góry H1`, async ({ page }) => {
      await page.setViewportSize({ width: szerokosc, height: 900 });
      await page.goto("/");
      const gornaH1 = async () => Math.round((await page.locator("h1").boundingBox())?.y ?? -1);
      const przed = await gornaH1();
      const film = await page.locator('[data-qa="hero-film"]').boundingBox();
      expect(Math.abs((film?.y ?? 0) - przed)).toBeLessThanOrEqual(8);
      await page.locator('[data-qa="hero-film"] [data-qa="transkrypcja"] summary').click();
      await expect(page.locator('[data-qa="hero-film"] [data-qa="transkrypcja"]')).toHaveAttribute("open", "");
      expect(await gornaH1()).toBe(przed);
    });
  }
});

test.describe("/o-nas: dowód i kolejność (wada 8)", () => {
  test("liczby i opinie z głównej, Marcin pierwszy; na telefonie zdjęcie nad tekstem", async ({ page }, info) => {
    await page.goto("/o-nas");
    await expect(page.locator('[data-qa="o-nas-liczby"] li')).toHaveCount(3);
    const opinie = page.locator('[data-qa="o-nas-opinie"] [data-qa="opinia"]');
    await expect(opinie).toHaveCount(2);
    await expect(opinie.first()).toContainText("Marcin Pietrasik");
    const zdjecie = await page.locator("main figure img").first().boundingBox();
    const tekst = await page.locator("main h1").boundingBox();
    if (info.project.name === "chromium-mobile") {
      expect(zdjecie?.y ?? Infinity).toBeLessThan(
        (await page.locator("main p.lm-lead").first().boundingBox())?.y ?? 0,
      );
    } else {
      expect(zdjecie?.x ?? 0).toBeGreaterThan(tekst?.x ?? 0);
    }
  });
});

test.describe("stopka: klik w dział dosuwa panel (wada 10)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("klik w Recepcję ze stopki: panel działu zaczyna się w górnej połowie ekranu", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
    // Baner zasłaniałby dolną część ekranu; decyzja jak u wracającego odwiedzającego.
    await page.locator('[role="region"].lm-cookie-banner').getByRole("button", { name: "Odrzuć opcjonalne" }).click();
    await page.locator("footer").getByRole("link", { name: "Recepcja" }).click();
    await expect(page.locator('[data-qa="panel-dzialu"]:visible')).toHaveAttribute("data-dzial", "telefony");
    await expect
      .poll(async () => (await page.locator('[data-qa="panel-dzialu"]:visible').boundingBox())?.y ?? 9999, { timeout: 6000 })
      .toBeLessThan(450);
  });
});

test.describe("film współpracy: etykieta bez podwójnego prefiksu (wada 12)", () => {
  test("czytnik ekranu dostaje „Odtwórz film: jak wygląda współpraca” raz", async ({ page }) => {
    await page.goto("/");
    const etykiety = await page.locator("#wspolpraca [data-qa=\"odtworz\"]").evaluateAll((el) => el.map((e) => e.getAttribute("aria-label") ?? ""));
    expect(etykiety.length).toBeGreaterThan(0);
    for (const e of etykiety) {
      expect(e).not.toMatch(/Odtwórz film:\s*Odtwórz film/);
      expect(e).toBe("Odtwórz film: jak wygląda współpraca");
    }
  });
});
