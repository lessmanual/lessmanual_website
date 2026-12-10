import { expect, test, type Page } from "@playwright/test";
import { kliknijPokoj } from "./pokoj-klik";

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

function jestRekordem(wartosc: unknown): wartosc is Record<string, unknown> {
  return typeof wartosc === "object" && wartosc !== null && !Array.isArray(wartosc);
}

// Wpisy dataLayer to obiekty `arguments` gtaga: ["event", nazwa, params].
async function zdarzeniaWideo(page: Page): Promise<ZdarzenieWideo[]> {
  const wpisy: unknown[][] = await page.evaluate(() =>
    (window.dataLayer ?? []).map((wpis) => (typeof wpis === "object" && wpis !== null ? Object.values(wpis) : [])),
  );
  const wynik: ZdarzenieWideo[] = [];
  for (const [typ, nazwa, params] of wpisy) {
    if (typ === "event" && typeof nazwa === "string" && nazwa.startsWith("wideo_") && jestRekordem(params)) {
      wynik.push({ nazwa, params });
    }
  }
  return wynik;
}

// Klik przed hydratacją przepada, a hook pomiaru podpina się razem z nią; `data-gotowe` pojawia się po hydratacji.
async function poHydratacji(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
}

// Chromium z Playwrighta nie ma kodeka H.264, więc nie odtworzy plików mp4 strony. Pomiar reaguje na zdarzenia elementu
// <video> (`timeupdate`, `play`), więc symulujemy odtwarzanie: ustawiamy długość i pozycję i wysyłamy te zdarzenia.
async function odtworz(page: Page, sekundy: number): Promise<void> {
  await page.locator('[data-qa="hero-odtworz"]').click();
  await page.locator("video").first().evaluate((wideo, ile) => {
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
    await poHydratacji(page);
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

  test("bez zgody film gra, a zdarzenia nie powstają; po zgodzie dochodzą tylko progi, nie surowe zdarzenia", async ({ page }) => {
    await przygotuj(page, false);
    await poHydratacji(page);
    await odtworz(page, 12);
    expect(await zdarzeniaWideo(page)).toEqual([]);
    expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");

    // Zgoda w trakcie filmu: gtag pojawia się (jak po załadowaniu skryptu GA), film gra dalej.
    await page.evaluate(() => {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments);
      };
      const wideo = document.querySelector("video");
      if (!wideo) throw new Error("brak video");
      let czas = wideo.currentTime;
      for (let i = 0; i < 4; i += 1) {
        czas += 0.25;
        Object.defineProperty(wideo, "currentTime", { configurable: true, get: () => czas });
        wideo.dispatchEvent(new Event("timeupdate"));
      }
    });
    const nazwy = (await zdarzeniaWideo(page)).map((z) => z.nazwa);
    expect(nazwy).toEqual(["wideo_start", "wideo_postep"]);
  });

  // Film sekcji Współpraca ma własny identyfikator w GA4 („wspolpraca”) i nazwę pliku w polu `wersja`.
  test("film współpracy po zgodzie daje wideo_start z film=wspolpraca", async ({ page }) => {
    await przygotuj(page, true);
    await poHydratacji(page);
    const ramka = page.locator('#wspolpraca [data-qa="film-ramka"]');
    await ramka.scrollIntoViewIfNeeded();
    await ramka.locator('[data-qa="odtworz"]').click();
    await ramka.locator("video").evaluate((wideo) => {
      Object.defineProperty(wideo, "duration", { configurable: true, value: 57 });
      let czas = 0;
      Object.defineProperty(wideo, "currentTime", { configurable: true, get: () => czas, set: (v: number) => (czas = v) });
      wideo.dispatchEvent(new Event("play"));
      // Start liczy się po obejrzanych sekundach, nie po samym „play”, więc symulujemy płynne odtwarzanie.
      for (let t = 0.25; t <= 15; t += 0.25) {
        czas = t;
        wideo.dispatchEvent(new Event("timeupdate"));
      }
    });
    const wszystkie = await zdarzeniaWideo(page);
    const start = wszystkie.find((z) => z.nazwa === "wideo_start");
    expect(start?.params).toMatchObject({ film: "wspolpraca", wersja: "wspolpraca-v2-169.mp4" });
  });

  test("zmiana systemu (zamknięcie panelu) pauzuje jego film",async ({ page }) => {
    await przygotuj(page, true);
    await poHydratacji(page);
    await page.locator("#systemy").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await kliknijPokoj(page, "telefony");
    const wideoTelefonow = page.locator('[data-qa="panel-dzialu"][data-dzial="telefony"] video');
    await expect(wideoTelefonow).toBeVisible();
    await wideoTelefonow.evaluate((wideo) => {
      if (!(wideo instanceof HTMLVideoElement)) throw new Error("to nie jest video");
      Reflect.set(window, "__pauzy", 0);
      wideo.pause = () => {
        Reflect.set(window, "__pauzy", Number(Reflect.get(window, "__pauzy")) + 1);
      };
    });
    // „Inny system” zamyka panel (na telefonie jedyna droga do zmiany systemu); klik w inny pokój na desktopie ma ten sam skutek.
    await page.locator('[data-qa="panel-dzialu"]:visible [data-qa="inny-dzial"]').click();
    await expect(page.locator('[data-qa="panel-dzialu"]:visible')).toHaveCount(0);
    expect(await page.evaluate(() => Reflect.get(window, "__pauzy"))).toBeGreaterThanOrEqual(1);
  });
});
