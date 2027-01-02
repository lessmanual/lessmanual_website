import { expect, test, type Page } from "@playwright/test";
import { BLOG_MOST } from "../../../content/blog-most";
import { bezTwardychSpacji } from "../../../lib/twarde-spacje";
import { WPISY_KOSZTOWE } from "../../../lib/blog-koszty";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// PLAN-X10 pkt 7: na końcu wpisów o kosztach stoi most do oferty (system u klienta, film, cena, przyciski), a zwykłe
// wpisy go nie mają. Wpisy pochodzą z Supabase, więc serwer dev dostaje publiczne zmienne Supabase (z_env.py).

const MOST = '[data-qa="blog-most"]';

async function zDecyzjaOCookies(page: Page, analityczne = false) {
  await page.addInitScript(
    ({ klucz, wersja, analityczne }) => {
      window.localStorage.setItem(
        klucz,
        JSON.stringify({ wersja, czas: new Date().toISOString(), analityczne, kalendarz: false }),
      );
    },
    { klucz: KLUCZ_ZGODY_COOKIES, wersja: WERSJA_ZGODY_COOKIES, analityczne },
  );
}

async function otworzWpisKosztowy(page: Page, analityczne = false): Promise<string> {
  await zDecyzjaOCookies(page, analityczne);
  // Sprawdzenie bez otwierania karty: wejście na wpis, którego jeszcze nie ma w bazie (nowy adres przed zmianą slugu
  // w godzinie 0, 13.12), zapisałoby 404 jako pierwszą stronę sesji i test źródła porównywałby zły adres.
  for (const slug of WPISY_KOSZTOWE) {
    const proba = await page.request.get(`/blog/${slug}`, { maxRedirects: 0 });
    if (proba.status() !== 200) continue;
    await page.goto(`/blog/${slug}`);
    return slug;
  }
  throw new Error("Żaden wpis kosztowy nie otwiera się lokalnie (brak zmiennych Supabase albo wpisu).");
}

// Pierwszy zwykły wpis z listy bloga: link `/blog/<slug>` spoza wpisów kosztowych.
async function otworzZwyklyWpis(page: Page): Promise<string> {
  await zDecyzjaOCookies(page);
  await page.goto("/blog");
  const hrefy = await page.locator('main a[href^="/blog/"]').evaluateAll((linki) =>
    linki.flatMap((link) => {
      const href = link.getAttribute("href");
      return href === null ? [] : [href];
    }),
  );
  const zwykly = hrefy.find((href) => /^\/blog\/[a-z0-9-]+$/.test(href) && !WPISY_KOSZTOWE.some((slug) => href === `/blog/${slug}`));
  if (zwykly === undefined) throw new Error("Brak zwykłego wpisu na liście bloga.");
  await page.goto(zwykly);
  return zwykly;
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1280, height: 900 },
]) {
  test.describe(`most z bloga ${vp.width}`, () => {
    test.use({ viewport: vp });

    test("wpis kosztowy ma most: H2, plakietkę, film, dwa akapity i przyciski; stare aside zniknęło", async ({ page }) => {
      await otworzWpisKosztowy(page);
      const most = page.locator(MOST);
      await expect(most).toHaveCount(1);
      await expect(most.getByRole("heading", { level: 2, name: BLOG_MOST.h2 })).toBeVisible();
      await expect(most).toHaveAttribute("aria-labelledby", "blog-most");
      await expect(page.locator('[data-qa="blog-systemy"]')).toHaveCount(0);

      await expect(most.locator('[data-qa="blog-most-plakietka"]')).toHaveText(bezTwardychSpacji(BLOG_MOST.plakietka), {
        useInnerText: true,
      });
      const tekst = bezTwardychSpacji((await most.innerText()).replace(/\s+/g, " "));
      expect(tekst).toContain("System odbiera dokumenty wysłane mailem, odczytuje z nich dane i wpisuje je tam, gdzie pracuje Twój zespół.");
      expect(tekst).toContain("od kwietnia do grudnia 2026 system wpisał 330 dokumentów przyjęcia (1 019 pozycji).");
      expect(tekst).toContain(
        "Pierwszy system zwykle kosztuje od kilkunastu tys. zł netto. Cenę dla Twojej firmy dostajesz na piśmie po rozmowie.",
      );

      const wideo = most.locator("video");
      await expect(wideo).toHaveCount(1);
      await expect(wideo).toHaveAttribute("preload", "none");
      await expect(wideo).toHaveAttribute("src", "/wideo/systemy/logistyka/logistyka-v2-169.mp4");
      await expect(wideo).not.toHaveAttribute("autoplay", /.*/);
      await expect(wideo).not.toHaveAttribute("poster", /.*/);
      const napisy = wideo.locator('track[kind="captions"]');
      await expect(napisy).toHaveAttribute("srclang", "pl");
      await expect(napisy).toHaveAttribute("src", "/wideo/systemy/logistyka/logistyka-v2.vtt");
      // Plakat to obraz Next (leniwy), a nie atrybut `poster`.
      await expect(most.locator("img").first()).toHaveAttribute("src", /_next\/image/);

      await expect(most.locator('[data-qa="blog-most-formularz"]')).toHaveAttribute("href", "/#formularz");
      await expect(most.locator('[data-qa="blog-most-formularz"]')).toHaveText("Umów rozmowę z Bartkiem");
      await expect(most.locator('[data-qa="blog-most-systemy"]')).toHaveAttribute("href", "/systemy");
      await expect(most.locator('[data-qa="blog-most-systemy"]')).toHaveText("Zobacz wszystkie systemy");
    });

    test("ogólne „Umów rozmowę” zostaje pod mostem", async ({ page }) => {
      await otworzWpisKosztowy(page);
      const cta = page.locator('aside[aria-labelledby="blog-cta"]');
      await expect(cta).toHaveCount(1);
      const polozenia = await Promise.all([page.locator(MOST).boundingBox(), cta.boundingBox()]);
      expect(polozenia[0]?.y ?? 0).toBeLessThan(polozenia[1]?.y ?? 0);
    });

    test("zwykły wpis nie ma mostu, a ma ogólne „Umów rozmowę”", async ({ page }) => {
      await otworzZwyklyWpis(page);
      await expect(page.locator(MOST)).toHaveCount(0);
      await expect(page.locator('aside[aria-labelledby="blog-cta"]')).toHaveCount(1);
    });

    test("klik wysyła blog_most_klik ze slugiem i celem, a pierwsza ścieżka zostaje w karcie", async ({ page }) => {
      await page.addInitScript(() => {
        const zdarzenia: unknown[][] = [];
        Reflect.set(window, "__zdarzenia", zdarzenia);
        window.gtag = (...args: unknown[]) => {
          zdarzenia.push(args);
        };
      });
      // Pierwsza ścieżka trafia do karty tylko po zgodzie analitycznej (Polityka cookies § 4.1); GA się nie pobiera.
      await page.route(/googletagmanager\.com|google-analytics\.com/, (trasa) => trasa.abort());
      const slug = await otworzWpisKosztowy(page, true);
      await page.waitForFunction(() => window.sessionStorage.getItem("lm_zrodlo_wejscia") !== null);
      const zapisane = await page.evaluate(() => window.sessionStorage.getItem("lm_zrodlo_wejscia"));
      expect(zapisane).toContain(`"strona_wejscia":"/blog/${slug}"`);

      // Zatrzymujemy nawigację, żeby odczytać zdarzenie z tej samej strony.
      await page.evaluate(() => {
        document.addEventListener("click", (zdarzenie) => zdarzenie.preventDefault(), { capture: false });
      });
      await page.locator('[data-qa="blog-most-formularz"]').click();
      await page.locator('[data-qa="blog-most-systemy"]').click();
      // Inne zdarzenia (np. web_vitals) też trafiają do gtag, więc patrzymy tylko na te z mostu.
      const zdarzenia = await page.evaluate(() =>
        (Reflect.get(window, "__zdarzenia") as unknown[][]).filter((wpis) => wpis[1] === "blog_most_klik"),
      );
      expect(zdarzenia).toEqual([
        ["event", "blog_most_klik", { wpis: slug, cel: "formularz" }],
        ["event", "blog_most_klik", { wpis: slug, cel: "systemy" }],
      ]);
    });

    test("zrzut ekranu mostu", async ({ page }, info) => {
      await otworzWpisKosztowy(page);
      await page.locator(MOST).scrollIntoViewIfNeeded();
      await page.locator(MOST).screenshot({
        path: `/private/tmp/claude-501/-Users-bartlomiejchudzik-Documents-AI-OS/840a670b-4698-4510-95aa-74d6b5743581/scratchpad/most-${vp.width}.png`,
      });
      expect(info.project.name).toBeTruthy();
    });
  });
}
