import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Przycisk „Chcę taki system” w panelu działu zastąpił „Tak, to u nas” z karuzeli (uwaga Bartka 01.12: przycisk
// ma mówić, co się stanie). Mechanizm prefill i przejścia do formularza jest ten sam.
const PANEL = '[data-qa="panel-dzialu"]:visible';
const KROK = '[data-qa="krok-formularza"]';

async function doDzialow(page: Page) {
  await page.goto("/");
  // Klik przed hydratacją przepada; data-gotowe pojawia się po niej.
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
  await page.locator("#systemy").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
}

async function wybierzDzial(page: Page, dzial: string) {
  await page.locator(`[data-qa="pokoj"][data-dzial="${dzial}"]`).first().evaluate((el) => {
    if (el instanceof HTMLElement) el.click();
  });
  await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", dzial);
}


type Wpis = { nazwa: string; params: Record<string, unknown> };

async function zdarzenia(page: Page): Promise<Wpis[]> {
  return page.evaluate(() =>
    (window.dataLayer ?? []).flatMap((a) => {
      if (!Array.isArray(a) || a[0] !== "event" || typeof a[1] !== "string") return [];
      const params: unknown = a[2];
      return [{ nazwa: a[1], params: typeof params === "object" && params !== null ? { ...params } : {} }];
    }),
  );
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`prefill i pomiar ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    // Od 01.12 pytanie o ból jest pierwsze i nie ma ekranu „Zaczynamy”: zaznaczenie działu widać od razu.
    test("„Chcę taki system” w Logistyce przewija do formularza i zaznacza Przepisywanie dokumentów w pierwszym pytaniu", async ({
      page,
    }) => {
      await doDzialow(page);
      await wybierzDzial(page, "logistyka");
      await page.locator(`${PANEL} [data-qa="chce-taki-system"]`).click();
      await expect(page.locator("#formularz")).toBeInViewport();
      // Fokus ląduje w formularzu (nagłówek sekcji), nie na przycisku, który został w panelu.
      await expect(page.locator("#formularz-title")).toBeFocused();
      expect(await page.evaluate(() => document.activeElement?.id)).toBe("formularz-title");
      // Nagłówek sekcji ma fokus dla czytnika ekranu, ale bez widocznej ramki (uwaga Bartka 01.12).
      expect(await page.locator("#formularz-title").evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("none");
      const bol = page.locator(`${KROK}[data-krok="bol"]`);
      await expect(bol).toBeVisible({ timeout: 15000 });
      await expect(bol.getByLabel("Przepisywanie dokumentów i faktur")).toBeChecked();
      await expect(bol.locator("input:checked")).toHaveCount(1);
    });

    test("zdarzenia GA4: room_open z = rzut, zakladka_open przy zmianie zakładki, review_click", async ({ page }) => {
      await page.addInitScript(() => {
        window.dataLayer = window.dataLayer ?? [];
        window.gtag = (...a: unknown[]) => {
          window.dataLayer.push(a);
        };
      });
      await doDzialow(page);
      await wybierzDzial(page, "marketing");
      await expect.poll(async () => (await zdarzenia(page)).filter((z) => z.nazwa === "room_open")).toEqual([
        { nazwa: "room_open", params: { dzial: "marketing", z: "rzut" } },
      ]);
      // Otwarcie panelu na pierwszej zakładce (Przykład, od 08.12) nie jest zmianą zakładki.
      expect((await zdarzenia(page)).filter((z) => z.nazwa === "zakladka_open")).toEqual([]);
      await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="pomysly"]`).click();
      await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="opinia"]`).click();
      // Ponowny klik w aktywną zakładkę niczego nie zmienia, więc nie wysyła zdarzenia.
      await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="opinia"]`).click();
      expect((await zdarzenia(page)).filter((z) => z.nazwa === "zakladka_open")).toEqual([
        { nazwa: "zakladka_open", params: { dzial: "marketing", zakladka: "pomysly" } },
        { nazwa: "zakladka_open", params: { dzial: "marketing", zakladka: "opinia" } },
      ]);

      // Link opinii otwiera nową kartę: blokujemy nawigację, zdarzenie leci z handlera kliknięcia.
      await page.evaluate(() =>
        document.addEventListener("click", (e) => e.preventDefault(), { capture: true }),
      );
      await page.locator(`${PANEL} [data-qa="link-opinii"]`).click();
      expect((await zdarzenia(page)).filter((z) => z.nazwa === "review_click")).toEqual([
        { nazwa: "review_click", params: { dzial: "marketing" } },
      ]);
      expect(HOME_V4.dzialy.lista.marketing.karty[2].opinia.zrodlo).toBe("google");
    });
  });
}
