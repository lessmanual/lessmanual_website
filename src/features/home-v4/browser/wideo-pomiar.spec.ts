import { expect, test, type Page } from "@playwright/test";

const KLUCZ = "cookie-consent";
const WERSJA_ZGODY = "2026-11-11";

type ZdarzenieWideo = { nazwa: string; params: Record<string, unknown> };

// Zgoda w localStorage przed startem strony. Lokalnie nie ma NEXT_PUBLIC_GA_ID, więc prawdziwy gtag.js się nie ładuje:
// po zgodzie podstawiamy dokładnie to, co robi skrypt inicjujący GA (gtag pcha `arguments` do dataLayer).
async function przygotuj(page: Page, analityczne: boolean): Promise<void> {
  await page.addInitScript(
    ({ klucz, wersja, analityczne: zgoda }) => {
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ analityczne: zgoda, kalendarz: false, wersja, czas: new Date().toISOString() }),
      );
      if (zgoda) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer.push(arguments);
        };
      }
    },
    { klucz: KLUCZ, wersja: WERSJA_ZGODY, analityczne },
  );
}

async function zdarzeniaWideo(page: Page): Promise<ZdarzenieWideo[]> {
  return page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((wpis) => Array.from(wpis as ArrayLike<unknown>))
      .filter((a) => a[0] === "event" && String(a[1]).startsWith("wideo_"))
      .map((a) => ({ nazwa: String(a[1]), params: a[2] as Record<string, unknown> })),
  );
}

// Chromium z Playwrighta nie ma kodeka H.264, więc nie odtworzy plików mp4 strony. Pomiar reaguje na zdarzenia elementu
// <video> (`timeupdate`, `play`), więc symulujemy odtwarzanie: ustawiamy długość i pozycję i wysyłamy te zdarzenia.
async function odtworz(page: Page, sekundy: number): Promise<void> {
  await page.locator('[data-qa="hero-odtworz"]').click();
  await page.locator("video").first().evaluate((el, ile) => {
    const wideo = el as HTMLVideoElement;
    Object.defineProperty(wideo, "duration", { configurable: true, value: 40 });
    let czas = 0;
    Object.defineProperty(wideo, "currentTime", { configurable: true, get: () => czas, set: (v: number) => (czas = v) });
    wideo.dispatchEvent(new Event("play"));
    for (let t = 0.25; t <= ile; t += 0.25) {
      czas = t;
      wideo.dispatchEvent(new Event("timeupdate"));
    }
  }, sekundy);
}

test.describe("pomiar wideo w GA4", () => {
  test("po zgodzie odtwarzanie hero daje wideo_start i wideo_postep z params", async ({ page }) => {
    await przygotuj(page, true);
    await page.goto("/");
    await odtworz(page, 12);
    const zdarzenia = await zdarzeniaWideo(page);
    const nazwy = zdarzenia.map((z) => z.nazwa);
    expect(nazwy).toContain("wideo_start");
    expect(nazwy).toContain("wideo_postep");
    const postep = zdarzenia.find((z) => z.nazwa === "wideo_postep");
    expect(postep?.params).toMatchObject({ film: "hero", procent: 25, dlugosc_s: 40, wyciszony: false });
    // 12 s z 40 s = 30%: próg 50 nie został osiągnięty, a start poszedł tylko raz.
    expect(nazwy.filter((n) => n === "wideo_start")).toHaveLength(1);
    expect(zdarzenia.some((z) => z.params.procent === 50)).toBe(false);
  });

  test("bez zgody nie powstają żadne zdarzenia wideo", async ({ page }) => {
    await przygotuj(page, false);
    await page.goto("/");
    await odtworz(page, 12);
    expect(await zdarzeniaWideo(page)).toEqual([]);
    expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
  });
});
