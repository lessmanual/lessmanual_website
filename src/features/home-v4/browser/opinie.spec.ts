import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";
import { FLAGI_TRESCI } from "../../../content/flagi-tresci";
import { KLUCZ_ZGODY_COOKIES, WERSJA_ZGODY_COOKIES } from "../../../lib/consent";

// Decyzja o cookies zapisana przed wejściem. Bez niej baner zasłania „Czytaj dalej” w drugiej karcie,
// a Playwright, szukając odsłoniętego miejsca do kliknięcia, przewija rząd w bok (fałszywy „przeskok” 30.11).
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

const SEKCJA = "section#opinie";
const RZAD = `${SEKCJA} [data-qa="opinie-rzad"]`;
const KARTA = `${RZAD} [data-qa="opinia"]`;

async function doRzedu(page: Page) {
  await page.goto("/");
  await expect(page.locator(RZAD)).toBeAttached();
  await page.locator(SEKCJA).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`opinie ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("karty w kolejności z tekstów (7, a bez referencji 6), każda w wyglądzie swojego źródła", async ({ page }) => {
      await doRzedu(page);
      await expect(page.locator(`${SEKCJA} h2`)).toHaveText(HOME_V4.opinie.h2);
      const zrodla = await page.locator(KARTA).evaluateAll((els) => els.map((el) => el.getAttribute("data-zrodlo")));
      expect(zrodla).toEqual(
        FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA
          ? ["linkedin", "google", "google", "google", "referencja", "google", "google"]
          : ["linkedin", "google", "google", "google", "google", "google"],
      );
      expect(zrodla).toEqual(HOME_V4.opinie.karty.map((k) => k.zrodlo));
      // Kolejność z tekstów: pierwsza karta zaczyna się od tekstu pierwszej opinii.
      const pierwsza = HOME_V4.opinie.karty[0];
      if (pierwsza?.zrodlo === "google") {
        await expect(page.locator(KARTA).first()).toContainText(pierwsza.tekst.slice(0, 40));
      }
    });

    test("strona nie przewija się w bok", async ({ page }) => {
      await doRzedu(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    // Uwaga Bartka 30.11: opinie w szeryfie 22-26 px wyglądały jak ściana kursywy. Teraz jak w Google:
    // zwykły bezszeryfowy krój 16-17 px, imię, gwiazdki z podpisem „Opinia Google”, tekst skrócony do 5 linii.
    test("opinie w wyglądzie Google: bezszeryfowy krój 16-17 px, imię, podpis źródła, gwiazdki tylko u Google", async ({
      page,
    }) => {
      await doRzedu(page);
      const tabliczka = page.locator(`${SEKCJA} [data-qa="opinie-tabliczka"]`);
      const [ocena = "", ...reszta] = HOME_V4.opinie.tabliczka.split(" ");
      await expect(tabliczka).toContainText(ocena);
      await expect(tabliczka).toContainText(reszta.join(" "));
      const kroje = await page.locator(`${KARTA} [data-qa="opinia-tekst"]`).evaluateAll((els) =>
        els.map((el) => {
          const s = getComputedStyle(el);
          return { rodzina: s.fontFamily, styl: s.fontStyle, rozmiar: parseFloat(s.fontSize) };
        }),
      );
      expect(kroje).toHaveLength(HOME_V4.opinie.karty.length);
      for (const k of kroje) {
        expect(k.rodzina).not.toContain("Instrument");
        expect(k.styl).toBe("normal");
        expect(k.rozmiar).toBeGreaterThanOrEqual(16);
        expect(k.rozmiar).toBeLessThanOrEqual(17);
      }
      const google = page.locator(`${KARTA}[data-zrodlo="google"]`);
      await expect(google.first()).toContainText("Opinia Google");
      await expect(google.first().locator('[role="img"]')).toHaveCount(1);
      // Gwiazdki są ikonami, więc w napisie podpisu nie ma „★★★★★”.
      await expect(google.first()).not.toContainText("★");
      await expect(page.locator(`${KARTA}[data-zrodlo="linkedin"]`)).toContainText("Rekomendacja na LinkedIn");
      await expect(page.locator(`${KARTA}[data-zrodlo="linkedin"] [role="img"]`)).toHaveCount(0);
    });

    test("długa opinia skrócona do 5 linii, „Czytaj dalej” rozwija ją w miejscu, karty zwinięte równej wysokości", async ({
      page,
    }) => {
      await zDecyzjaOCookies(page);
      await doRzedu(page);
      // Pierwsza w rzędzie jest krótka rekomendacja Arka (bez skrótu), więc bierzemy pierwszą długą opinię.
      // Stały indeks (nth), nie filtr: filtr liczy się na nowo po kliknięciu i mógłby wskazać inną kartę.
      const nrKarty = await page
        .locator(KARTA)
        .evaluateAll((els) => els.findIndex((el) => el.querySelector('[data-qa="opinia-czytaj-dalej"]') !== null));
      const pierwsza = page.locator(KARTA).nth(nrKarty);
      const tekst = pierwsza.locator('[data-qa="opinia-tekst"]');
      const czytaj = pierwsza.locator('[data-qa="opinia-czytaj-dalej"]');
      await expect(czytaj).toHaveText("Czytaj dalej");
      await expect(czytaj).toHaveAttribute("aria-expanded", "false");
      const linie = await tekst.evaluate((el) => {
        const s = getComputedStyle(el);
        return Math.round(el.clientHeight / parseFloat(s.lineHeight));
      });
      expect(linie).toBe(5);
      expect(await tekst.evaluate((el) => el.scrollHeight > el.clientHeight + 1)).toBe(true);
      const wysokosci = await page
        .locator(RZAD)
        .evaluate((el) => Array.from(el.children).map((k) => Math.round(k.getBoundingClientRect().height)));
      expect(new Set(wysokosci).size).toBe(1);
      // Numer rozwijanej karty w rzędzie (dziecko rzędu, w którym siedzi karta).
      const nr = await page.locator(RZAD).evaluate((rzad) => {
        const dzieci = Array.from(rzad.children);
        return dzieci.findIndex((d) => d.querySelector('[data-qa="opinia-czytaj-dalej"]') !== null);
      });
      expect(nr).toBeGreaterThanOrEqual(0);
      // Karta nie musi być pierwsza w rzędzie; przed pomiarem przewijamy ją do widoku tak jak click(),
      // żeby test mierzył przesunięcie od rozwinięcia, a nie od automatycznego przewinięcia Playwrighta.
      // Na 390 druga karta wystaje za ekran: użytkownik najpierw przesuwa rząd do niej, test robi to samo.
      await pierwsza.evaluate((el) => el.scrollIntoView({ inline: "start", block: "nearest", behavior: "instant" }));
      await page.waitForTimeout(300);
      const xPrzed = (await pierwsza.boundingBox())?.x;
      await czytaj.click();
      await expect(czytaj).toHaveAttribute("aria-expanded", "true");
      await expect(czytaj).toHaveText("Zwiń");
      expect(await tekst.evaluate((el) => el.scrollHeight > el.clientHeight + 1)).toBe(false);
      // W miejscu: karta nie przesuwa się w bok, a rząd nie przewija się do innej karty.
      expect((await pierwsza.boundingBox())?.x).toBe(xPrzed);
      // Rozwinięta karta rośnie sama; sąsiednie zostają w wysokości kart zwiniętych (wyrównanie do góry).
      await expect
        .poll(() =>
          page
            .locator(RZAD)
            .evaluate((el) => Array.from(el.children).map((k) => Math.round(k.getBoundingClientRect().height))),
        )
        .toEqual(wysokosci.map((h, i) => (i === nr ? expect.any(Number) : h)));
      const poRozwinieciu = await page
        .locator(RZAD)
        .evaluate((el, n) => Math.round(el.children[n]?.getBoundingClientRect().height ?? 0), nr);
      expect(poRozwinieciu).toBeGreaterThan(wysokosci[nr] ?? 0);
      await czytaj.click();
      await expect(czytaj).toHaveAttribute("aria-expanded", "false");
    });

    if (telefon) {
      test("390: rząd przewija się w bok w swoim kontenerze, karta ma 88% szerokości", async ({ page }) => {
        await doRzedu(page);
        const m = await page.locator(RZAD).evaluate((el) => ({
          szer: el.scrollWidth,
          klient: el.clientWidth,
          kartaW: el.firstElementChild?.getBoundingClientRect().width ?? 0,
          snap: getComputedStyle(el).scrollSnapType,
        }));
        expect(m.szer).toBeGreaterThan(m.klient);
        expect(m.snap).toContain("x");
        expect(m.kartaW / m.klient).toBeGreaterThan(0.84);
        expect(m.kartaW / m.klient).toBeLessThan(0.92);
        await expect(page.locator(`${SEKCJA} [data-qa="opinie-nastepna"]`)).toBeHidden();
      });
    } else {
      test("1440: trzy karty w całości widoczne, strzałka przesuwa o jedną", async ({ page }) => {
        await doRzedu(page);
        const widoczne = async () =>
          page.locator(RZAD).evaluate((rzad) => {
            const r = rzad.getBoundingClientRect();
            return Array.from(rzad.children).filter((k) => {
              const b = k.getBoundingClientRect();
              return b.left >= r.left - 1 && b.right <= r.right + 1;
            }).length;
          });
        expect(await widoczne()).toBe(3);
        const poprzednia = page.locator(`${SEKCJA} [data-qa="opinie-poprzednia"]`);
        const nastepna = page.locator(`${SEKCJA} [data-qa="opinie-nastepna"]`);
        await expect(poprzednia).toHaveAttribute("aria-disabled", "true");
        const krok = await page.locator(KARTA).evaluateAll((els) => {
          const a = els[0]?.getBoundingClientRect();
          const b = els[1]?.getBoundingClientRect();
          return a && b ? b.left - a.left : 0;
        });
        await nastepna.click();
        await expect.poll(async () => Math.round(await page.locator(RZAD).evaluate((el) => el.scrollLeft))).toBe(
          Math.round(krok),
        );
        await expect(poprzednia).toHaveAttribute("aria-disabled", "false");
        // Na końcu strzałka jest aria-disabled, nie disabled, więc fokus nie ginie.
        for (let i = 0; i < 6; i++) await nastepna.click();
        await expect(nastepna).toHaveAttribute("aria-disabled", "true");
        // toBeEnabled liczy aria-disabled jako wyłączenie, więc sprawdzamy brak natywnego atrybutu.
        expect(await nastepna.evaluate((el) => el.hasAttribute("disabled"))).toBe(false);
      });
    }
  });
}
