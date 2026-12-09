import { expect, test, type Page } from "@playwright/test";
import { DZIALY, HOME_V4, type DzialId, type ZakladkaPanelu } from "../../../content/home-v4";
import { FLAGI_TRESCI } from "../../../content/flagi-tresci";
import { LINKS } from "../../../content/site";

// uwaga Bartka 08.12: Systemy zamiast Działów; film i „Jak działa” przeszły do stałej góry panelu (film 16:9 i trzy obrazki).
// Treść systemu w zakładkach panelu (uwaga Bartka 01.12). Wcześniej te same treści były czterema kartami karuzeli;
// testy treści zostały, zmienił się tylko sposób dojścia do nich (zakładka panelu zamiast strzałki karuzeli).
const PANEL = '[data-qa="panel-dzialu"]:visible';

// Dział otwieramy kliknięciem pokoju przez DOM (bez przewijania przez Playwright), zakładkę kliknięciem zakładki.
async function pokazZakladke(page: Page, dzial: DzialId, zakladka: ZakladkaPanelu) {
  await page.locator(`[data-qa="pokoj"][data-dzial="${dzial}"]`).first().evaluate((el) => {
    if (el instanceof HTMLElement) el.click();
  });
  await expect(page.locator(PANEL)).toHaveAttribute("data-dzial", dzial);
  await page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="${zakladka}"]`).evaluate((el) => {
    if (el instanceof HTMLElement) el.click();
  });
  const tresc = page.locator(`${PANEL} [data-qa="panel-tresc"]:visible`);
  await expect(tresc).toHaveAttribute("data-zakladka", zakladka);
  // Panel i zakładka wjeżdżają animacją (translateY); pomiary wymiarów dopiero po niej, bez animacji nieskończonych.
  await page.locator(PANEL).evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
        // Przerwana animacja (np. skan przykładu zaczęty od nowa) odrzuca `finished`; dla pomiaru to też koniec ruchu.
        .map((a) => a.finished.then(() => "koniec", () => "przerwana")),
    ),
  );
  return tresc;
}

async function doDzialow(page: Page) {
  await page.goto("/");
  // Klik przed hydratacją przepada; data-gotowe pojawia się po niej.
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
  await page.locator("#systemy").evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  const telefon = vp.width === 390;
  test.describe(`zakładki działu ${vp.width}`, () => {
    test.use({ viewport: vp, hasTouch: telefon });

    // Filmy od 08.12 (tor CMO): film z plakatem i przyciskiem play, start po kliknięciu, bez wczytywania z góry.
    test("system z filmem: plakat i play, wideo bez preload, napisy bez default, panel otwiera się na Przykładzie", async ({ page }) => {
      await doDzialow(page);
      await pokazZakladke(page, "telefony", "przyklad");
      await expect(page.locator(`${PANEL} [data-qa="zakladka-panelu"]`).first()).toHaveAttribute("data-zakladka", "przyklad");
      await expect(page.locator(`${PANEL} [data-qa="film-wkrotce"]`)).toHaveCount(0);
      const wideo = page.locator(`${PANEL} [data-qa="film-ramka"] video`);
      await expect(wideo).toHaveAttribute("src", "/wideo/systemy/recepcja/recepcja-v2-169.mp4");
      await expect(wideo).toHaveAttribute("poster", "/wideo/systemy/recepcja/recepcja-v2-169.jpg");
      await expect(wideo).toHaveAttribute("preload", "none");
      expect(await wideo.locator("track").evaluate((el) => el.hasAttribute("default"))).toBe(false);
      await expect(page.locator(`${PANEL} [data-qa="odtworz"]`)).toHaveCount(1);
    });

    test(`Obrazki: Przed, System, Efekt i Czego nie zrobi, z jedną dużą liczbą (${telefon ? 56 : 48} px)`, async ({ page }) => {
      await doDzialow(page);
      await pokazZakladke(page, "logistyka", "przyklad");
      const obrazki = page.locator(`${PANEL} [data-qa="trzy-obrazki"]`);
      const karta = HOME_V4.dzialy.lista.logistyka.karty[0];
      await expect(obrazki).toContainText(karta.problem);
      await expect(obrazki).toContainText(karta.rozwiazanie);
      const liczba = obrazki.locator('[data-qa="liczba"]');
      await expect(liczba).toHaveText("215");
      expect(await liczba.evaluate((el) => getComputedStyle(el).fontSize)).toBe(telefon ? "56px" : "48px");
      // Telefony, Marketing, Sprzedaż i Zamówienia nie mają liczby w efekcie (09.12): ikona i krótki opis.
      await pokazZakladke(page, "telefony", "przyklad");
      const telefony = page.locator(`${PANEL} [data-qa="trzy-obrazki"]`);
      await expect(telefony.locator('[data-qa="liczba"]')).toHaveCount(0);
      await expect(telefony).toContainText(HOME_V4.dzialy.lista.telefony.karty[0].wyroznienie.tekst);
      await expect(telefony.locator('[data-qa="czego-nie-zrobi"] li')).toHaveText([...HOME_V4.dzialy.lista.telefony.karty[0].czegoNieZrobi]);
      await expect(page.locator(`${PANEL} [data-qa="warunki-systemu"] li`)).toHaveText([...HOME_V4.dzialy.lista.telefony.karty[0].warunki]);
    });

    // 09.12: transkrypcja widoczna dla człowieka na żądanie, zwinięta domyślnie (ten sam tekst jest w JSON-LD VideoObject).
    test("pod filmem jest zwinięte „Co mówi lektor”, które po kliknięciu pokazuje pełny tekst", async ({ page }) => {
      await doDzialow(page);
      await pokazZakladke(page, "telefony", "przyklad");
      const transkrypcja = page.locator(`${PANEL} [data-qa="transkrypcja"]`);
      await expect(transkrypcja).toBeVisible();
      expect(await transkrypcja.evaluate((el) => el instanceof HTMLDetailsElement && el.open)).toBe(false);
      await expect(transkrypcja.locator("summary")).toHaveText(HOME_V4.dzialy.panel.transkrypcja);
      await transkrypcja.locator("summary").click();
      await expect(transkrypcja.locator("p")).toContainText("Dzień dobry, tu asystentka AI.");
    });

    test(`Logistyka na 390 pokazuje PZ / Faktura / Zlecenie, na 1440 pełne nazwy`, async ({ page }) => {
      await doDzialow(page);
      const tresc = await pokazZakladke(page, "logistyka", "przyklad");
      const napisy = await tresc
        .locator('[data-qa="zakladka-przykladu"]')
        .evaluateAll((els) => els.map((el) => (el instanceof HTMLElement ? el.innerText.trim() : "")));
      expect(napisy).toEqual(telefon ? ["PZ", "Faktura", "Zlecenie"] : ["Dokument przyjęcia", "Faktura", "Zlecenie transportowe"]);
    });

    test("opinia Google ma link do wizytówki w nowym oknie i nie ma obrazka logo", async ({ page }) => {
      await doDzialow(page);
      const tresc = await pokazZakladke(page, "marketing", "opinia");
      await expect(tresc.locator('[data-qa="opinia"]')).toHaveAttribute("data-zrodlo", "google");
      const link = tresc.locator('[data-qa="link-opinii"]');
      await expect(link).toHaveAttribute("href", LINKS.googleProfile);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      await expect(link).toHaveText(HOME_V4.opinie.linkGoogle);
      await expect(tresc.locator("img, svg[data-logo]")).toHaveCount(0);
    });

    test("Telefony: opinia to referencja bez linku (gdy referencja wyłączona: bez zakładki Opinia), Sprzedaż: LinkedIn z tłumaczeniem", async ({ page }) => {
      await doDzialow(page);
      if (FLAGI_TRESCI.POKAZ_REFERENCJE_BARTOSZA) {
        const telefony = await pokazZakladke(page, "telefony", "opinia");
        await expect(telefony.locator('[data-qa="opinia"]')).toHaveAttribute("data-zrodlo", "referencja");
        await expect(telefony.locator('[data-qa="link-opinii"]')).toHaveCount(0);
      } else {
        await pokazZakladke(page, "telefony", "przyklad");
        await expect(page.locator(`${PANEL} [data-qa="zakladka-panelu"]`)).toHaveCount(2);
        await expect(page.locator(`${PANEL} [data-qa="zakladka-panelu"][data-zakladka="opinia"]`)).toHaveCount(0);
      }
      const sprzedaz = await pokazZakladke(page, "sprzedaz", "opinia");
      const opinia = HOME_V4.dzialy.lista.sprzedaz.karty[2].opinia;
      await expect(sprzedaz.locator('[data-qa="opinia"]')).toHaveAttribute("data-zrodlo", "linkedin");
      if (opinia.zrodlo === "linkedin") await expect(sprzedaz).toContainText(opinia.tlumaczenie);
      await expect(sprzedaz.locator('[data-qa="link-opinii"]')).toHaveAttribute("href", LINKS.linkedinRecommendations);
    });

    test("każda zakładka przykładu każdego działu mieści się bez uciętego tekstu", async ({ page }) => {
      await doDzialow(page);
      for (const dzial of DZIALY) {
        const tresc = await pokazZakladke(page, dzial, "przyklad");
        const wysokosci = new Set<number>();
        for (const nr of [0, 1, 2]) {
          const zakladka = tresc.locator(`[data-qa="zakladka-przykladu"][data-nr="${nr}"]`);
          await zakladka.evaluate((el) => {
            if (el instanceof HTMLElement) el.click();
          });
          await expect(zakladka).toHaveAttribute("aria-selected", "true");
          // Kontener przewijany w bok nie ucina tekstu, tylko go przewija; pomijamy go.
          const uciete = await tresc.evaluate((root) =>
            [root, ...root.querySelectorAll("*")]
              .filter((el) => el instanceof HTMLElement && el.offsetParent !== null)
              .filter((el) => !["auto", "scroll"].includes(getComputedStyle(el).overflowX))
              .filter((el) => el.scrollWidth > el.clientWidth + 1 || (el === root && el.scrollHeight > el.clientHeight + 1))
              .map((el) => `${el.tagName}.${el.className}: ${(el.textContent ?? "").slice(0, 40)}`),
          );
          expect(uciete, `${dzial} zakładka ${nr}`).toEqual([]);
          wysokosci.add(await tresc.evaluate((el) => Math.round(el.getBoundingClientRect().height)));
        }
        // R12: zmiana zakładki przykładu nie zmienia wysokości (strona pod spodem nie skacze). Wyjątek: telefon
        // (poniżej 768 px), gdzie niewybrane zakładki mają display: none, bo zostawiały dziurę 150-170 px (audyt 09.12).
        const szerokosc = page.viewportSize()?.width ?? 0;
        if (szerokosc >= 768) expect([...wysokosci], dzial).toHaveLength(1);
      }
      const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer).toBeLessThanOrEqual(okno);
    });

    test("zakładki przykładu: wszystkie w całości w pasku (łamią się, bez przewijania), ≥ 44 px, Home/End, aria-controls wskazuje istniejący panel", async ({ page }) => {
      await doDzialow(page);
      for (const dzial of DZIALY) {
        const tresc = await pokazZakladke(page, dzial, "przyklad");
        const boxy = await tresc
          .locator('[data-qa="zakladka-przykladu"]')
          .evaluateAll((els) =>
            els.map((el) => {
              const z = el.getBoundingClientRect();
              const p = el.parentElement?.getBoundingClientRect();
              // Zakładka w całości w pasku: wcześniej pasek przewijał się i trzecia zakładka była ucięta (QA 390 px).
              return { h: z.height, wPasku: p !== undefined && z.left >= p.left - 1 && z.right <= p.right + 1 };
            }),
          );
        for (const b of boxy) {
          expect(b.h).toBeGreaterThanOrEqual(44);
          expect(b.wPasku, dzial).toBe(true);
        }
        const kontrolowane = await tresc
          .locator('[data-qa="zakladka-przykladu"]')
          .evaluateAll((els) => els.map((el) => document.getElementById(el.getAttribute("aria-controls") ?? "") !== null));
        expect(kontrolowane).toEqual([true, true, true]);
      }
      const tresc = await pokazZakladke(page, "telefony", "przyklad");
      await tresc.locator('[data-qa="zakladka-przykladu"][data-nr="0"]').focus();
      await page.keyboard.press("End");
      await expect(tresc.locator('[data-qa="zakladka-przykladu"][data-nr="2"]')).toHaveAttribute("aria-selected", "true");
      await expect(tresc.locator('[data-qa="zakladka-przykladu"][data-nr="2"]')).toBeFocused();
      await page.keyboard.press("Home");
      await expect(tresc.locator('[data-qa="zakladka-przykladu"][data-nr="0"]')).toHaveAttribute("aria-selected", "true");
      const [szer, okno] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(szer).toBeLessThanOrEqual(okno);
    });

    test("wczytanie: zero przesunięć układu w sekcji działów", async ({ page }) => {
      // Panele działów są w HTML ukryte, więc po hydratacji nic w sekcji nie może się przesunąć.
      await page.addInitScript(() => {
        const okno: Window & { przesuniecia?: number } = window;
        okno.przesuniecia = 0;
        new PerformanceObserver((lista) => {
          for (const wpis of lista.getEntries()) {
            const zrodla: readonly { node?: Node | null }[] = Reflect.get(wpis, "sources") ?? [];
            const wartosc = Number(Reflect.get(wpis, "value") ?? 0);
            const wDzialach = zrodla.some((z) => z.node instanceof Element && z.node.closest("#dzialy") !== null);
            if (wDzialach && !Reflect.get(wpis, "hadRecentInput")) okno.przesuniecia = (okno.przesuniecia ?? 0) + wartosc;
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await doDzialow(page);
      await page.waitForTimeout(2000);
      expect(await page.evaluate(() => Number(Reflect.get(window, "przesuniecia") ?? 0))).toBe(0);
    });

    test("Pomysły: nagłówek, plakietka, 5 pomysłów i linia z tekstów, bez drugiego Bzyka", async ({ page }) => {
      await doDzialow(page);
      const tresc = await pokazZakladke(page, "zamowienia", "pomysly");
      const { dzialy } = HOME_V4;
      await expect(tresc.locator("h3")).toHaveText(dzialy.naglowekPomyslow);
      await expect(tresc.locator("li")).toHaveCount(5);
      await expect(tresc).toContainText(dzialy.plakietkaPomyslow);
      await expect(tresc).toContainText(dzialy.liniaPomyslow);
      // Uwaga Bartka 01.12: maks. jeden dymek Bzyka; wcześniej karta 4 miała własny.
      await expect(tresc.locator("svg.bzyk, [data-qa='dymek-bzyka']")).toHaveCount(0);
    });
  });
}
