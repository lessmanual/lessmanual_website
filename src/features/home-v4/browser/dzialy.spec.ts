import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";

// Uwaga Bartka 01.12: działy były „trochę w pokojach, a trochę pod spodem” (okno pokoju, pigułki, karuzela, dwa dymki).
// Teraz klik w pokój otwiera w miejscu rzutu jeden panel działu z zakładkami i jednym dymkiem Bzyka. Te testy
// zastąpiły testy karuzeli, zakładek działów i okna pokoju, bo tych elementów już nie ma.
const { dzialy } = HOME_V4;
const PANEL = '[data-qa="panel-dzialu"]:visible';
const DYMEK = '#dzialy [data-qa="dymek-bzyka"]:visible';
// Filmy od 14.12, do tego czasu bez martwego play i bez zakładki Film (decyzja CTO 08.12): panel otwiera się na „Jak działa”.
const ZAKLADKI_MARKETINGU = ["Jak działa", "Przykład", "Opinia", "Pomysły"];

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

function pokoj(page: Page, dzial: string) {
  return page.locator(`[data-qa="pokoj"][data-dzial="${dzial}"]:visible`);
}

async function bezPrzewijaniaWBok(page: Page) {
  const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(szer).toBeLessThanOrEqual(okno);
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`działy ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    test("bez JS: panele pięciu działów są w HTML (indeksowanie), ukryte do wyboru; widać rzut i jeden dymek", async ({
      browser,
    }) => {
      const kontekst = await browser.newContext({ javaScriptEnabled: false, viewport: vp });
      const page = await kontekst.newPage();
      await page.goto("/");
      await expect(page.locator('[data-qa="panel-dzialu"]')).toHaveCount(5);
      await expect(page.locator(PANEL)).toHaveCount(0);
      // Treść zakładek też jest w HTML: Marketing ma cztery (bez Film do 14.12), w tym Przykład z planem wpisów.
      await expect(page.locator('[data-qa="panel-dzialu"][data-dzial="marketing"] [data-qa="panel-tresc"]')).toHaveCount(4);
      await expect(page.locator('[data-qa="panel-dzialu"][data-dzial="marketing"]')).toContainText(
        dzialy.lista.marketing.karty[1].tytul,
      );
      await expect(page.locator(DYMEK)).toHaveCount(1);
      await expect(page.locator(DYMEK)).toHaveText(dzialy.rzut.bzyk);
      await kontekst.close();
    });

    test("klik w pokój Marketing otwiera w miejscu rzutu panel z 4 zakładkami (bez Film), otwarta jest Jak działa", async ({ page }) => {
      await doDzialow(page);
      await pokoj(page, "marketing").click();
      const panel = page.locator(PANEL);
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("data-dzial", "marketing");
      await expect(panel.locator("h3").first()).toHaveText(dzialy.lista.marketing.nazwa);
      await expect(panel).toContainText(dzialy.lista.marketing.karty[0].plakietka);
      await expect(panel.locator('[data-qa="zakladka-panelu"]')).toHaveText(ZAKLADKI_MARKETINGU);
      await expect(panel.locator('[data-qa="zakladka-panelu"][aria-selected="true"]')).toHaveText("Jak działa");
      // Fokus na nazwie działu: na telefonie kliknięty pokój znika razem z planem.
      await expect(panel.locator('[data-qa="panel-tytul"]')).toBeFocused();
      // Bez filmu nie ma ramki z martwym play, a treść „Jak działa” pokazuje, co system robi.
      const tresc = panel.locator('[data-qa="panel-tresc"]:visible');
      await expect(tresc).toHaveCount(1);
      await expect(tresc.locator('[data-qa="film-play"]')).toHaveCount(0);
      await expect(tresc).toContainText(dzialy.lista.marketing.karty[0].rozwiazanie);
      await expect(page.locator(`${PANEL} [data-qa="chce-taki-system"]`)).toHaveText(dzialy.panel.chceTakiSystem);
      if (telefon) {
        // Jedno miejsce: na telefonie panel zastępuje plan, plan wraca po „Inny dział”.
        await expect(page.locator('[data-qa="mapka"]')).toBeHidden();
      }
    });

    test("kolejność Tab w rzucie jak w hero: pierwszy pokój to Recepcja i telefony", async ({ page }) => {
      await doDzialow(page);
      const kolejnosc = await page
        .locator('[data-qa="pokoj"]:visible')
        .evaluateAll((els) => els.map((el) => el.getAttribute("data-dzial")));
      expect(kolejnosc).toEqual(["telefony", "marketing", "sprzedaz", "zamowienia", "logistyka"]);
    });

    test("na ekranie jest najwyżej jeden dymek Bzyka, a jego tekst zmienia się z zakładką", async ({ page }) => {
      await doDzialow(page);
      await expect(page.locator(DYMEK)).toHaveCount(1);
      await expect(page.locator(DYMEK)).toHaveText(dzialy.rzut.bzyk);
      await pokoj(page, "marketing").click();
      // Poll: dymek „Kliknij pokój” gaśnie przejściem 0,4 s.
      await expect.poll(() => page.locator(DYMEK).count()).toBe(1);
      await expect(page.locator(DYMEK)).toHaveText(dzialy.panel.bzyk.jak);
      const oczekiwane = [
        ["jak", dzialy.panel.bzyk.jak],
        ["przyklad", dzialy.panel.bzyk.przyklad],
        ["opinia", dzialy.panel.bzyk.opinia],
        ["pomysly", dzialy.panel.bzyk.pomysly],
      ] as const;
      for (const [zakladka, tekst] of oczekiwane) {
        await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${zakladka}"]`).click();
        await expect(page.locator(DYMEK)).toHaveText(tekst);
        await expect(page.locator(DYMEK)).toHaveCount(1);
      }
    });

    test("zakładki panelu: strzałki, Home i End przełączają z fokusem, Alt+strzałka nie; aria-controls wskazuje panel", async ({
      page,
    }) => {
      await doDzialow(page);
      await pokoj(page, "sprzedaz").click();
      const zakladka = (z: string) => page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${z}"]`);
      // Klatkę po kliknięciu pokoju fokus trafia na nazwę działu (celowo, WCAG 2.4.3). Bez tego czekania test
      // ustawiał fokus na zakładce zbyt wcześnie, a ta klatka mu go zabierała i strzałka nic nie robiła.
      await expect(page.locator(`${PANEL} [data-qa="panel-tytul"]`)).toBeFocused();
      await zakladka("jak").focus();
      await page.keyboard.press("ArrowRight");
      await expect(zakladka("przyklad")).toHaveAttribute("aria-selected", "true");
      await expect(zakladka("przyklad")).toBeFocused();
      await page.keyboard.press("End");
      await expect(zakladka("pomysly")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowRight");
      await expect(zakladka("jak")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowLeft");
      await expect(zakladka("pomysly")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Home");
      await expect(zakladka("jak")).toBeFocused();
      // Alt+strzałka to „wstecz” w przeglądarce; zakładki nie mogą jej przejąć.
      await page.keyboard.press("Alt+ArrowRight");
      await expect(zakladka("jak")).toHaveAttribute("aria-selected", "true");
      const kontrolowane = await page
        .locator(`${PANEL} [data-qa="zakladka-panelu"]`)
        .evaluateAll((els) =>
          els.map((el) => document.getElementById(el.getAttribute("aria-controls") ?? "")?.getAttribute("role")),
        );
      expect(kontrolowane).toEqual(["tabpanel", "tabpanel", "tabpanel", "tabpanel"]);
    });

    test("„Inny dział” wraca do rzutu i oddaje fokus pokojowi; kolejny pokój otwiera swój panel od pierwszej zakładki (Jak działa)", async ({
      page,
    }) => {
      await doDzialow(page);
      await pokoj(page, "marketing").click();
      await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="opinia"]`).click();
      await page.locator(`${PANEL} [data-qa="inny-dzial"]`).click();
      await expect(page.locator(PANEL)).toHaveCount(0);
      await expect(pokoj(page, "marketing")).toBeFocused();
      await expect(page.locator(DYMEK)).toHaveText(dzialy.rzut.bzyk);
      await pokoj(page, "logistyka").click();
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
      await expect(page.locator(`${PANEL} [data-qa="zakladka-panelu"][aria-selected="true"]`)).toHaveText("Jak działa");
    });

    test("panel ma wysokość treści aktywnej zakładki, bez pustego dołu karty", async ({ page }) => {
      // Uwaga Bartka 01.12: karta 1 miała pusty dół (na telefonie ok. 400 px białej karty).
      await doDzialow(page);
      await pokoj(page, "telefony").click();
      for (const z of ["jak", "przyklad", "pomysly"]) {
        await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${z}"]`).click();
        const luz = await page.locator(`${PANEL} [data-qa="panel-tresc"]:visible`).evaluate((el) => {
          const tresc = el.firstElementChild;
          if (!(tresc instanceof HTMLElement)) return Number.POSITIVE_INFINITY;
          // Najniższy element treści (w Jak działa od 768 px dwie kolumny kończą się na różnej wysokości).
          const dol = Math.max(...[...tresc.children].map((dziecko) => dziecko.getBoundingClientRect().bottom));
          return el.getBoundingClientRect().bottom - dol;
        });
        expect(luz, z).toBeLessThanOrEqual(32);
      }
    });

    if (telefon) {
      test("390: brak poziomego przewijania w każdej zakładce, pasek zakładek przewija się sam, zakładki ≥ 44 px", async ({
        page,
      }) => {
        await doDzialow(page);
        // Plan na całą szerokość treści w proporcji planu 960 × 600.
        const mapka = await page.locator('[data-qa="mapka"]').evaluate((el) => el.getBoundingClientRect());
        expect(Math.abs(mapka.height - mapka.width * 0.625)).toBeLessThanOrEqual(2);
        await pokoj(page, "marketing").click();
        const pasek = page.locator(`${PANEL} [data-qa="pasek-zakladek"]`);
        expect(await pasek.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
        const wysokosci = await page
          .locator(`${PANEL} [data-qa="zakladka-panelu"]`)
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
        for (const h of wysokosci) expect(h).toBeGreaterThanOrEqual(44);
        await bezPrzewijaniaWBok(page);
        // Klawiatura dosuwa pasek do zakładki poza widokiem, bez ruszania strony w bok.
        await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="jak"]`).focus();
        await page.keyboard.press("End");
        await expect.poll(() => pasek.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
        for (const z of ["jak", "przyklad", "opinia", "pomysly"]) {
          await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${z}"]`).evaluate((el) => {
            if (el instanceof HTMLElement) el.click();
          });
          await bezPrzewijaniaWBok(page);
        }
      });
    } else {
      test("1440: rzut na pełną szerokość, panel stoi na scenie po prawej, Bzyk przylatuje do dymka panelu", async ({
        page,
      }) => {
        await doDzialow(page);
        const rzut = await page.locator('[data-qa="rzut"]').evaluate((el) => el.getBoundingClientRect());
        expect(Math.round(rzut.width)).toBe(1440);
        expect(rzut.height).toBeGreaterThanOrEqual(560);
        await pokoj(page, "sprzedaz").click();
        const panel = page.locator(PANEL);
        const box = await panel.evaluate((el) => el.getBoundingClientRect().toJSON());
        expect(box.left).toBeGreaterThan(600);
        expect(box.width).toBeLessThanOrEqual(721);
        // Bzyk w locie ląduje w miejscu Bzyka przy dymku panelu (lot 1,2 s).
        const lot = page.locator('[data-qa="rzut-bzyk-lot"]');
        await expect(lot).toHaveAttribute("data-przy-panelu", "sprzedaz");
        await expect
          .poll(
            async () => {
              const bzyk = await lot.evaluate((el) => el.getBoundingClientRect());
              const miejsce = await panel.locator("[data-bzyk-cel]").evaluate((el) => el.getBoundingClientRect());
              return Math.round(Math.hypot(bzyk.x - miejsce.x, bzyk.bottom - miejsce.bottom));
            },
            { timeout: 4_000 },
          )
          .toBeLessThan(4);
        // Klik w inny pokój na scenie przełącza panel bez wracania do rzutu. Klik przez DOM: przy przybliżeniu
        // część pokoi leży pod panelem, a sprawdzamy przełączenie, nie to, który pokój akurat widać.
        await pokoj(page, "zamowienia").evaluate((el) => {
          if (el instanceof HTMLElement) el.click();
        });
        await expect(panel).toHaveAttribute("data-dzial", "zamowienia");
        await bezPrzewijaniaWBok(page);
      });
    }
  });
}
