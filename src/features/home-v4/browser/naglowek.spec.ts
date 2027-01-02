import { expect, test, type Page } from "@playwright/test";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

const POZYCJE_GLOWNE = ["Systemy", "Wdrożenia", "Demo i\u00a0narzędzia", "Ile kosztuje AI", "Porównania", "Blog"];

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`nagłówek ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("ma 6 pozycji z rozwijanymi listami i przycisk Umów rozmowę", async ({ page }) => {
      await page.goto("/");
      if (telefon) await otworzMenu(page);
      const elementy = page.locator(
        telefon
          ? '[data-qa="menu-lista"] > div > div > button, [data-qa="menu-lista"] > div > a'
          : 'nav[aria-label="Główna nawigacja"] > div > div > button, nav[aria-label="Główna nawigacja"] > div > a',
      );
      await expect(elementy).toHaveText(POZYCJE_GLOWNE);
      await expect(elementy.filter({ hasText: "Blog" })).toHaveAttribute("href", "/blog");
      await expect(page.locator('[data-qa="naglowek-umow"]')).toHaveText("Umów rozmowę");
    });

    test("na 390 logo, Umów rozmowę i Menu w jednym rzędzie, Menu co najmniej 44 × 44 px", async ({ page }) => {
      test.skip(!telefon, "dotyczy tylko telefonu");
      await page.goto("/");
      const menu = page.locator('[data-qa="menu"]');
      const przycisk = page.locator('[data-qa="naglowek-umow"]');
      const logo = page.getByRole("link", { name: /strona główna/ });
      await expect(przycisk).toBeVisible();
      const [m, p, l] = await Promise.all([menu.boundingBox(), przycisk.boundingBox(), logo.boundingBox()]);
      if (!m || !p || !l) throw new Error("brak boundingBox");
      expect(m.width).toBeGreaterThanOrEqual(44);
      expect(m.height).toBeGreaterThanOrEqual(44);
      expect(p.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(m.y + m.height / 2 - (p.y + p.height / 2))).toBeLessThan(4);
      expect(Math.abs(l.y + l.height / 2 - (p.y + p.height / 2))).toBeLessThan(4);
      const szerokosc = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(szerokosc).toBe(390);
    });
  });
}

test.describe("nagłówek 360", () => {
  test.use({ viewport: { width: 360, height: 780 } });

  test("mieści się w 360 px bez przewijania w bok", async ({ page }) => {
    await page.goto("/");
    const menu = await page.locator('[data-qa="menu"]').boundingBox();
    if (!menu) throw new Error("brak boundingBox");
    expect(menu.x + menu.width).toBeLessThanOrEqual(340);
    expect(menu.width).toBeGreaterThanOrEqual(44);
    const cta = page.locator('[data-qa="naglowek-umow"]');
    const ctaBox = await cta.boundingBox();
    if (!ctaBox) throw new Error("brak boundingBox CTA");
    expect(ctaBox.height).toBeGreaterThanOrEqual(44);
    const [lewy, prawy] = await cta.evaluate((el) => {
      const s = getComputedStyle(el);
      return [parseFloat(s.paddingLeft), parseFloat(s.paddingRight)];
    });
    expect(lewy).toBeGreaterThanOrEqual(8);
    expect(prawy).toBeGreaterThanOrEqual(8);
    const szerokosc = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(szerokosc).toBeLessThanOrEqual(360);
  });
});

// Ważna decyzja o cookies przed załadowaniem strony: baner schowany, pasek mobilny wolno pokazać.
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

async function przewinDo(page: Page, id: string) {
  await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
}

const DO_GORY = '[data-qa="do-gory"]';

// Dotknięcie w środek przycisku Menu bez locator.click(): Playwright przed kliknięciem przewija element przyklejony
// (sticky) „do widoku” i przesuwa stronę o kilkaset pikseli (sprawdzone 30.11: scrollY 2050 -> 1622), czego
// prawdziwe dotknięcie nie robi. Wtedy bieżąca sekcja zmieniała się przez sam test.
async function otworzMenu(page: Page) {
  const menu = await page.locator('[data-qa="menu"]').boundingBox();
  if (!menu) throw new Error("brak przycisku Menu");
  await page.mouse.click(menu.x + menu.width / 2, menu.y + menu.height / 2);
  await expect(page.locator('[data-qa="menu-lista"]')).toBeVisible();
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`nagłówek i przewijanie ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    // Nowy wygląd podstron (Bartek 30.12): ciemny pas na całą szerokość łączy się z ciemną górą strony i zostaje przy
    // przewijaniu, więc „Umów rozmowę” jest zawsze pod ręką.
    test("podstrony mają ciemny nagłówek, który zostaje na górze przy przewijaniu", async ({ page }) => {
      await page.goto("/o-nas");
      const naglowek = page.locator('[data-qa="naglowek"]');
      expect(await naglowek.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(14, 15, 19)");
      expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(255, 255, 255)");
      await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
      const pudlo = await naglowek.boundingBox();
      expect(pudlo?.y).toBe(0);
      expect(pudlo?.width).toBe(vp.width);
      await expect(page.locator('[data-qa="naglowek-umow"]')).toBeInViewport({ ratio: 1 });
    });

    // Na podstronie jej pozycja w menu (albo grupa) dostaje aria-current="page".
    test("aktywna podstrona podświetla swoją pozycję w menu przez aria-current", async ({ page }) => {
      await page.goto("/blog");
      const linki = telefon ? '[data-qa="menu-lista"] a' : 'nav[aria-label="Główna nawigacja"] a';
      await expect(page.locator(`${linki}[aria-current="page"]`)).toHaveText(["Blog"]);
      await page.goto("/porownanie");
      await expect(page.locator(`${linki}[aria-current="page"]`)).toHaveText(["Porównania"]);
    });

    test("przycisk do góry: ukryty na górze, po 1,5 ekranu w prawym dolnym rogu, przewija na początek", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await zDecyzjaOCookies(page);
      await page.goto("/");
      const przycisk = page.locator(DO_GORY);
      await expect(przycisk).toBeHidden();
      await expect(przycisk).toHaveAttribute("aria-label", "Przewiń do góry strony");
      await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 1.2, behavior: "instant" }));
      await expect(przycisk).toBeHidden();
      await przewinDo(page, "pytania");
      if (telefon) {
        // Bartek 30.12: na telefonie też ma być powrót na górę. Stoi w pasku obok „Umów rozmowę”, a okrągły przycisk
        // znika, bo nad paskiem zasłaniał treść (audyt 09.12).
        await expect(page.locator('[data-qa="pasek-mobilny"]')).toHaveAttribute("data-widoczny", "true");
        await expect(przycisk).toBeHidden();
        const wPasku = page.locator('[data-qa="pasek-do-gory"]');
        await expect(wPasku).toBeInViewport({ ratio: 1 });
        expect((await wPasku.boundingBox())!.width).toBeGreaterThanOrEqual(44);
        await wPasku.click();
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
        return;
      }
      await expect(przycisk).toBeVisible();
      const box = await przycisk.boundingBox();
      if (!box) throw new Error("brak boundingBox przycisku");
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(vp.width - (box.x + box.width)).toBeLessThanOrEqual(40);
      expect(vp.height - (box.y + box.height)).toBeLessThanOrEqual(40);
      await przycisk.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(przycisk).toBeHidden();
    });

    test("przycisk do góry działa też na podstronie", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await zDecyzjaOCookies(page);
      await page.goto("/narzedzia/prompty");
      const przycisk = page.locator(DO_GORY);
      await expect(przycisk).toBeHidden();
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await expect(przycisk).toBeInViewport({ ratio: 1 });
      await przycisk.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    });

    test("przycisk do góry nie zasłania banera cookies", async ({ page }) => {
      await page.goto("/");
      const baner = page.locator('[role="region"].lm-cookie-banner');
      await expect(baner).toBeVisible();
      await przewinDo(page, "pytania");
      const przycisk = page.locator(DO_GORY);
      await expect(przycisk).toBeVisible();
      await expect
        .poll(async () => {
          const [b, g] = await Promise.all([baner.boundingBox(), przycisk.boundingBox()]);
          return b && g ? b.y - (g.y + g.height) : -1;
        })
        .toBeGreaterThanOrEqual(8);
    });
  });
}

// Audyt 09.12: dwa „Umów rozmowę” naraz (nagłówek i dolny pasek) to dwa CTA na jednym ekranie. Nagłówek chowa swój
// przycisk, gdy pasek mobilny jest widoczny, i pokazuje go z powrotem, gdy pasek się chowa (hero na ekranie).
test.describe("przycisk nagłówka a pasek mobilny 390", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  // Na stronie głównej nagłówek odjeżdża z pierwszym ekranem, więc dwa „Umów rozmowę” nie stoją naraz.
  test("przy widocznym pasku mobilnym przycisku z nagłówka nie ma na ekranie, a przy pierwszym ekranie jest", async ({ page }) => {
    await zDecyzjaOCookies(page);
    await page.goto("/");
    const przycisk = page.locator('[data-qa="naglowek-umow"]');
    const pasek = page.locator('[data-qa="pasek-mobilny"]');
    await expect(pasek).toHaveAttribute("data-widoczny", "false");
    await expect(przycisk).toBeInViewport();
    await przewinDo(page, "pytania");
    await expect(pasek).toHaveAttribute("data-widoczny", "true");
    await expect(przycisk).not.toBeInViewport();
  });

  test("przycisk do góry jest ukryty poniżej 1024 px (też na 1023)", async ({ page }) => {
    await page.setViewportSize({ width: 1023, height: 800 });
    await zDecyzjaOCookies(page);
    await page.goto("/");
    await przewinDo(page, "pytania");
    await expect(page.locator(DO_GORY)).toHaveCSS("display", "none");
    // Pasek z menu wraca dopiero od 1024 px, więc na tablecie nie ma dwóch „Umów rozmowę” naraz.
    await page.evaluate(() => window.scrollBy({ top: -300, behavior: "instant" }));
    await expect(page.locator('[data-qa="pasek-mobilny"]')).toHaveAttribute("data-widoczny", "true");
    await expect(page.locator('[data-qa="naglowek-umow"]')).not.toBeInViewport();
  });
});

// Sześć pozycji menu z przyciskiem w jednym rzędzie: próg przejścia na menu telefonu to 1024 px.
test("menu mieści się w jednym rzędzie na 1024-1440 px i chowa się pod progiem", async ({ page }) => {
  for (const [szerokosc, widoczne] of [
    [1440, true],
    [1024, true],
    [1023, false],
  ] as const) {
    await page.setViewportSize({ width: szerokosc, height: 800 });
    await page.goto("/o-nas");
    const nav = page.locator('nav[aria-label="Główna nawigacja"]');
    await expect(nav).toBeVisible({ visible: widoczne });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (!widoczne) continue;
    const [n, l] = await Promise.all([nav.boundingBox(), page.getByRole("link", { name: /strona główna$/ }).first().boundingBox()]);
    expect(n?.x ?? 0).toBeGreaterThan((l?.x ?? 0) + (l?.width ?? 0) + 12);
  }
});

test.describe("rozwijane listy w nagłówku i indeks systemów", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("dropdown Systemy otwiera się po kliknięciu, pokazuje 6 pozycji i zamyka po Escape", async ({ page }) => {
    await page.goto("/");
    const trigger = page.locator('nav[aria-label="Główna nawigacja"] button', { hasText: "Systemy" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const menu = page.locator('nav[aria-label="Główna nawigacja"] [role="menu"][aria-label="Systemy"]');
    await expect(menu).toBeVisible();
    await expect(menu.locator("a")).toHaveText([
      "Logistyka",
      "Operacje",
      "Sprzedaż",
      "Recepcja",
      "Marketing",
      "Wszystkie systemy",
    ]);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(page.locator('#systemy a[href="/systemy"]')).toHaveText("Zobacz wszystkie systemy");
    await expect(page.locator('footer a[href="/systemy"]')).toHaveText("Wszystkie systemy");
  });
});

// QA 10.12: na 768 px trzy przyciski banera stały obok tekstu i ściskały go do ok. 130 px (15 linii, pół ekranu).
// Na tablecie tekst ma całą szerokość, a przyciski stoją pod nim.
test.describe("baner cookies 768", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("tekst banera ma szerokość kontenera, przyciski pod tekstem", async ({ page }) => {
    await page.goto("/o-nas");
    const baner = page.locator('[role="region"].lm-cookie-banner');
    await expect(baner).toBeVisible();
    const tekst = baner.getByText("Ta strona używa plików cookies");
    const przycisk = baner.getByRole("button", { name: "Odrzuć opcjonalne" });
    const [pudloTekstu, pudloPrzycisku] = await Promise.all([tekst.boundingBox(), przycisk.boundingBox()]);
    expect(pudloTekstu).not.toBeNull();
    expect(pudloPrzycisku).not.toBeNull();
    if (pudloTekstu === null || pudloPrzycisku === null) return;
    expect(pudloTekstu.width).toBeGreaterThan(500);
    expect(pudloPrzycisku.y).toBeGreaterThan(pudloTekstu.y + pudloTekstu.height);
  });
});
