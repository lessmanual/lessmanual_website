import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Sekcja po uwagach Bartka 01.12: film i trzy kroki zamiast osi 0-5 (tory My/Ty, trzy wejścia, pętla, półka
// systemów), trzy liczby zamiast akapitu dowodu, cztery kafle kosztu. Testy starej osi usunięte razem z nią;
// test prefillu z kafla Mapa AI przeszedł na link „Zacznij od Mapy AI”, który jest teraz jedyną drogą z prefillem.
const SEKCJA = "#wspolpraca";
const KROK = '[data-qa="krok-wspolpracy"]';
const KROK_FORM = '[data-qa="krok-formularza"]';

async function doSekcji(page: Page) {
  // Decyzja o cookies z góry: baner zgody nie zasłania przycisków pod obciążeniem całego zestawu.
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "cookie-consent",
      JSON.stringify({ wersja: "2026-11-11", czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
    );
  });
  await page.goto("/");
  await page.locator(SEKCJA).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  // Po skoku sekcja przejścia nad nami skraca się z 230 svh do pasa (ok. 1170 px) i strona kompensuje przewinięcie.
  // Bez czekania na ten stan dwa pomiary w jednym teście (film, potem kroki) trafiały przed i po skróceniu,
  // więc „kroki obok filmu” wychodziły z różnicą 1170 px, choć układ sekcji jest poprawny.
  await expect(page.locator('[data-qa="przejscie"]')).toHaveAttribute("data-tryb", "pas");
}

async function ramki(page: Page, selektor: string) {
  return page.locator(selektor).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height };
    }),
  );
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`współpraca ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("sekcja ma H2 i lead z tekstów v4, a strona nie przewija się w bok", async ({ page }) => {
      await doSekcji(page);
      await expect(page.locator(`${SEKCJA} h2`)).toHaveText(HOME_V4.wspolpraca.h2);
      await expect(page.locator(SEKCJA)).toContainText(HOME_V4.wspolpraca.lead);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test("trzy kroki widoczne, każdy z numerem, tytułem, zdaniem o nas i „Ty:”", async ({ page }) => {
      await doSekcji(page);
      const kroki = page.locator(KROK);
      await expect(kroki).toHaveCount(3);
      for (const [i, krok] of HOME_V4.wspolpraca.kroki.entries()) {
        const el = kroki.nth(i);
        await el.scrollIntoViewIfNeeded();
        await expect(el).toBeVisible();
        await expect(el.locator("h3")).toHaveText(krok.naglowek);
        await expect(el).toContainText(krok.my);
        await expect(el).toContainText(`${HOME_V4.wspolpraca.etykietaTy}: ${krok.ty}`);
      }
      // Krok 3 niesie zasadę opieki: jedna opłata do trzech systemów.
      await expect(kroki.nth(2)).toContainText(HOME_V4.wspolpraca.kroki[2].dopisek);
      // Tytuły kroków są duże (czytelne bez schematu): co najmniej 22 px.
      const px = await kroki.first().locator("h3").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(22);
    });

    test("bez starej osi: brak torów, wejść, pętli, półki i tekstu „stan na”", async ({ page }) => {
      await doSekcji(page);
      for (const qa of ["os-krokow", "krok-osi", "kafel-drogi", "luk-powrotu", "polka", "tor-my", "tor-ty"]) {
        await expect(page.locator(`${SEKCJA} [data-qa="${qa}"]`)).toHaveCount(0);
      }
      await expect(page.locator(SEKCJA)).not.toContainText(/stan na/i);
      await expect(page.locator(SEKCJA)).not.toContainText("znowu krok 2");
    });

    // Filmy od 14.12, do tego czasu bez martwego play (decyzja CTO 08.12): ramki filmu nie ma wcale.
    test("bez filmu: nie ma ramki ani przycisku play", async ({ page }) => {
      await doSekcji(page);
      await expect(page.locator('[data-qa="ramka-filmu-wspolpracy"]')).toHaveCount(0);
      await expect(page.locator('[data-qa="play-wspolpracy"]')).toHaveCount(0);
      await expect(page.locator(KROK)).toHaveCount(3);
    });

    if (telefon) {
      test("390: bez filmu kroki jeden pod drugim, bez poziomego przewijania", async ({ page }) => {
        await doSekcji(page);
        const kroki = await ramki(page, KROK);
        for (let i = 1; i < kroki.length; i++) expect(kroki[i].y).toBeGreaterThan(kroki[i - 1].y + kroki[i - 1].h - 1);
        const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        expect(szer).toBeLessThanOrEqual(okno);
      });
    } else {
      test("1440: bez filmu kroki w jednej kolumnie o czytelnej szerokości, od lewej krawędzi treści", async ({ page }) => {
        await doSekcji(page);
        const kroki = await ramki(page, KROK);
        const h2 = await ramki(page, "#wspolpraca-title");
        // Brak pustej kolumny po lewej: kroki zaczynają się tam, gdzie nagłówek sekcji.
        for (const k of kroki) {
          expect(Math.abs(k.x - h2[0].x)).toBeLessThan(4);
          expect(k.w).toBeGreaterThan(500);
          expect(k.w).toBeLessThanOrEqual(761);
        }
      });
    }

    test("trzy duże liczby z podpisami zamiast akapitu dowodu", async ({ page }) => {
      await doSekcji(page);
      const liczby = page.locator('[data-qa="liczba-dowodu"]');
      await expect(liczby).toHaveCount(3);
      for (const [i, d] of HOME_V4.wspolpraca.dowod.entries()) {
        await expect(liczby.nth(i)).toContainText(d.liczba);
        await expect(liczby.nth(i)).toContainText(d.podpis);
      }
      const px = await liczby.first().locator("span").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(48);
    });

    test("cztery kafle kosztu z kwotą lub hasłem; na 1440 w jednym rzędzie i równej wysokości", async ({ page }) => {
      await doSekcji(page);
      const kafle = page.locator('[data-qa="kafel-kosztu"]');
      await expect(kafle).toHaveCount(4);
      for (const [i, k] of HOME_V4.wspolpraca.ceny.kafle.entries()) {
        await expect(kafle.nth(i)).toContainText(k.nazwa);
        await expect(kafle.nth(i).locator("strong")).toHaveText(k.kwota);
        await expect(kafle.nth(i)).toContainText(k.opis);
      }
      const r = await ramki(page, '[data-qa="kafel-kosztu"]');
      if (!telefon) {
        for (const k of r) {
          expect(Math.abs(k.y - r[0].y)).toBeLessThan(2);
          expect(Math.abs(k.h - r[0].h)).toBeLessThan(2);
        }
      }
      // Kafle nic nie ucinają.
      const uciete = await kafle.evaluateAll((els) => els.some((el) => el.scrollWidth > el.clientWidth));
      expect(uciete).toBe(false);
    });

    test("jedyne kwoty w sekcji to 0 zł za rozmowę i 6 900 zł netto za Mapę AI", async ({ page }) => {
      await doSekcji(page);
      const tekst = await page.locator(SEKCJA).evaluate((el) => el.textContent ?? "");
      const kwoty = (tekst.match(/\d[\d\s ]*\s?zł/g) ?? []).map((k) => k.replace(/[\s ]+/g, " "));
      expect(kwoty).toEqual(["0 zł", "6 900 zł"]);
    });

    test("kafle Efekt i Dane i kod mają teksty z v4 i równą wysokość na 1440", async ({ page }) => {
      await doSekcji(page);
      const w = HOME_V4.wspolpraca;
      await expect(page.locator('[data-qa="karta-gwarancja"]')).toContainText(w.gwarancja.tekst);
      await expect(page.locator('[data-qa="karta-dane-kod"]')).toContainText(w.daneKod.tekst);
      if (!telefon) {
        const [g] = await ramki(page, '[data-qa="karta-gwarancja"]');
        const [d] = await ramki(page, '[data-qa="karta-dane-kod"]');
        expect(Math.abs(g.h - d.h)).toBeLessThan(2);
        expect(Math.abs(g.y - d.y)).toBeLessThan(2);
      }
    });

    test("link Gwarancji prowadzi do pytania o obietnicę w FAQ", async ({ page }) => {
      await doSekcji(page);
      const link = page.locator(`${SEKCJA} a`, { hasText: HOME_V4.wspolpraca.gwarancja.link });
      await expect(link).toHaveAttribute("href", "#pytanie-obietnica");
      await link.click();
      await expect(page.locator("details#pytanie-obietnica")).toHaveAttribute("open", "");
    });

    test("drobny druk pod kaflami prowadzi do pytania o płatność z ratami i pilotem", async ({ page }) => {
      await doSekcji(page);
      const link = page.locator(`${SEKCJA} a`, { hasText: HOME_V4.wspolpraca.ceny.drobnyDrukLink });
      await expect(link).toHaveAttribute("href", "#pytanie-platnosc");
      await link.click();
      const pytanie = page.locator("details#pytanie-platnosc");
      await expect(pytanie).toHaveAttribute("open", "");
      await expect(pytanie).toContainText("35% przy zamówieniu");
      await expect(pytanie).toContainText("szybkiego pilota");
    });

    // Od 01.12 pytanie o etap jest drugie z 6, a formularz nie ma ekranu „Zaczynamy”.
    test("link Zacznij od Mapy AI prowadzi do formularza z zaznaczoną odpowiedzią Nie wiem, od czego zacząć w pytaniu o etap", async ({
      page,
    }) => {
      await doSekcji(page);
      const link = page.locator('[data-qa="link-mapa-ai"]');
      await expect(link).toHaveText(HOME_V4.wspolpraca.mapaLink);
      await expect(link).toHaveAttribute("href", "/?droga=B#formularz");
      // Cele linków stopki „Mapa AI firmy” i „Szybki pilot” zostają w sekcji.
      await expect(link).toHaveAttribute("id", "wejscie-mapa");
      await expect(page.locator(`${SEKCJA} #wejscie-pilot`)).toHaveCount(1);
      await link.click();
      await expect(page.locator("#formularz")).toBeInViewport();
      await expect(page.locator("#formularz-title")).toBeFocused();
      const bol = page.locator(`${KROK_FORM}[data-krok="bol"]`);
      await expect(bol).toBeVisible({ timeout: 15000 });
      await bol.locator("label").first().click();
      await bol.getByRole("button", { name: /Dalej/ }).click();
      await expect(page.locator(`${KROK_FORM}[data-krok="etap"]`)).toBeVisible();
      await expect(page.getByLabel("Nie wiem, od czego zacząć")).toBeChecked();
    });
  });
}
