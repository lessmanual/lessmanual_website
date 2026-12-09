import { expect, test } from "@playwright/test";

// Podpisy pokoi mają stałą wielkość (odwrotność skali kamery), a odległości między pokojami rosną z szerokością sceny,
// więc na wąskim rzucie (768-900 px) podpis (dawny format „Operacje: zamówienia z SMS-a”) zasłaniał koniec dawnego „Marketing: treści pod Google”
// (przegląd 09.12: 45×24 px przy 768, 28×24 przy 820, 1×22 przy 900). Żadna para podpisów nie może się przecinać.
for (const [width, height] of [[768, 900], [768, 1024], [820, 900], [820, 1180], [900, 900], [1024, 900], [1280, 900], [1440, 900], [1920, 900], [1300, 700]]) {
  test.describe(`podpisy pokoi na rzucie ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test("prostokąty podpisów parami się nie przecinają", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await page.locator("#dzialy-zakladki").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      // Pozycja podpisów przechodzi przez przejście CSS kamery (1,2 s), więc czekamy na stabilne prostokąty.
      const pobierz = () =>
        page.locator('[data-qa="rzut"] [class*="pigulka"]').evaluateAll((els) =>
          els.map((el) => {
            const b = el.getBoundingClientRect();
            return { tekst: el.textContent ?? "", l: b.left, r: b.right, t: b.top, d: b.bottom };
          }),
        );
      let poprzednie = JSON.stringify(await pobierz());
      await expect
        .poll(async () => {
          const teraz = JSON.stringify(await pobierz());
          const stabilne = teraz === poprzednie;
          poprzednie = teraz;
          return stabilne;
        })
        .toBe(true);
      const pola = await pobierz();
      expect(pola).toHaveLength(5);
      const nachodzace: string[] = [];
      for (let i = 0; i < pola.length; i += 1) {
        for (let j = i + 1; j < pola.length; j += 1) {
          const a = pola[i];
          const b = pola[j];
          const szer = Math.min(a.r, b.r) - Math.max(a.l, b.l);
          const wys = Math.min(a.d, b.d) - Math.max(a.t, b.t);
          if (szer > 0 && wys > 0) nachodzace.push(`${a.tekst} × ${b.tekst}: ${Math.round(szer)}×${Math.round(wys)} px`);
        }
      }
      expect(nachodzace).toEqual([]);
    });

    // Uwaga Bartka 09.12: monitor i paczka zasłaniały brzeg podpisu („z ma▮a”). Podpis ma leżeć nad całą sceną 3D.
    test("żaden obiekt sceny nie przykrywa podpisu: środek i końce pigułki to ona sama", async ({ page }) => {
      // Decyzja o cookies z góry: baner zgody leży przy dolnej krawędzi i sam przykrywałby podpisy.
      await page.addInitScript(() => {
        window.localStorage.setItem(
          "cookie-consent",
          JSON.stringify({ wersja: "2026-11-11", czas: new Date().toISOString(), analityczne: false, kalendarz: false }),
        );
      });
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      // Wymuszamy pointer-events: auto w całej scenie, bo bryły mebli i ścian mają pointer-events: none, więc bez tego
      // elementFromPoint ich nie widzi i nie wykryje zasłonięcia. Klik i najechanie na same podpisy sprawdza
      // rzut-klik-podpisu.spec.ts, już bez wymuszania.
      await page.addStyleTag({
        content: '[data-qa="rzut"] * { pointer-events: auto !important; }',
      });
      await page.locator("#dzialy-zakladki").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(1600);
      const przykryte = await page.locator('[data-qa="rzut"] [class*="pigulka"]').evaluateAll((els) => {
        const wynik: string[] = [];
        for (const el of els) {
          if (el.getClientRects().length === 0) continue;
          const b = el.getBoundingClientRect();
          const srodekY = b.top + b.height / 2;
          const punkty = [
            ["środek", b.left + b.width / 2, srodekY],
            ["lewy koniec", b.left + 14, srodekY],
            ["lewa ćwiartka", b.left + b.width * 0.25, srodekY],
            ["prawa ćwiartka", b.left + b.width * 0.75, srodekY],
            ["prawy koniec", b.right - 14, srodekY],
            ["góra", b.left + b.width / 2, b.top + 3],
            ["dół", b.left + b.width / 2, b.bottom - 3],
          ] as const;
          for (const [nazwa, x, y] of punkty) {
            const trafiony = document.elementFromPoint(x, y);
            if (!trafiony || !(trafiony === el || el.contains(trafiony))) {
              wynik.push(`${el.textContent}: ${nazwa} (${Math.round(x)},${Math.round(y)}) przykrywa ${trafiony?.className ?? "nic"}`);
            }
          }
        }
        return wynik;
      });
      expect(przykryte).toEqual([]);
    });
  });
}

// Perspektywa pomniejsza dalsze pokoje, więc wyrenderowana czcionka podpisu jest mniejsza niż nominalne 17 px × skala.
// Przegląd 09.12: przy 768 px Logistyka miała 11,47 px, przy 820 px 11,93 px. Najmniejszy podpis ma mieć co najmniej 12 px.
const MIN_CZCIONKA = 12;
for (const [width, height] of [[768, 900], [768, 1024], [820, 900], [820, 1180]]) {
  test.describe(`czytelność podpisów ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test("najmniejsza wyrenderowana czcionka podpisu to co najmniej 12 px", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('#dzialy-zakladki[data-gotowe="true"]')).toBeAttached();
      await page.locator("#dzialy-zakladki").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      const pobierz = () =>
        page.locator('[data-qa="rzut"] [class*="pigulka"]').evaluateAll((els) =>
          els.map((el) => ({
            tekst: el.textContent ?? "",
            // Wysokość prostokąta po transformacji / wysokość układowa × 17 px (nominalna czcionka pigułki).
            czcionka: el instanceof HTMLElement ? (el.getBoundingClientRect().height / el.offsetHeight) * 17 : Number.NaN,
          })),
        );
      // Kamera startowa (przed pomiarem sceny po hydracji) daje inną skalę niż końcowa, a pierwszy odczyt nie ma z czym
      // się różnić, więc zwykłe „dwa takie same odczyty” łapało stan startowy (15,9 zamiast 12,12 px). Czekamy na
      // kilka kolejnych identycznych odczytów w odstępach dłuższych niż klatka, razem ponad przejście kamery (1,2 s).
      let poprzednio = "";
      let takichSamych = 0;
      await expect
        .poll(
          async () => {
            const teraz = JSON.stringify(await pobierz());
            takichSamych = teraz === poprzednio ? takichSamych + 1 : 0;
            poprzednio = teraz;
            return takichSamych;
          },
          { intervals: [400], timeout: 20_000 },
        )
        .toBeGreaterThanOrEqual(4);
      const pola = await pobierz();
      const najmniejsza = pola.reduce((a, b) => (b.czcionka < a.czcionka ? b : a));
      expect(najmniejsza.czcionka, `najmniejszy podpis: ${najmniejsza.tekst}, ${najmniejsza.czcionka.toFixed(2)} px`).toBeGreaterThanOrEqual(MIN_CZCIONKA);
    });
  });
}
