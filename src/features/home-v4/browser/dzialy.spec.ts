import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Telefony bez referencji mają 3 karty, reszta działów 4; domyślny dział po wejściu to Telefony.
const KARTY_TELEFONY = HOME_V4.dzialy.lista.telefony.karty.length;
const ETYKIETA_TELEFONY = (nr: number) => `${nr} z ${KARTY_TELEFONY}`;
const WSZYSTKIE_KARTY = Object.values(HOME_V4.dzialy.lista).reduce((suma, d) => suma + d.karty.length, 0);

const KARUZELA = '[data-qa="karuzela"]:visible';
const KARTA = `${KARUZELA} [data-qa="karta"]`;
const NASTEPNA = `${KARUZELA} [data-karuzela-next]`;
// Zawężone do paska działów: karty przykładów mają własne zakładki role="tab".
const ZAKLADKA_AKTYWNA = '#dzialy-zakladki [role="tab"][aria-selected="true"]';

// html ma scroll-behavior: smooth, więc przewijamy „instant”. Po minięciu przejścia (Task 5) sekcja nad działami
// skraca się do pasa i kompensuje przewinięcie; czekamy na ten stan i przewijamy drugi raz, żeby pomiar był stabilny.
async function doDzialow(page: Page) {
  await page.goto("/");
  // Klik przed hydratacją przepada; data-gotowe pojawia się po niej.
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
  const naSekcje = () =>
    page.locator("#dzialy").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await naSekcje();
  // Na 390 przejście jest płaskie (bez przyklejenia), więc nie zmienia wysokości i nie ma na co czekać.
  const szerokosc = page.viewportSize()?.width ?? 0;
  if (szerokosc < 768) return;
  // Przejście zalicza się, gdy jego dół jest ponad 200 px nad ekranem (rootMargin), więc schodzimy niżej i wracamy.
  await page.evaluate(() => window.scrollBy({ top: 800, behavior: "instant" }));
  await expect(page.locator('[data-qa="przejscie"]')).toHaveAttribute("data-tryb", "pas");
  await naSekcje();
}

// Różnica scrollY w ciągu dwóch klatek; 0 = strona stoi (żadne płynne przewijanie nie trwa).
function ruchStrony(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number>((gotowe) => {
        const przed = window.scrollY;
        requestAnimationFrame(() => requestAnimationFrame(() => gotowe(window.scrollY - przed)));
      }),
  );
}

// Karta nieobjęta `inert` to ta, którą widzi czytelnik; czekamy na nią, bo przewijanie jest płynne.
async function widocznaKarta(page: Page) {
  return page.locator(`${KARTA}:not([inert])`);
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`działy ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("bez JS: 20 kart w HTML, widoczny Telefony", async ({ browser }) => {
      // Indeksowanie i CLS 0: wszystkie karty są w HTML po SSR, nieaktywne działy ukryte atrybutem `hidden`.
      const kontekst = await browser.newContext({ javaScriptEnabled: false, viewport: vp });
      const page = await kontekst.newPage();
      await page.goto("/");
      await expect(page.locator('[data-qa="karta"]')).toHaveCount(WSZYSTKIE_KARTY);
      await expect(page.locator(KARUZELA)).toHaveCount(1);
      await expect(page.locator(KARUZELA)).toHaveAttribute("data-dzial", "telefony");
      await kontekst.close();
    });

    test("zmiana działu nie przewija strony i wraca na kartę 1", async ({ page }) => {
      await doDzialow(page);
      await page.locator(NASTEPNA).click();
      await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", ETYKIETA_TELEFONY(2));
      await page.locator(NASTEPNA).click();
      await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", ETYKIETA_TELEFONY(3));
      await expect.poll(() => ruchStrony(page)).toBe(0);
      const przed = await page.evaluate(() => window.scrollY);
      // Klik przez DOM: Playwright przewinąłby stronę do zakładki, a sprawdzamy, że nie robi tego kod strony.
      await page.locator('[data-qa="zakladka-dzialu"][data-dzial="logistyka"]').evaluate((el) => {
        if (el instanceof HTMLElement) el.click();
      });
      await expect(page.locator(KARUZELA)).toHaveAttribute("data-dzial", "logistyka");
      await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", "1 z 4");
      expect(await page.evaluate(() => window.scrollY)).toBe(przed);
      expect(await page.locator(`${KARUZELA} > [data-qa="tor"]`).evaluate((el) => el.scrollLeft)).toBe(0);
    });

    test("strzałka przesuwa o jedną kartę, kropka i inert się zgadzają", async ({ page }) => {
      await doDzialow(page);
      await page.locator(NASTEPNA).click();
      await expect(await widocznaKarta(page)).toHaveCount(1);
      await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", ETYKIETA_TELEFONY(2));
      await expect(page.locator(`${KARTA}[inert]`)).toHaveCount(KARTY_TELEFONY - 1);
      const kropki = page.locator(`${KARUZELA} [data-qa="kropka"]`);
      await expect(kropki).toHaveCount(KARTY_TELEFONY);
      await expect(kropki.nth(1)).toHaveAttribute("data-aktywna", "true");
      await expect(page.locator(`${KARUZELA} [data-qa="kropka"][data-aktywna="true"]`)).toHaveCount(1);
      // Poll: kolor kropki dochodzi przejściem 0,2 s.
      await expect.poll(() => kropki.nth(1).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(63, 208, 194)");
      await page.locator(`${KARUZELA} [data-qa="strzalka-poprzednia"]`).click();
      await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", ETYKIETA_TELEFONY(1));
    });

    if (telefon) {
      test("390: karta ma 88% szerokości karuzeli (±1 px), zakładki ≥ 44 px wysokości, strona bez przewijania w bok", async ({
        page,
      }) => {
        await doDzialow(page);
        const tor = await page.locator(`${KARUZELA} > [data-qa="tor"]`).evaluate((el) => el.clientWidth);
        const karta = await page.locator(KARTA).first().evaluate((el) => el.getBoundingClientRect().width);
        expect(Math.abs(karta - tor * 0.88)).toBeLessThanOrEqual(1);
        const wysokosci = await page
          .locator('[data-qa="zakladka-dzialu"]')
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
        expect(wysokosci).toHaveLength(5);
        for (const h of wysokosci) expect(h).toBeGreaterThanOrEqual(44);
        // Plan na całą szerokość treści w proporcji planu 960 × 600 (wcześniej miniatura 120 px).
        const mapka = await page.locator('[data-qa="mapka"]').evaluate((el) => el.getBoundingClientRect());
        expect(Math.abs(mapka.height - mapka.width * 0.625)).toBeLessThanOrEqual(2);
        expect(mapka.width).toBeGreaterThanOrEqual(340);
        const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        expect(szer).toBeLessThanOrEqual(okno);
      });

      test("390: pokój otwiera okno od dołu na pełną szerokość, Esc zamyka i oddaje fokus pokojowi", async ({ page }) => {
        await doDzialow(page);
        const pokoj = page.locator('[data-qa="pokoj"][data-dzial="sprzedaz"]:visible');
        await pokoj.click();
        const okno = page.locator('[data-qa="okno-pokoju"]');
        await expect(okno).toBeVisible();
        await expect(okno).toHaveAttribute("aria-modal", "true");
        // Poll: arkusz wjeżdża od dołu animacją 0,45 s.
        await expect.poll(() => okno.evaluate((el) => Math.round(el.getBoundingClientRect().bottom))).toBe(844);
        expect(Math.round(await okno.evaluate((el) => el.getBoundingClientRect().width))).toBe(390);
        await page.keyboard.press("Escape");
        await expect(okno).toHaveCount(0);
        await expect(pokoj).toBeFocused();
      });
    } else {
      test("1440: rzut na pełną szerokość okna, klik w pokój Sprzedaż ustawia zakładkę i otwiera okno pokoju", async ({ page }) => {
        await doDzialow(page);
        const rzut = await page.locator('[data-qa="rzut"]').evaluate((el) => el.getBoundingClientRect());
        expect(Math.round(rzut.width)).toBe(1440);
        expect(rzut.height).toBeGreaterThanOrEqual(560);
        expect(rzut.height).toBeLessThanOrEqual(760);
        const karta = await page.locator(KARTA).first().evaluate((el) => el.getBoundingClientRect().width);
        expect(Math.abs(karta - 920)).toBeLessThanOrEqual(2);
        await page.locator('[data-qa="pokoj"][data-dzial="sprzedaz"]:visible').click();
        await expect(page.locator(ZAKLADKA_AKTYWNA)).toHaveAttribute("data-dzial", "sprzedaz");
        await expect(page.locator(KARUZELA)).toHaveAttribute("data-dzial", "sprzedaz");
        const okno = page.locator('[data-qa="okno-pokoju"]');
        await expect(okno).toBeVisible();
        await expect(okno).toHaveAttribute("role", "dialog");
        await expect(okno.locator("h3")).toHaveText(HOME_V4.dzialy.lista.sprzedaz.nazwa);
        await expect(okno).toContainText(HOME_V4.dzialy.lista.sprzedaz.karty[0].problem);
        // Pusta ramka jak w S4: podpis „Film: Sprzedaż” i miedziany play, nieaktywny do czasu podania filmu.
        await expect(okno).toContainText(`${HOME_V4.dzialy.rzut.filmPodpis}: ${HOME_V4.dzialy.lista.sprzedaz.nazwa}`);
        await expect(okno.locator('[data-qa="okno-play"]')).toHaveAttribute("aria-disabled", "true");
        // Bzyk podlatuje do etykiety klikniętego pokoju (lot 1,2 s): kończy kilkadziesiąt px od pigułki „Sprzedaż”.
        const lot = page.locator('[data-qa="rzut-bzyk-lot"]');
        await expect(lot).toHaveAttribute("data-przy-pokoju", "sprzedaz");
        await expect
          .poll(
            async () => {
              const bzyk = await lot.evaluate((el) => el.getBoundingClientRect());
              const pigulka = await page
                .locator('[data-qa="pokoj"][data-dzial="sprzedaz"]:visible span')
                .first()
                .evaluate((el) => el.getBoundingClientRect());
              return Math.round(Math.hypot(bzyk.x - pigulka.right, bzyk.y + bzyk.height / 2 - (pigulka.y + pigulka.height / 2)));
            },
            { timeout: 4_000 },
          )
          .toBeLessThan(90);
        await expect(okno.locator('[data-qa="okno-liczba"]')).toHaveText("97,8%");
        // Na 1440 × 900 całe okno (z Bzykiem i przyciskami) mieści się bez przewijania wewnątrz.
        await expect
          .poll(() => okno.evaluate((el) => el.scrollHeight - el.clientHeight))
          .toBeLessThanOrEqual(1);
        const [szer, oknoPrzegladarki] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        expect(szer).toBeLessThanOrEqual(oknoPrzegladarki);
      });

      test("1440: okno pokoju zamyka X, klik poza oknem i Esc; fokus wraca na pokój; Tab krąży w oknie", async ({ page }) => {
        await doDzialow(page);
        const okno = page.locator('[data-qa="okno-pokoju"]');
        const pokoj = page.locator('[data-qa="pokoj"][data-dzial="marketing"]:visible');

        await pokoj.focus();
        await page.keyboard.press("Enter");
        await expect(okno).toBeVisible();
        await expect(page.locator('[data-qa="okno-zamknij"]')).toBeFocused();
        // Pułapka fokusu: Shift+Tab z pierwszego elementu idzie na ostatni, Tab z ostatniego wraca na pierwszy.
        await page.keyboard.press("Shift+Tab");
        await expect(okno.locator('[data-qa="tak-to-u-nas"]')).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(page.locator('[data-qa="okno-zamknij"]')).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(okno).toHaveCount(0);
        await expect(pokoj).toBeFocused();

        await pokoj.click();
        await page.locator('[data-qa="okno-zamknij"]').click();
        await expect(okno).toHaveCount(0);

        await pokoj.click();
        await expect(okno).toBeVisible();
        await page.locator('[data-qa="okno-nastepny"]').click();
        await expect(okno).toHaveAttribute("data-dzial", "sprzedaz");
        // Klik w nagłówek sekcji, poza oknem i poza pokojami.
        await page.locator("#dzialy-title").click();
        await expect(okno).toHaveCount(0);
      });

      test("1440: „Zobacz karty działu” zamyka okno i pokazuje karty tego działu", async ({ page }) => {
        await doDzialow(page);
        await page.locator('[data-qa="pokoj"][data-dzial="logistyka"]:visible').click();
        await page.locator('[data-qa="okno-do-kart"]').click();
        await expect(page.locator('[data-qa="okno-pokoju"]')).toHaveCount(0);
        await expect(page.locator(KARUZELA)).toHaveAttribute("data-dzial", "logistyka");
        await expect(page.locator(`${KARTA}`).first()).toBeInViewport();
      });
    }

    test("dymek: przy wejściu tekst o strzałkach, po zmianie działu tekst działu", async ({ page }) => {
      await doDzialow(page);
      const dymek = page.locator('[data-qa="dymek-dzialy"]');
      await expect(dymek).toHaveText(HOME_V4.dzialy.bzykWejscie);
      await page.locator('[data-qa="zakladka-dzialu"][data-dzial="marketing"]').click();
      await expect(dymek).toHaveText(HOME_V4.dzialy.lista.marketing.bzyk);
    });

    test("strzałki klawiatury przechodzą między zakładkami", async ({ page }) => {
      await doDzialow(page);
      await page.locator('[data-qa="zakladka-dzialu"][data-dzial="telefony"]').focus();
      await page.keyboard.press("ArrowRight");
      await expect(page.locator(ZAKLADKA_AKTYWNA)).toHaveAttribute("data-dzial", "marketing");
      await expect(page.locator('[data-qa="zakladka-dzialu"][data-dzial="marketing"]')).toBeFocused();
      // Poll: wypełnienie zakładki dochodzi przejściem 0,15 s.
      await expect
        .poll(() => page.locator(ZAKLADKA_AKTYWNA).evaluate((el) => getComputedStyle(el).backgroundColor))
        .toBe("rgb(63, 208, 194)");
      // Alt+strzałka to „wstecz” w przeglądarce; zakładki nie mogą jej przejąć.
      await page.keyboard.press("Alt+ArrowRight");
      await expect(page.locator(ZAKLADKA_AKTYWNA)).toHaveAttribute("data-dzial", "marketing");
    });

    test("klawiatura: strzałka do ostatniej karty zostaje w fokusie", async ({ page }) => {
      // Strzałka wyłączona atrybutem `disabled` zrzucała fokus na body; na krańcu ma być tylko aria-disabled.
      await doDzialow(page);
      const nastepna = page.locator(NASTEPNA);
      await nastepna.focus();
      for (const etykieta of Array.from({ length: KARTY_TELEFONY - 1 }, (_, i) => ETYKIETA_TELEFONY(i + 2))) {
        await page.keyboard.press("Enter");
        await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", etykieta);
      }
      await expect(nastepna).toHaveAttribute("aria-disabled", "true");
      await page.keyboard.press("Enter");
      await expect(await widocznaKarta(page)).toHaveAttribute("aria-label", ETYKIETA_TELEFONY(KARTY_TELEFONY));
      const fokus = await page.evaluate(() => {
        const el = document.activeElement;
        return el?.closest('[data-qa="karuzela"]') !== null && el?.matches("[data-karuzela-next], [data-qa='strzalka-poprzednia']");
      });
      expect(fokus).toBe(true);
    });
  });
}
