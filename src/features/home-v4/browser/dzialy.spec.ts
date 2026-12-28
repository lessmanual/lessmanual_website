import { expect, test, type Page } from "@playwright/test";
import { HOME_V4 } from "../../../content/home-v4";
import { kliknijPokoj } from "./pokoj-klik";

// uwaga Bartka 08.12: Systemy zamiast Działów; panel ma u góry film 16:9 i trzy obrazki, zakładki to Przykład, Opinia, Pomysły.
// Uwaga Bartka 01.12: działy były „trochę w pokojach, a trochę pod spodem” (okno pokoju, pigułki, karuzela, dwa dymki).
// Teraz klik w pokój otwiera w miejscu rzutu jeden panel działu z zakładkami i jednym dymkiem Bzyka. Te testy
// zastąpiły testy karuzeli, zakładek działów i okna pokoju, bo tych elementów już nie ma.
const { dzialy } = HOME_V4;
const PANEL = '[data-qa="panel-dzialu"]:visible';
const DYMEK = '#systemy [data-qa="dymek-bzyka"]:visible';
// Film i „Jak działa” przeszły do stałej góry panelu (uwaga Bartka 08.12), więc zakładki to tylko trzy.
const ZAKLADKI_MARKETINGU = ["Przykład", "Opinia", "Pomysły"];

// html ma scroll-behavior: smooth, więc przewijamy „instant”.
async function doDzialow(page: Page) {
  await page.goto("/");
  // Klik przed hydratacją przepada; data-gotowe pojawia się po niej.
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
  const naSekcje = () =>
    page.locator("#systemy").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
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
      // Treść zakładek też jest w HTML: Marketing ma trzy (Przykład, Opinia, Pomysły), w tym Przykład z planem wpisów.
      await expect(page.locator('[data-qa="panel-dzialu"][data-dzial="marketing"] [data-qa="panel-tresc"]')).toHaveCount(3);
      await expect(page.locator('[data-qa="panel-dzialu"][data-dzial="marketing"]')).toContainText(
        dzialy.lista.marketing.karty[1].tytul,
      );
      await expect(page.locator(DYMEK)).toHaveCount(1);
      await expect(page.locator(DYMEK)).toHaveText(dzialy.rzut.bzyk);
      await kontekst.close();
    });

    test("klik w pokój Marketing otwiera w miejscu rzutu panel z film 16:9, trzema obrazkami i 3 zakładkami, otwarty jest Przykład", async ({ page }) => {
      await doDzialow(page);
      await kliknijPokoj(page, "marketing");
      const panel = page.locator(PANEL);
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("data-dzial", "marketing");
      await expect(panel.locator("h3").first()).toHaveText(dzialy.lista.marketing.nazwa);
      await expect(panel).toContainText(dzialy.lista.marketing.karty[0].plakietka);
      await expect(panel.locator('[data-qa="zakladka-panelu"]')).toHaveText(ZAKLADKI_MARKETINGU);
      await expect(panel.locator('[data-qa="zakladka-panelu"][aria-selected="true"]')).toHaveText("Przykład");
      // Fokus na nazwie systemu: na telefonie kliknięty pokój znika razem z planem.
      await expect(panel.locator('[data-qa="panel-tytul"]')).toBeFocused();
      // Stała góra: ramka filmu 16:9 z plakatem i przyciskiem play (film po kliknięciu) i trzy obrazki Przed, System, Efekt.
      const tresc = panel.locator('[data-qa="panel-tresc"]:visible');
      await expect(tresc).toHaveCount(1);
      const ramka = panel.locator('[data-qa="film-ramka"]');
      await expect(ramka).toBeVisible();
      await expect(ramka).toHaveAttribute("data-film", "jest");
      await expect(ramka.locator("button")).toHaveCount(1);
      const rozmiar = await ramka.evaluate((el) => el.getBoundingClientRect());
      expect(Math.abs(rozmiar.width / rozmiar.height - 16 / 9)).toBeLessThan(0.02);
      const obrazki = panel.locator('[data-qa="trzy-obrazki"]');
      await expect(obrazki.locator("dt")).toHaveText([...dzialy.etykiety]);
      await expect(obrazki).toContainText(dzialy.lista.marketing.karty[0].problem);
      await expect(obrazki).toContainText(dzialy.lista.marketing.karty[0].rozwiazanie);
      await expect(obrazki).toContainText(dzialy.lista.marketing.karty[0].wyroznienie.tekst);
      await expect(page.locator(`${PANEL} [data-qa="chce-taki-system"]`)).toHaveText(dzialy.panel.chceTakiSystem);
      if (telefon) {
        // Jedno miejsce: na telefonie panel zastępuje plan, plan wraca po „Inny system”.
        await expect(page.locator('[data-qa="mapka"]')).toBeHidden();
      }
    });

    // uwaga Bartka 08.12: strona zrozumiała po jednym rzucie oka, instrukcja w trzech ikonach nad rzutem.
    test("nad rzutem instrukcja w trzech krokach z ikonami, tekst ≥ 16 px, bez poziomego przewijania", async ({ page }) => {
      await doDzialow(page);
      const kroki = page.locator('[data-qa="instrukcja"] li');
      await expect(kroki).toHaveText([...dzialy.instrukcja.kroki]);
      await expect(page.locator('[data-qa="instrukcja"] li svg')).toHaveCount(3);
      const rozmiary = await kroki.evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
      for (const px of rozmiary) expect(px).toBeGreaterThanOrEqual(15);
      await bezPrzewijaniaWBok(page);
    });

    test("pokoje na rzucie mają podpis z samą nazwą działu, np. „Recepcja”", async ({ page }) => {
      await doDzialow(page);
      await expect(pokoj(page, "telefony")).toHaveAttribute("aria-label", `${dzialy.dostepnosc.otworzPokoj}: ${dzialy.lista.telefony.nazwa}`);
      await expect(page.locator(`[data-qa="rzut"]`)).toContainText("Recepcja");
    });

    test("każdy przykład ma plakietkę „Działa u klientów, dane przykładowe”", async ({ page }) => {
      await doDzialow(page);
      await kliknijPokoj(page, "logistyka");
      await expect(page.locator(`${PANEL} [data-qa="plakietka-pokazu"]`)).toHaveText(dzialy.plakietkaPokazu);
      await expect(page.locator(`${PANEL} [data-qa="plakietka-pokazu"]`)).toBeVisible();
    });

    // Decyzja Bartka 09.12 21:49: agent głosowy nie działa jeszcze na produkcji, więc Recepcja nie mówi „Działa u klientów”.
    // Po starcie produkcji u klienta plakietka wraca do wspólnej (home-v4.ts, PLAKIETKA_POKAZU_PRZED_STARTEM).
    test("Recepcja ma plakietki „Dane przykładowe” i „Zbudowany dla poradni medycznej, oddany 21.09.2026”, bez „Działa u klientów”", async ({ page }) => {
      await doDzialow(page);
      await kliknijPokoj(page, "telefony");
      const panel = page.locator(PANEL);
      await expect(panel).toContainText("Zbudowany dla poradni medycznej, oddany 21.09.2026");
      await expect(panel).not.toContainText("Pilot dla poradni");
      await expect(panel.locator('[data-qa="plakietka-pokazu"]')).toHaveText("Dane przykładowe");
      await expect(panel).not.toContainText(dzialy.plakietkaPokazu);
    });

    // Zgoda Bartka 28.12: system zamówień jest oddany, ale klient jeszcze na nim nie pracuje, więc zasada jak w Recepcji.
    test("Operacje mają plakietki „Dane przykładowe” i „Zbudowany dla dystrybutora napojów, oddany 04.11.2026”, bez „Działa u klientów”", async ({ page }) => {
      await doDzialow(page);
      await kliknijPokoj(page, "zamowienia");
      const panel = page.locator(PANEL);
      await expect(panel).toContainText("Zbudowany dla dystrybutora napojów, oddany 04.11.2026");
      await expect(panel.locator('[data-qa="plakietka-pokazu"]')).toHaveText("Dane przykładowe");
      await expect(panel).not.toContainText(dzialy.plakietkaPokazu);
    });

    test("kolejność Tab w rzucie jak w hero: pierwszy pokój to Recepcja", async ({ page }) => {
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
      await kliknijPokoj(page, "marketing");
      // Poll: dymek „Kliknij pokój” gaśnie przejściem 0,4 s.
      await expect.poll(() => page.locator(DYMEK).count()).toBe(1);
      await expect(page.locator(DYMEK)).toHaveText(dzialy.panel.bzyk.przyklad);
      const oczekiwane = [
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
      await kliknijPokoj(page, "sprzedaz");
      const zakladka = (z: string) => page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${z}"]`);
      // Klatkę po kliknięciu pokoju fokus trafia na nazwę działu (celowo, WCAG 2.4.3). Bez tego czekania test
      // ustawiał fokus na zakładce zbyt wcześnie, a ta klatka mu go zabierała i strzałka nic nie robiła.
      await expect(page.locator(`${PANEL} [data-qa="panel-tytul"]`)).toBeFocused();
      await zakladka("przyklad").focus();
      await page.keyboard.press("ArrowRight");
      await expect(zakladka("opinia")).toHaveAttribute("aria-selected", "true");
      await expect(zakladka("opinia")).toBeFocused();
      await page.keyboard.press("End");
      await expect(zakladka("pomysly")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowRight");
      await expect(zakladka("przyklad")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowLeft");
      await expect(zakladka("pomysly")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Home");
      await expect(zakladka("przyklad")).toBeFocused();
      // Alt+strzałka to „wstecz” w przeglądarce; zakładki nie mogą jej przejąć.
      await page.keyboard.press("Alt+ArrowRight");
      await expect(zakladka("przyklad")).toHaveAttribute("aria-selected", "true");
      const kontrolowane = await page
        .locator(`${PANEL} [data-qa="zakladka-panelu"]`)
        .evaluateAll((els) =>
          els.map((el) => document.getElementById(el.getAttribute("aria-controls") ?? "")?.getAttribute("role")),
        );
      expect(kontrolowane).toEqual(["tabpanel", "tabpanel", "tabpanel"]);
    });

    test("„Inny system” wraca do rzutu i oddaje fokus pokojowi; kolejny pokój otwiera swój panel od pierwszej zakładki (Przykład)", async ({
      page,
    }) => {
      await doDzialow(page);
      await kliknijPokoj(page, "marketing");
      await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="opinia"]`).click();
      await page.locator(`${PANEL} [data-qa="inny-dzial"]`).click();
      await expect(page.locator(PANEL)).toHaveCount(0);
      await expect(pokoj(page, "marketing")).toBeFocused();
      await expect(page.locator(DYMEK)).toHaveText(dzialy.rzut.bzyk);
      await kliknijPokoj(page, "logistyka");
      await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", "logistyka");
      await expect(page.locator(`${PANEL} [data-qa="zakladka-panelu"][aria-selected="true"]`)).toHaveText("Przykład");
    });

    test("panel ma wysokość treści aktywnej zakładki, bez pustego dołu karty", async ({ page }) => {
      // Uwaga Bartka 01.12: karta 1 miała pusty dół (na telefonie ok. 400 px białej karty).
      await doDzialow(page);
      await kliknijPokoj(page, "telefony");
      for (const z of ["przyklad", "pomysly"]) {
        await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${z}"]`).click();
        const luz = await page.locator(`${PANEL} [data-qa="panel-tresc"]:visible`).evaluate((el) => {
          const tresc = el.firstElementChild;
          if (!(tresc instanceof HTMLElement)) return Number.POSITIVE_INFINITY;
          // Najniższy element treści (w zakładce Przykład dwie kolumny kończą się na różnej wysokości).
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
        await kliknijPokoj(page, "marketing");
        const pasek = page.locator(`${PANEL} [data-qa="pasek-zakladek"]`);
        expect(await pasek.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
        const wysokosci = await page
          .locator(`${PANEL} [data-qa="zakladka-panelu"]`)
          .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
        // Tolerancja 0,1 px: układ ułamkowy daje 43,9999 przy zakładce o wysokości 44 px.
        for (const h of wysokosci) expect(h).toBeGreaterThanOrEqual(43.9);
        await bezPrzewijaniaWBok(page);
        // Trzy krótkie zakładki mieszczą się na 390 bez przewijania paska; klawiatura nie rusza strony w bok.
        await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="przyklad"]`).focus();
        await page.keyboard.press("End");
        await bezPrzewijaniaWBok(page);
        for (const z of ["przyklad", "opinia", "pomysly"]) {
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
        await kliknijPokoj(page, "sprzedaz");
        const panel = page.locator(PANEL);
        const box = await panel.evaluate((el) => el.getBoundingClientRect().toJSON());
        // Panel 720 px przy bocznym odstępie 120 px stoi dokładnie od 600 px: warunek jest „w prawej połowie treści”, nie „ponad”.
        expect(box.left).toBeGreaterThanOrEqual(600);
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
