import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Sekcja Współpraca: trzy kroki widoczne naraz (09.12, uwaga Bartka o poważnym wyglądzie strony; wcześniej suwak
// z Bzykiem i zakładkami). Cen w sekcji nie ma (decyzja Bartka 08.12: bez cennika jawnego).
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
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 768, height: 1000 },
  { width: 1024, height: 900 },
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

    test("trzy kroki widoczne naraz, każdy z tytułem, zdaniem „My” i „Ty”; bez zakładek", async ({ page }) => {
      await doSekcji(page);
      const kroki = page.locator(KROK);
      await expect(kroki).toHaveCount(3);
      await expect(page.locator(`${SEKCJA} [role="tab"], ${SEKCJA} [role="tablist"]`)).toHaveCount(0);
      for (const [i, krok] of HOME_V4.wspolpraca.kroki.entries()) {
        const el = kroki.nth(i);
        await expect(el).toBeVisible();
        await expect(el.locator("h3")).toHaveText(krok.naglowek);
        await expect(el).toContainText(krok.my);
        await expect(el).toContainText(krok.ty);
      }
      // Tytuł kroku jest duży (czytelny bez schematu): co najmniej 22 px.
      const px = await kroki.first().locator("h3").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(22);
    });

    test("układ kroków: od 1024 px trzy kolumny obok siebie, niżej jeden pod drugim", async ({ page }) => {
      await doSekcji(page);
      const ramki = await page.locator(KROK).evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, y: r.y };
        }),
      );
      if (vp.width < 1024) {
        expect(ramki[1].y).toBeGreaterThan(ramki[0].y);
        expect(ramki[2].y).toBeGreaterThan(ramki[1].y);
        expect(Math.abs(ramki[1].x - ramki[0].x)).toBeLessThan(2);
      } else {
        expect(Math.abs(ramki[1].y - ramki[0].y)).toBeLessThan(2);
        expect(Math.abs(ramki[2].y - ramki[0].y)).toBeLessThan(2);
        expect(ramki[1].x).toBeGreaterThan(ramki[0].x + 100);
        expect(ramki[2].x).toBeGreaterThan(ramki[1].x + 100);
      }
    });

    test("krok 3 niesie zasadę opieki: jedna opłata do trzech systemów", async ({ page }) => {
      await doSekcji(page);
      const dopisek = HOME_V4.wspolpraca.kroki[2].dopisek;
      if (dopisek === null) throw new Error("Krok 3 ma mieć dopisek o opiece");
      await expect(page.locator(KROK).nth(2)).toContainText(dopisek);
    });

    // Audyt 09.12 i uwaga Bartka o poważnym wyglądzie: bez pustej ramki „Film wkrótce”, dopóki filmu nie ma.
    test("bez filmu nie ma ramki „Film wkrótce” ani pustego miejsca po niej", async ({ page }) => {
      await doSekcji(page);
      if (HOME_V4.wspolpraca.film.plik === null) {
        await expect(page.locator(SEKCJA)).not.toContainText(/film wkrótce/i);
        await expect(page.locator(`${SEKCJA} [data-qa="film-ramka"], ${SEKCJA} video`)).toHaveCount(0);
      } else {
        await expect(page.locator(`${SEKCJA} video`)).toHaveCount(1);
      }
    });

    // 10.12: film „Jak wygląda współpraca” stoi pod wstępem i nad trzema krokami, startuje dopiero po kliknięciu
    // i ma rozwijaną transkrypcję lektora (ta sama treść co w VideoObject).
    test("film współpracy: nad krokami, start po kliknięciu, „Co mówi lektor” z transkrypcją", async ({ page }) => {
      await doSekcji(page);
      const film = page.locator(`${SEKCJA} [data-qa="film-ramka"]`);
      await expect(film).toHaveCount(1);
      const [yFilmu, yKroku] = await Promise.all([
        film.evaluate((el) => el.getBoundingClientRect().y),
        page.locator(KROK).first().evaluate((el) => el.getBoundingClientRect().y),
      ]);
      expect(yFilmu).toBeLessThan(yKroku);
      const wideo = film.locator("video");
      await expect(wideo).toHaveAttribute("preload", "none");
      expect(await wideo.evaluate((el) => el instanceof HTMLVideoElement && el.controls)).toBe(false);
      await film.locator('[data-qa="odtworz"]').click();
      expect(await wideo.evaluate((el) => el instanceof HTMLVideoElement && el.controls)).toBe(true);
      const transkrypcja = page.locator(`${SEKCJA} [data-qa="transkrypcja"]`);
      await expect(transkrypcja.locator("summary")).toHaveText(HOME_V4.dzialy.panel.transkrypcja);
      await transkrypcja.locator("summary").click();
      await expect(transkrypcja.locator("p")).toContainText("Oddajesz komuś proces w firmie");
      // Plakietka „Działa u klientów” nie należy do tego filmu: to wzory dokumentów.
      await expect(page.locator(SEKCJA)).not.toContainText(/działa u klientów/i);
    });

    // QA 10.12: plakietka wypalona w kadrze ma na telefonie ok. 5 px wysokości. Ta sama informacja stoi więc nad
    // filmem jako tekst strony, czytelna na każdej szerokości i widoczna dla czytników ekranu.
    test("nad filmem współpracy stoi czytelna plakietka „Wzory dokumentów, dane przykładowe”", async ({ page }) => {
      await doSekcji(page);
      const plakietka = page.locator(`${SEKCJA} [data-qa="plakietka-filmu-wspolpracy"]`);
      await expect(plakietka).toHaveText(HOME_V4.wspolpraca.film.plakietka);
      await expect(plakietka).toBeVisible();
      const rozmiar = await plakietka.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(rozmiar).toBeGreaterThanOrEqual(14);
      const [yPlakietki, yFilmu] = await Promise.all([
        plakietka.evaluate((el) => el.getBoundingClientRect().bottom),
        page.locator(`${SEKCJA} [data-qa="film-ramka"]`).evaluate((el) => el.getBoundingClientRect().y),
      ]);
      expect(yPlakietki).toBeLessThanOrEqual(yFilmu);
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

    test("dwie duże liczby z podpisami, bez rzędów kropek; od 768 px obok siebie", async ({ page }) => {
      await doSekcji(page);
      const liczby = page.locator('[data-qa="liczba-dowodu"]');
      await expect(liczby).toHaveCount(2);
      await liczby.first().scrollIntoViewIfNeeded();
      for (const [i, d] of HOME_V4.wspolpraca.dowod.entries()) {
        await expect(liczby.nth(i)).toContainText(d.liczba);
        await expect(liczby.nth(i)).toContainText(d.podpis);
      }
      await expect(page.locator(SEKCJA)).not.toContainText(/w budowie|kolejne systemy budujemy/i);
      await expect(liczby.first().locator("i")).toHaveCount(0);
      const px = await liczby.first().locator("span").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(48);
      const y = await liczby.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().y));
      if (telefon) expect(y[1]).toBeGreaterThan(y[0]);
      else expect(Math.abs(y[1] - y[0])).toBeLessThan(2);
    });

    test("kafle Efekt i Dane i kod mają teksty z v4", async ({ page }) => {
      await doSekcji(page);
      const w = HOME_V4.wspolpraca;
      await expect(page.locator('[data-qa="karta-gwarancja"]')).toContainText(w.gwarancja.tekst);
      await expect(page.locator('[data-qa="karta-dane-kod"]')).toContainText(w.daneKod.tekst);
      if (vp.width >= 768) {
        const wys = await page
          .locator('[data-qa="karta-gwarancja"], [data-qa="karta-dane-kod"]')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
        expect(Math.abs(wys[0] - wys[1])).toBeLessThan(2);
      }
    });

    test("cele dotyku linków sekcji mają co najmniej 44 px, a link Mapy AI stoi na środku", async ({ page }) => {
      await doSekcji(page);
      for (const sel of ['a[href="#pytanie-obietnica"]', '[data-qa="link-mapa-ai"]']) {
        const box = await page.locator(`${SEKCJA} ${sel}`).boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      }
      const mapa = await page.locator('[data-qa="link-mapa-ai"]').boundingBox();
      const srodek = (mapa?.x ?? 0) + (mapa?.width ?? 0) / 2;
      expect(Math.abs(srodek - vp.width / 2)).toBeLessThan(4);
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
