import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Sekcja Współpraca to suwak etapów z Bzykiem (wariant C, wybrany przez Bartka 08.12): trzy zakładki, jeden etap
// naraz. Cen w sekcji nie ma (decyzja Bartka 08.12: bez cennika jawnego).
const SEKCJA = "#wspolpraca";
const PANEL = '[data-qa="krok-wspolpracy"]';
const ZAKLADKA = `${SEKCJA} [role="tab"]`;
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
  // Po skoku sekcja przejścia nad nami skraca się z 230 svh do pasa i strona kompensuje przewinięcie.
  await expect(page.locator('[data-qa="przejscie"]')).toHaveAttribute("data-tryb", "pas");
}

// Tylko jeden panel jest widoczny: zwraca numer etapu z jego atrybutu.
async function widocznyEtap(page: Page): Promise<number> {
  const widoczne = page.locator(`${PANEL}:visible`);
  await expect(widoczne).toHaveCount(1);
  return Number(await widoczne.getAttribute("data-nr"));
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

    test("trzy zakładki etapów, na starcie aktywny etap 1 z tytułem, zdaniem o nas i „Ty:”", async ({ page }) => {
      await doSekcji(page);
      const zakladki = page.locator(ZAKLADKA);
      await expect(zakladki).toHaveCount(3);
      await expect(page.locator(`${SEKCJA} [role="tablist"]`)).toHaveAccessibleName("Etapy współpracy");
      await expect(zakladki.nth(0)).toHaveAttribute("aria-selected", "true");
      expect(await widocznyEtap(page)).toBe(1);
      const krok = HOME_V4.wspolpraca.kroki[0];
      const panel = page.locator(`${PANEL}:visible`);
      await expect(panel.locator("h3")).toHaveText(krok.naglowek);
      await expect(panel).toContainText(krok.my);
      await expect(panel).toContainText(krok.ty);
      // Tytuł etapu jest duży (czytelny bez schematu): co najmniej 22 px.
      const px = await panel.locator("h3").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(22);
    });

    test("klik w zakładkę przełącza etap i pokazuje jego teksty; tylko jeden panel widoczny", async ({ page }) => {
      await doSekcji(page);
      const zakladki = page.locator(ZAKLADKA);
      for (const nr of [2, 3, 1] as const) {
        await zakladki.nth(nr - 1).click();
        await expect(zakladki.nth(nr - 1)).toHaveAttribute("aria-selected", "true");
        expect(await widocznyEtap(page)).toBe(nr);
        const krok = HOME_V4.wspolpraca.kroki[nr - 1];
        const panel = page.locator(`${PANEL}:visible`);
        await expect(panel.locator("h3")).toHaveText(krok.naglowek);
        await expect(panel).toContainText(krok.my);
        // Pozostałe zakładki nie są zaznaczone, a tabindex prowadzi tylko do aktywnej (wzorzec zakładek).
        for (const inne of [1, 2, 3].filter((n) => n !== nr)) {
          await expect(zakladki.nth(inne - 1)).toHaveAttribute("aria-selected", "false");
          await expect(zakladki.nth(inne - 1)).toHaveAttribute("tabindex", "-1");
        }
      }
    });

    test("etap 3 niesie zasadę opieki: jedna opłata do trzech systemów", async ({ page }) => {
      await doSekcji(page);
      await page.locator(ZAKLADKA).nth(2).click();
      const dopisek = HOME_V4.wspolpraca.kroki[2].dopisek;
      if (dopisek === null) throw new Error("Krok 3 ma mieć dopisek o opiece");
      await expect(page.locator(`${PANEL}:visible`)).toContainText(dopisek);
    });

    test("strzałki, Home i End zmieniają etap i przenoszą fokus, z zawijaniem na krańcach", async ({ page }) => {
      await doSekcji(page);
      const zakladki = page.locator(ZAKLADKA);
      await zakladki.nth(0).focus();
      await page.keyboard.press("ArrowRight");
      await expect(zakladki.nth(1)).toBeFocused();
      expect(await widocznyEtap(page)).toBe(2);
      await page.keyboard.press("ArrowDown");
      await expect(zakladki.nth(2)).toBeFocused();
      expect(await widocznyEtap(page)).toBe(3);
      // Za ostatnim etapem wraca na pierwszy.
      await page.keyboard.press("ArrowRight");
      expect(await widocznyEtap(page)).toBe(1);
      // Przed pierwszym skacze na ostatni.
      await page.keyboard.press("ArrowLeft");
      expect(await widocznyEtap(page)).toBe(3);
      await page.keyboard.press("ArrowUp");
      expect(await widocznyEtap(page)).toBe(2);
      await page.keyboard.press("Home");
      await expect(zakladki.nth(0)).toBeFocused();
      expect(await widocznyEtap(page)).toBe(1);
      await page.keyboard.press("End");
      await expect(zakladki.nth(2)).toBeFocused();
      expect(await widocznyEtap(page)).toBe(3);
    });

    test("bez starej osi, kafli kosztu i drobnego druku z cenami", async ({ page }) => {
      await doSekcji(page);
      for (const qa of ["os-krokow", "krok-osi", "kafel-drogi", "luk-powrotu", "polka", "tor-my", "tor-ty", "koszty", "kafel-kosztu", "drobny-druk-kosztow"]) {
        await expect(page.locator(`${SEKCJA} [data-qa="${qa}"]`)).toHaveCount(0);
      }
      await expect(page.locator(SEKCJA)).not.toContainText(/stan na/i);
      await expect(page.locator(SEKCJA)).not.toContainText("Ile to kosztuje");
      // Żadnej kwoty w sekcji.
      const tekst = await page.locator(SEKCJA).evaluate((el) => el.textContent ?? "");
      expect(tekst).not.toMatch(/\d\s*(zł|PLN)/);
    });

    test("dwie duże liczby z podpisami: 9 systemów i 8 firm, bez „2 w budowie”", async ({ page }) => {
      await doSekcji(page);
      const liczby = page.locator('[data-qa="liczba-dowodu"]');
      await expect(liczby).toHaveCount(2);
      await liczby.first().scrollIntoViewIfNeeded();
      for (const [i, d] of HOME_V4.wspolpraca.dowod.entries()) {
        await expect(liczby.nth(i)).toContainText(d.liczba);
        await expect(liczby.nth(i)).toContainText(d.podpis);
      }
      await expect(page.locator(SEKCJA)).not.toContainText(/w budowie|kolejne systemy budujemy/i);
      const px = await liczby.first().locator("span").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(48);
    });

    test("kafle Efekt i Dane i kod mają teksty z v4", async ({ page }) => {
      await doSekcji(page);
      const w = HOME_V4.wspolpraca;
      await expect(page.locator('[data-qa="karta-gwarancja"]')).toContainText(w.gwarancja.tekst);
      await expect(page.locator('[data-qa="karta-dane-kod"]')).toContainText(w.daneKod.tekst);
      if (!telefon) {
        const wys = await page
          .locator('[data-qa="karta-gwarancja"], [data-qa="karta-dane-kod"]')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
        expect(Math.abs(wys[0] - wys[1])).toBeLessThan(2);
      }
    });

    test("link Gwarancji prowadzi do pytania o obietnicę w FAQ", async ({ page }) => {
      await doSekcji(page);
      const link = page.locator(`${SEKCJA} a`, { hasText: HOME_V4.wspolpraca.gwarancja.link });
      await expect(link).toHaveAttribute("href", "#pytanie-obietnica");
      await link.click();
      await expect(page.locator("details#pytanie-obietnica")).toHaveAttribute("open", "");
    });

    // Od 01.12 pytanie o etap jest drugie z 6, a formularz nie ma ekranu „Zaczynamy”.
    test("link Zacznij od Mapy AI prowadzi do formularza z zaznaczoną odpowiedzią Nie wiem, od czego zacząć w pytaniu o etap", async ({
      page,
    }) => {
      await doSekcji(page);
      const link = page.locator('[data-qa="link-mapa-ai"]');
      await expect(link).toHaveText(HOME_V4.wspolpraca.mapaLink);
      await expect(link).toHaveAttribute("href", "/?droga=B#formularz");
      // Cel linku stopki „Mapa AI firmy”.
      await expect(link).toHaveAttribute("id", "wejscie-mapa");
      await link.click();
      await expect(page.locator("#formularz")).toBeInViewport();
      await expect(page.locator("#formularz-title")).toBeFocused();
      const bol = page.locator(`${KROK_FORM}[data-krok="bol"]`);
      await expect(bol).toBeVisible({ timeout: 15000 });
      await bol.locator("label").first().click();
      await bol.getByRole("button", { name: /Dalej/ }).click();
      // Od 08.12 etap jest 4. z 7 pytań: rolę i wielkość klikamy po drodze.
      const rola = page.locator(`${KROK_FORM}[data-krok="rola"]`);
      await rola.locator("label", { hasText: /^\s*Właściciel albo prezes\s*$/ }).click();
      const wielkosc = page.locator(`${KROK_FORM}[data-krok="wielkosc"]`);
      await wielkosc.locator("label", { hasText: /^\s*10-30\s*$/ }).click();
      await expect(page.locator(`${KROK_FORM}[data-krok="etap"]`)).toBeVisible();
      await expect(page.getByLabel("Nie wiem, od czego zacząć")).toBeChecked();
    });
  });
}
