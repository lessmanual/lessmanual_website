import { expect, test, type Page } from "@playwright/test";
import { DZIALY, HOME_V4, type DzialId } from "../../../content/home-v4";

// Błąd z przeglądu 09.12: klik, tap i najechanie na podpis pokoju trafiały w pokój leżący pod napisem
// („Recepcja” otwierała Marketing, „Sprzedaż” nic). Podpisy są w osobnej warstwie nad sceną, więc same muszą
// przyjmować zdarzenia. Test używa prawdziwej myszy i dotyku, bez wymuszania pointer-events (w odróżnieniu od
// rzut-podpisy.spec.ts, które wymusza je tylko po to, żeby elementFromPoint widział także bryły z pointer-events: none).
const PODPIS = '[data-qa="rzut"] [class*="pigulka"]';

async function otworzStrone(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "cookie-consent",
      JSON.stringify({ wersja: "2026-11-11", czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
    );
  });
  await page.goto("/");
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
  await page.locator("#dzialy-zakladki").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  // Kamera dochodzi na miejsce przez przejście CSS (1,2 s): czekamy na stabilne położenie podpisu.
  let poprzednio = "";
  await expect
    .poll(async () => {
      const teraz = JSON.stringify(await page.locator(PODPIS).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON())));
      const stabilne = teraz === poprzednio;
      poprzednio = teraz;
      return stabilne;
    })
    .toBe(true);
}

async function srodekPodpisu(page: Page, dzial: DzialId) {
  const tekst = HOME_V4.dzialy.lista[dzial].zakladka;
  const b = await page.locator(PODPIS).filter({ hasText: tekst }).boundingBox();
  if (!b) throw new Error(`brak podpisu: ${tekst}`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

for (const [width, height] of [
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const) {
  test.describe(`klik i najechanie na podpis pokoju ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    for (const dzial of DZIALY) {
      test(`klik w podpis „${HOME_V4.dzialy.lista[dzial].zakladka}” otwiera ten dział, a najechanie podświetla ten podpis`, async ({ page }) => {
        await otworzStrone(page);
        const { x, y } = await srodekPodpisu(page, dzial);
        await page.mouse.move(x, y);
        await expect(page.locator('[data-qa="rzut"] [data-nad="true"]')).toHaveCount(1);
        await expect(page.locator('[data-qa="rzut"] [data-nad="true"]')).toContainText(HOME_V4.dzialy.lista[dzial].zakladka);
        await page.mouse.click(x, y);
        await expect(page.locator('[data-qa="rzut"]')).toHaveAttribute("data-otwarty", dzial);
      });
    }
  });
}

test.describe("tap w podpis pokoju, iPad 820x1180", () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true });

  for (const dzial of DZIALY) {
    test(`tap w podpis „${HOME_V4.dzialy.lista[dzial].zakladka}” otwiera ten dział`, async ({ page }) => {
      await otworzStrone(page);
      const { x, y } = await srodekPodpisu(page, dzial);
      await page.touchscreen.tap(x, y);
      await expect(page.locator('[data-qa="rzut"]')).toHaveAttribute("data-otwarty", dzial);
    });
  }
});
