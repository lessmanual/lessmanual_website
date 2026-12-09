import { expect, test, type Page } from "@playwright/test";
import { DZIALY, HOME_V4, type DzialId } from "../../../content/home-v4";

// Błąd z przeglądu 09.12: klik, tap i najechanie na podpis pokoju trafiały w pokój leżący pod napisem
// („Recepcja” otwierała Marketing, „Sprzedaż” nic). Podpisy są w osobnej warstwie nad sceną, więc same muszą
// przyjmować zdarzenia. Test używa prawdziwej myszy i dotyku, bez wymuszania pointer-events (w odróżnieniu od
// rzut-podpisy.spec.ts, które wymusza je tylko po to, żeby elementFromPoint widział także bryły z pointer-events: none).
const PODPIS = '[data-qa="rzut"] [class*="pigulka"]';

async function otworzStrone(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "cookie-consent",
      JSON.stringify({ wersja: "2026-11-11", czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
    );
  });
  await page.goto("/");
  await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
  await page.locator("#dzialy-zakladki").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  // Kamera dochodzi na miejsce przez przejście CSS (1,2 s): czekamy na stabilne położenie podpisu.
  let poprzednio = "";
  await expect
    .poll(async () => {
      const teraz = JSON.stringify(await page.locator(PODPIS).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON())));
      const stabilne = teraz === poprzednio;
      poprzednio = teraz;
      return stabilne;
    })
    .toBe(true);
}

async function srodekPodpisu(page: Page, dzial: DzialId) {
  const tekst = HOME_V4.dzialy.lista[dzial].nazwa;
  const b = await page.locator(PODPIS).filter({ hasText: tekst }).boundingBox();
  if (!b) throw new Error(`brak podpisu: ${tekst}`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

for (const [width, height] of [
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const) {
  test.describe(`klik i najechanie na podpis pokoju ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    for (const dzial of DZIALY) {
      test(`klik w podpis „${HOME_V4.dzialy.lista[dzial].nazwa}” otwiera ten dział, a najechanie podświetla ten podpis`, async ({ page }) => {
        await otworzStrone(page);
        const { x, y } = await srodekPodpisu(page, dzial);
        await page.mouse.move(x, y);
        await expect(page.locator('[data-qa="rzut"] [data-nad="true"]')).toHaveCount(1);
        await expect(page.locator('[data-qa="rzut"] [data-nad="true"]')).toContainText(HOME_V4.dzialy.lista[dzial].nazwa);
        await page.mouse.click(x, y);
        await expect(page.locator('[data-qa="rzut"]')).toHaveAttribute("data-otwarty", dzial);
      });
    }
  });
}

test.describe("tap w podpis pokoju, iPad 820x1180", () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true });

  for (const dzial of DZIALY) {
    test(`tap w podpis „${HOME_V4.dzialy.lista[dzial].nazwa}” otwiera ten dział`, async ({ page }) => {
      await otworzStrone(page);
      const { x, y } = await srodekPodpisu(page, dzial);
      await page.touchscreen.tap(x, y);
      await expect(page.locator('[data-qa="rzut"]')).toHaveAttribute("data-otwarty", dzial);
    });
  }
});

// Błąd z przeglądu 09.12 (wysoki): po otwarciu działu kamera się przybliża, a podpisy pozostałych pokoi znikały tylko
// przez opacity: 0, więc dalej łapały klik i tap. Klik w widoczny pokój otwierał dział niewidzialnej pigułki
// (1024x768, otwarta Sprzedaż, klik w Sprzedaż otwierał Operacje).
// Test szuka punktu, w którym leży ukryta pigułka innego działu, a pod nią widoczny pokój. Co jest pod spodem, ustala
// na chwilę wyłączając zdarzenia pigułek (stąd pewność, że punkt jest „z podłogi”), potem przywraca stan i klika
// naprawdę: dział ma wyjść z pokoju pod pigułką, nie z pigułki.
type Punkt = { x: number; y: number; podPigulka: DzialId; pigulka: DzialId };

async function znajdzPunktPodUkrytaPigulka(page: Page, otwarty: DzialId): Promise<Punkt | null> {
  const zakladki = Object.fromEntries(DZIALY.map((d) => [HOME_V4.dzialy.lista[d].nazwa, d]));
  const wyniki = await page.evaluate(
    ({ zakladki, otwarty }) => {
      const styl = document.createElement("style");
      // Bryły pokoi mają pointer-events: none (zdarzenia łapie ich przycisk), więc na czas sondy włączamy je wszędzie,
      // a warstwę podpisów wyłączamy.
      styl.textContent =
        '[data-qa="rzut"] * { pointer-events: auto !important; } [data-qa="podpisy-pokoi"], [data-qa="podpisy-pokoi"] * { pointer-events: none !important; }';
      document.head.append(styl);
      const znalezione: { x: number; y: number; podPigulka: string; pigulka: string }[] = [];
      for (const el of document.querySelectorAll<HTMLElement>('[data-qa="rzut"] [class*="pigulka"]')) {
        const dzial = zakladki[el.textContent?.trim() ?? ""];
        if (!dzial || dzial === otwarty) continue;
        const b = el.getBoundingClientRect();
        for (let dx = 0.1; dx < 1; dx += 0.1) {
          for (let dy = 0.2; dy < 1; dy += 0.3) {
            const x = b.left + b.width * dx;
            const y = b.top + b.height * dy;
            const pokoj = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-qa="pokoj"]');
            const pod = pokoj?.dataset.dzial;
            // Wymuszone pointer-events pokazują też warstwy, które normalnie nie łapią zdarzeń. Punkt liczy się tylko wtedy,
            // gdy bez wymuszenia trafiamy w ten sam pokój (przy krótkich podpisach kandydatów jest mało, więc fałszywy
            // wynik wprost psuł test).
            styl.disabled = true;
            const prawdziwy = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-qa="pokoj"]')?.dataset.dzial;
            styl.disabled = false;
            if (pod && prawdziwy === pod && pod !== dzial && x > 0 && y > 0 && x < innerWidth && y < innerHeight) {
              znalezione.push({ x, y, podPigulka: pod, pigulka: dzial });
            }
          }
        }
      }
      styl.remove();
      return znalezione;
    },
    { zakladki, otwarty },
  );
  // Od 09.12 podpisy to jedno słowo, więc w części układów żadna ukryta pigułka nie leży nad cudzym pokojem.
  if (wyniki.length === 0) return null;
  // Środek listy: punkt możliwie daleko od krawędzi pigułki.
  const w = wyniki[Math.floor(wyniki.length / 2)];
  const podPigulka = DZIALY.find((d) => d === w.podPigulka);
  const pigulka = DZIALY.find((d) => d === w.pigulka);
  if (!podPigulka || !pigulka) throw new Error(`nieznany dział w sondzie: ${w.podPigulka} / ${w.pigulka}`);
  return { x: w.x, y: w.y, podPigulka, pigulka };
}

async function czekajNaStabilnaKamere(page: Page) {
  let poprzednio = "";
  await expect
    .poll(async () => {
      const teraz = JSON.stringify(await page.locator(PODPIS).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON())));
      const stabilne = teraz === poprzednio;
      poprzednio = teraz;
      return stabilne;
    }, { intervals: [400] })
    .toBe(true);
}

const OTWIERANE: readonly DzialId[] = ["sprzedaz", "telefony"];

for (const [width, height, dotyk] of [
  [1024, 768, false],
  [1440, 900, false],
  [820, 1180, true],
] as const) {
  test.describe(`ukryte podpisy nie łapią zdarzeń po otwarciu działu ${width}x${height}${dotyk ? " (dotyk)" : ""}`, () => {
    test.use({ viewport: { width, height }, hasTouch: dotyk });

    for (const otwarty of OTWIERANE) {
      test(`po otwarciu „${HOME_V4.dzialy.lista[otwarty].nazwa}” klik w ukrytą pigułkę trafia w pokój pod nią`, async ({ page }) => {
        await otworzStrone(page);
        const { x, y } = await srodekPodpisu(page, otwarty);
        const przewiniecie = await page.evaluate(() => window.scrollY);
        if (dotyk) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
        await expect(page.locator('[data-qa="rzut"]')).toHaveAttribute("data-otwarty", otwarty);
        // Otwarcie działu przewija stronę do panelu. Użytkownik wraca do rzutu i klika w pokój, więc robimy tak samo.
        await page.evaluate((y0) => window.scrollTo({ top: y0, behavior: "instant" }), przewiniecie);
        await czekajNaStabilnaKamere(page);

        const cel = await znajdzPunktPodUkrytaPigulka(page, otwarty);
        // Brak nakładania = brak zagrożenia, którego pilnuje ten test; widoczny skip zamiast cichego przejścia.
        test.skip(cel === null, "krótkie podpisy nie zasłaniają cudzych pokoi w tym układzie");
        if (cel === null) return;
        // Najechanie ma podświetlić pokój pod kursorem, a nie ukrytą pigułkę leżącą nad nim.
        if (!dotyk) {
          await page.mouse.move(cel.x, cel.y);
          await expect(page.locator('[data-qa="rzut"] [data-nad="true"]').filter({ hasText: HOME_V4.dzialy.lista[cel.pigulka].nazwa })).toHaveCount(0);
        }
        if (dotyk) await page.touchscreen.tap(cel.x, cel.y);
        else await page.mouse.click(cel.x, cel.y);
        await expect(page.locator('[data-qa="rzut"]')).toHaveAttribute("data-otwarty", cel.podPigulka);
      });
    }
  });
}
